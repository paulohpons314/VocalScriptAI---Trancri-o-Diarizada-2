import React, { useState } from "react";
import { X, Sparkles, Send, ListTree, FileText, CheckCircle2, Key, Loader2, Bot, User } from "lucide-react";
import { AiActionType, AiChatMessage, TranscriptData } from "../types";
import { generateUniqueId } from "../utils/timeUtils";

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  transcript: TranscriptData;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  transcript,
}) => {
  if (!isOpen) return null;

  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: "msg_init",
      sender: "assistant",
      text: `Olá! Sou seu assistente de IA especializado nesta transcrição. Como posso te ajudar hoje? Escolha uma das sugestões abaixo ou faça qualquer pergunta sobre o texto!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendAction = async (action: AiActionType, customPrompt?: string) => {
    let userMsgText = customPrompt || "";
    if (!customPrompt) {
      switch (action) {
        case "topics":
          userMsgText = "Localizar tópicos e assuntos do áudio com timestamps";
          break;
        case "summary":
          userMsgText = "Gerar um resumo narrativo da conversa";
          break;
        case "conclusions":
          userMsgText = "Quais foram as conclusões e decisões tomadas?";
          break;
        case "keywords":
          userMsgText = "Extrair palavras-chave e termos técnicos";
          break;
      }
    }

    const userMessage: AiChatMessage = {
      id: generateUniqueId("user_msg"),
      sender: "user",
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          action,
          customPrompt: userMsgText,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erro ao consultar a IA.");
      }

      const botMessage: AiChatMessage = {
        id: generateUniqueId("bot_msg"),
        sender: "assistant",
        text: data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: AiChatMessage = {
        id: generateUniqueId("err_msg"),
        sender: "assistant",
        text: `Desculpe, ocorreu um erro ao consultar a IA: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    handleSendAction("chat", inputText.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-end animate-fade-in">
      <div className="bg-[#0F172A] border-l border-slate-800 w-full max-w-lg h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Assistente de IA</h3>
              <p className="text-xs text-slate-400">Análise inteligente da transcrição</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Action Preset Chips */}
        <div className="p-3 bg-[#1E293B]/80 border-b border-slate-800 flex flex-wrap gap-2">
          <button
            onClick={() => handleSendAction("topics")}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111827] hover:bg-slate-800 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
          >
            <ListTree className="w-3.5 h-3.5 text-indigo-400" />
            <span>Localizar Tópicos</span>
          </button>

          <button
            onClick={() => handleSendAction("summary")}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111827] hover:bg-slate-800 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
          >
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            <span>Resumo Narrativo</span>
          </button>

          <button
            onClick={() => handleSendAction("conclusions")}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111827] hover:bg-slate-800 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Qual a Conclusão?</span>
          </button>

          <button
            onClick={() => handleSendAction("keywords")}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111827] hover:bg-slate-800 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>Palavras-chave</span>
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isBot = msg.sender === "assistant";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isBot ? "items-start" : "items-end justify-end"}`}
              >
                {isBot && (
                  <div className="w-7 h-7 rounded-md bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    isBot
                      ? "bg-[#1E293B] text-slate-100 border border-slate-800 rounded-tl-none"
                      : "bg-indigo-600 text-white rounded-tr-none shadow-md"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <span className={`text-[10px] block mt-1 ${isBot ? "text-slate-400" : "text-indigo-200"} text-right`}>
                    {msg.timestamp}
                  </span>
                </div>

                {!isBot && (
                  <div className="w-7 h-7 rounded-md bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3 text-xs text-indigo-300 bg-indigo-950/40 p-3 rounded-xl border border-indigo-800/40">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>A IA Gemini está analisando a transcrição...</span>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleFormSubmit} className="p-3 bg-[#111827] border-t border-slate-800 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Pergunte qualquer coisa sobre o áudio..."
            disabled={isLoading}
            className="flex-1 bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            id="ai-chat-input"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg shadow-md transition"
            id="ai-chat-send-btn"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
