import express from "express";
import path from "path";
import fs from "fs";
import * as archiverModule from "archiver";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function createZipArchive(options: any = { zlib: { level: 9 } }) {
  const mod: any = archiverModule;
  if (typeof mod === "function") {
    return mod("zip", options);
  }
  if (typeof mod.default === "function") {
    return mod.default("zip", options);
  }
  if (typeof mod.create === "function") {
    return mod.create("zip", options);
  }
  if (mod.default && typeof mod.default.create === "function") {
    return mod.default.create("zip", options);
  }
  if (typeof mod.archiver === "function") {
    return mod.archiver("zip", options);
  }
  throw new Error("Módulo archiver não pôde ser inicializado.");
}

const appDir = typeof __dirname !== "undefined" ? __dirname : process.cwd();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON and large payloads (up to 100MB for base64 audio)
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Initialize Gemini API client safely
function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("A chave GEMINI_API_KEY não foi encontrada nas variáveis de ambiente.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper to sleep for backoff
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Candidate models for automatic retry & fallback (fastest, high capacity models)
const CANDIDATE_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
];

/**
 * Robust Gemini generateContent wrapper with automatic retry and model fallback
 * to handle temporary 503 "High Demand" or 429 spikes smoothly.
 */
async function callGeminiWithRetry(
  params: {
    contents: any;
    config?: any;
    preferredModel?: string;
  }
) {
  const ai = getGeminiAI();
  const preferred = params.preferredModel || "gemini-3.7-flash";
  const modelsToTry = [preferred, ...CANDIDATE_MODELS.filter((m) => m !== preferred)];

  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });

        if (response && response.text) {
          return { text: response.text, modelUsed: model };
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const isUnavailable =
          errMsg.includes("503") ||
          errMsg.includes("UNAVAILABLE") ||
          errMsg.includes("high demand") ||
          errMsg.includes("429") ||
          errMsg.includes("RESOURCE_EXHAUSTED");

        if (isUnavailable && attempt < 3) {
          const waitTime = attempt * 1000;
          await delay(waitTime);
          continue;
        }

        // If error is 503 or 429, quickly fallback to the next candidate model
        if (isUnavailable) {
          break;
        }

        // If non-transient error, throw immediately
        throw err;
      }
    }
  }

  throw lastError || new Error("Falha ao comunicar com os modelos da IA Gemini.");
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Transcription & Diarization API Endpoint
app.post("/api/transcribe", async (req, res) => {
  try {
    const { audioData, mimeType = "audio/mp3", speakerMode = "multiple", includeTimestamps = true, fileName = "audio.mp3" } = req.body;

    if (!audioData) {
      return res.status(400).json({ error: "Nenhum dado de áudio foi fornecido para transcrição." });
    }

    // Clean base64 string if data URI prefix exists
    const base64Clean = audioData.includes(",") ? audioData.split(",")[1] : audioData;

    const isSingleSpeaker = speakerMode === "single";

    const promptText = `Você é um especialista mundial em transcrição e diarização de áudio em português.
Sua tarefa é analisar rigorosamente o arquivo de áudio anexado e produzir uma transcrição profissional completa com diarização precisa dos palestrantes.

DIRETRIZES RIGOROSAS:
1. Modo de Palestrante: ${isSingleSpeaker ? "UM PALESTRANTE. Mantenha 'Palestrante 1' ou 'Palestrante' como único identificador." : "MAIS DE UM PALESTRANTE. Realize a DIARIZAÇÃO rigorosa, separando cada palestrante como 'Palestrante 1', 'Palestrante 2', 'Palestrante 3', etc. sempre que houver troca de voz ou interlocutor."}
2. Marcas Temporais (Timestamps):
   - Formato "MM:SS" (ex: "00:00", "00:10", "01:25").
   - Forneça estimativas de tempo em segundos ('startTime' e 'endTime') para cada segmento e frase, para sincronização perfeita durante o playback.
   - Para MAIS DE UM PALESTRANTE: Crie um novo segmento com o timestamp exato a cada troca de palestrante.
   - Para UM PALESTRANTE: Divida a transcrição em blocos/segmentos com timestamps aproximados a cada 10 a 15 segundos.
3. Frases (sentences): Dentro de cada segmento, divida a fala em frases individuais com seus respectivos tempos de início/fim ('startTime', 'endTime') e texto limpo em português.
4. Resumo e Tópicos: Forneça um breve resumo narrativo, lista de tópicos e palavras-chave do áudio.

Retorne EXATAMENTE no formato JSON estruturado conforme o esquema solicitado.`;

    const audioPart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Clean,
      },
    };

    const result = await callGeminiWithRetry({
      preferredModel: "gemini-3.7-flash",
      contents: {
        parts: [audioPart, { text: promptText }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Título descritivo baseado no conteúdo do áudio" },
            speakerMode: { type: Type.STRING, description: "'single' ou 'multiple'" },
            durationSeconds: { type: Type.NUMBER, description: "Duração aproximada total em segundos" },
            summary: { type: Type.STRING, description: "Resumo narrativo em português" },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Tópicos principais identificados",
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Palavras-chave extraídas",
            },
            segments: {
              type: Type.ARRAY,
              description: "Lista de segmentos falados organizados por palestrante e tempo",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  speaker: { type: Type.STRING, description: "Nome do palestrante, ex: Palestrante 1" },
                  timestamp: { type: Type.STRING, description: "Formato MM:SS" },
                  startTime: { type: Type.NUMBER, description: "Tempo inicial em segundos" },
                  endTime: { type: Type.NUMBER, description: "Tempo final em segundos" },
                  text: { type: Type.STRING, description: "Texto completo do segmento" },
                  sentences: {
                    type: Type.ARRAY,
                    description: "Subdivisão do segmento em frases com timing",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        text: { type: Type.STRING },
                        startTime: { type: Type.NUMBER },
                        endTime: { type: Type.NUMBER },
                        timestamp: { type: Type.STRING },
                      },
                      required: ["id", "text", "startTime", "endTime", "timestamp"],
                    },
                  },
                },
                required: ["id", "speaker", "timestamp", "startTime", "endTime", "text", "sentences"],
              },
            },
          },
          required: ["title", "speakerMode", "durationSeconds", "summary", "topics", "keywords", "segments"],
        },
      },
    });

    let rawText = result.text.trim();
    if (rawText.startsWith("```json")) {
      rawText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (rawText.startsWith("```")) {
      rawText = rawText.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    const parsedData = JSON.parse(rawText);
    return res.json({ success: true, transcription: parsedData, modelUsed: result.modelUsed });
  } catch (error: any) {
    console.error("Erro na rota de transcrição:", error);
    let userFriendlyMsg = error.message || "Erro interno ao processar a transcrição com a IA Gemini.";
    if (userFriendlyMsg.includes("503") || userFriendlyMsg.includes("UNAVAILABLE") || userFriendlyMsg.includes("high demand")) {
      userFriendlyMsg = "O serviço de IA está com alta demanda temporária no momento. Por favor, tente enviar o arquivo novamente em alguns instantes.";
    }
    return res.status(500).json({
      error: userFriendlyMsg,
    });
  }
});

// AI Assistant Endpoint ("FALAR COM IA")
app.post("/api/ai-assistant", async (req, res) => {
  try {
    const { transcript, action, customPrompt } = req.body;

    if (!transcript) {
      return res.status(400).json({ error: "O contexto da transcrição é obrigatório." });
    }

    let systemPrompt = `Você é um assistente de IA especialista em análise documental e transcrições de áudio.
Abaixo está a transcrição completa do áudio, com identificação de palestrantes e marcas de tempo.

TRANSCRIÇÃO COMPLETA:
${JSON.stringify(transcript, null, 2)}
`;

    let userInstruction = "";

    switch (action) {
      case "topics":
        userInstruction = "Mapeie todos os tópicos e assuntos abordados no áudio, indicando os timestamps onde começam e quem estava falando. Seja estruturado com marcadores.";
        break;
      case "summary":
        userInstruction = "Faça um resumo narrativo coeso e abrangente do áudio, destacando a introdução, o desenvolvimento principal das falas e a síntese final.";
        break;
      case "conclusions":
        userInstruction = "Identifique as principais conclusões, acórdãos, decisões tomadas, tarefas combinadas ou direcionamentos definidos no diálogo.";
        break;
      case "keywords":
        userInstruction = "Liste as palavras-chave mais importantes e termos técnicos mencionados, categorizados por relevância temática com uma breve definição baseada no contexto.";
        break;
      case "chat":
      default:
        userInstruction = customPrompt || "Responda à dúvida do usuário com base rigorosa na transcrição fornecida.";
        break;
    }

    const result = await callGeminiWithRetry({
      preferredModel: "gemini-3.7-flash",
      contents: `${systemPrompt}\n\nSOLICITAÇÃO DO USUÁRIO:\n${userInstruction}`,
    });

    return res.json({ success: true, response: result.text, modelUsed: result.modelUsed });
  } catch (error: any) {
    console.error("Erro no assistente de IA:", error);
    let userFriendlyMsg = error.message || "Erro ao consultar a IA.";
    if (userFriendlyMsg.includes("503") || userFriendlyMsg.includes("UNAVAILABLE") || userFriendlyMsg.includes("high demand")) {
      userFriendlyMsg = "O serviço de IA está com alta demanda temporária. Por favor, aguarde alguns instantes e tente novamente.";
    }
    return res.status(500).json({
      error: userFriendlyMsg,
    });
  }
});

// Download Project Code as .ZIP Endpoint
app.get("/api/download-zip", (req, res) => {
  try {
    const archive = createZipArchive({ zlib: { level: 9 } });

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="projeto-transcricao-audio.zip"'
    );

    archive.on("error", (err) => {
      console.error("Erro no archiver:", err);
      if (!res.headersSent) {
        res.status(500).send("Erro ao compactar arquivos.");
      }
    });

    archive.pipe(res);

    archive.glob("**/*", {
      cwd: appDir,
      ignore: ["node_modules/**", "dist/**", ".git/**", ".env"],
      dot: true,
    });

    archive.finalize();
  } catch (error: any) {
    console.error("Erro ao gerar o arquivo ZIP:", error);
    if (!res.headersSent) {
      res.status(500).send("Erro ao gerar arquivo ZIP do projeto.");
    }
  }
});

// Serve frontend assets in production or Vite middleware in development
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(appDir, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando com sucesso na porta ${PORT}`);
  });
}

setupServer();
