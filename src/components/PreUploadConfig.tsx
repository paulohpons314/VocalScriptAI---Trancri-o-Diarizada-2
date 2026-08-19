import React, { useState, useRef } from "react";
import { Upload, User, Users, Clock, FileAudio, CheckCircle2, Info, Sparkles, Music } from "lucide-react";
import { SpeakerMode, UploadOptions } from "../types";

interface PreUploadConfigProps {
  options: UploadOptions;
  setOptions: React.Dispatch<React.SetStateAction<UploadOptions>>;
  onFileSelected: (file: File) => void;
  onLoadSample: (sampleType: "multi" | "single") => void;
}

export const PreUploadConfig: React.FC<PreUploadConfigProps> = ({
  options,
  setOptions,
  onFileSelected,
  onLoadSample,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSpeakerModeChange = (mode: SpeakerMode) => {
    setOptions((prev) => ({ ...prev, speakerMode: mode }));
  };

  const handleToggleTimestamps = () => {
    setOptions((prev) => ({ ...prev, includeTimestamps: !prev.includeTimestamps }));
  };

  const validateAndProcessFile = (file: File) => {
    setFileError(null);

    // Validate size or type (up to ~200MB file size, 60 min limit check)
    if (!file.type.startsWith("audio/") && !file.type.startsWith("video/") && !file.name.match(/\.(mp3|wav|m4a|ogg|webm|flac|aac|opus|mp4)$/i)) {
      setFileError("Por favor, selecione um arquivo de áudio válido (MP3, WAV, M4A, OGG, WEBM, FLAC, AAC).");
      return;
    }

    // Client-side duration estimation if possible
    const audioEl = document.createElement("audio");
    audioEl.preload = "metadata";
    audioEl.src = URL.createObjectURL(file);
    audioEl.onloadedmetadata = () => {
      URL.revokeObjectURL(audioEl.src);
      if (audioEl.duration > 3605) {
        setFileError("O arquivo excede o limite máximo de 60 minutos por arquivo. Por favor, envie um arquivo menor.");
        return;
      }
      onFileSelected(file);
    };
    audioEl.onerror = () => {
      // Proceed if browser can't parse metadata locally
      onFileSelected(file);
    };
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Intro Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Transcrição Inteligente com Diarização Automática
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Transcreva seus Áudios com Alta Precisão
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Configure as opções do seu áudio antes do envio. Nossa IA identificará trocas de palestrantes, inserirá marcas temporais e disponibilizará a ferramenta exclusiva de edição e correção de diarização.
        </p>
      </div>

      {/* Step 1: Pre-Upload Options */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-600 text-white text-xs font-bold">1</span>
            Configurações Antes do Upload
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Escolha o número de participantes e ative/desative marcas temporais (timestamp).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Speaker Mode Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
              Modo de Palestrantes
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSpeakerModeChange("single")}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border text-center transition-all ${
                  options.speakerMode === "single"
                    ? "bg-indigo-500/10 border-indigo-500/40 text-white shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                    : "bg-[#111827] border-slate-700/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
                id="speaker-single-btn"
              >
                <User className={`w-6 h-6 mb-2 ${options.speakerMode === "single" ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="text-xs font-bold block">UM PALESTRANTE</span>
                <span className="text-[10px] opacity-75 mt-0.5">Timestamp ~10s</span>
              </button>

              <button
                type="button"
                onClick={() => handleSpeakerModeChange("multiple")}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border text-center transition-all ${
                  options.speakerMode === "multiple"
                    ? "bg-indigo-500/10 border-indigo-500/40 text-white shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                    : "bg-[#111827] border-slate-700/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
                id="speaker-multiple-btn"
              >
                <Users className={`w-6 h-6 mb-2 ${options.speakerMode === "multiple" ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="text-xs font-bold block">MAIS DE UM (DIARIZADO)</span>
                <span className="text-[10px] opacity-75 mt-0.5">Diarização automática</span>
              </button>
            </div>
          </div>

          {/* Timestamp Switch & Limits */}
          <div className="space-y-4 flex flex-col justify-between">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                Timestamps (Marcas Temporais)
              </label>

              <div
                onClick={handleToggleTimestamps}
                className="flex items-center justify-between p-3.5 bg-[#111827] border border-slate-700 rounded-lg cursor-pointer hover:border-slate-600 transition"
                id="timestamp-toggle-box"
              >
                <div className="flex items-center gap-3">
                  <Clock className={`w-5 h-5 ${options.includeTimestamps ? "text-indigo-400" : "text-slate-500"}`} />
                  <div>
                    <span className="text-xs font-bold text-slate-200 block">
                      TIMESTAMP: {options.includeTimestamps ? "ATIVADO" : "DESATIVADO"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {options.includeTimestamps
                        ? "Exibe marcação MM:SS no texto"
                        : "Oculta marcações para leitura contínua"}
                    </span>
                  </div>
                </div>

                <div
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    options.includeTimestamps ? "bg-indigo-600" : "bg-slate-700"
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      options.includeTimestamps ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 bg-indigo-900/20 border border-indigo-500/30 rounded-lg text-indigo-300 text-xs">
              <Info className="w-4 h-4 shrink-0 text-indigo-400" />
              <span>Limite máximo de <strong>60 minutos por arquivo</strong>. Formatos: MP3, M4A, WAV, OGG, FLAC, WEBM.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Upload Dropzone */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-600 text-white text-xs font-bold">2</span>
          Selecione ou Arraste seu Arquivo
        </h3>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border border-dashed rounded-xl p-8 sm:p-12 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
            isDragging
              ? "border-indigo-500 bg-indigo-500/10 scale-[1.01]"
              : "border-slate-700 hover:border-indigo-500/50 bg-[#111827]/60 hover:bg-slate-800/40"
          }`}
          id="upload-dropzone"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInputChange}
            accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.flac,.webm,.aac"
            className="hidden"
          />

          <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 shadow-inner">
            <Upload className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-200">
              Clique para selecionar o arquivo no seu diretório
            </p>
            <p className="text-xs text-slate-400">
              ou arraste e solte o arquivo até esta caixa de upload
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {["MP3", "M4A", "WAV", "OGG", "WEBM", "FLAC"].map((ext) => (
              <span key={ext} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
                .{ext.toLowerCase()}
              </span>
            ))}
          </div>
        </div>

        {fileError && (
          <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-200 rounded-lg text-xs flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{fileError}</span>
          </div>
        )}
      </div>

      {/* Quick Demo Samples */}
      <div className="bg-[#111827] border border-slate-800/80 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-amber-400" />
            Ou teste agora com nossos áudios de demonstração:
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onLoadSample("multi")}
            className="flex items-center gap-3 p-3 bg-[#1E293B] hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 rounded-lg text-left transition group"
            id="demo-sample-multi-btn"
          >
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-md group-hover:scale-105 transition">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-200 block">Exemplo: Entrevista (2 Palestrantes)</span>
              <span className="text-[11px] text-slate-400">Podcast sobre Inteligência Artificial com Diarização</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onLoadSample("single")}
            className="flex items-center gap-3 p-3 bg-[#1E293B] hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 rounded-lg text-left transition group"
            id="demo-sample-single-btn"
          >
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-md group-hover:scale-105 transition">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-200 block">Exemplo: Palestra Técnica (1 Palestrante)</span>
              <span className="text-[11px] text-slate-400">Apresentação sobre Arquitetura de Sistemas</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
