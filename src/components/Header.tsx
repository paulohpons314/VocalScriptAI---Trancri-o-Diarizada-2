import React from "react";
import {
  FileAudio,
  FileText,
  Download,
  RotateCcw,
  Users,
  Clock,
  Sparkles,
  SlidersHorizontal,
  Play,
  FolderArchive,
  Undo2,
  Redo2,
} from "lucide-react";
import { TranscriptData } from "../types";
import { exportToPDF, exportToTXT } from "../utils/exportUtils";

interface HeaderProps {
  transcript: TranscriptData | null;
  showTimestamps: boolean;
  isFloatingControlsVisible: boolean;
  onToggleFloatingControls: () => void;
  onReset: () => void;
  onOpenAiAssistant: () => void;
  onOpenRenameSpeakers: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  transcript,
  showTimestamps,
  isFloatingControlsVisible,
  onToggleFloatingControls,
  onReset,
  onOpenAiAssistant,
  onOpenRenameSpeakers,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#1E293B] backdrop-blur border-b border-slate-800 text-slate-100 px-4 sm:px-6 py-3.5 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand logo & title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20 text-white flex items-center justify-center font-bold text-lg">
            V
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-white">VocalScript AI</h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Diarização Pro
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {transcript
                ? `Arquivo: ${transcript.title}`
                : "Transcrição e diarização inteligente com sincronização e IA Gemini"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Download ZIP Button always accessible */}
          <a
            href="/api/download-zip"
            download="projeto-transcricao-audio.zip"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md shadow-md transition-all hover:scale-[1.02]"
            id="header-download-zip-btn"
            title="Baixar todo o código-fonte do projeto em um arquivo .ZIP"
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Baixar Projeto (.ZIP)</span>
          </a>

          {transcript && (
            <>
              {/* History Undo / Redo (Retornar após modificações) */}
              <div className="flex items-center bg-slate-900/80 rounded-md border border-slate-700/80 p-0.5">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded transition ${
                    canUndo
                      ? "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      : "text-slate-600 cursor-not-allowed"
                  }`}
                  id="header-undo-btn"
                  title="Desfazer última alteração / Retornar [Ctrl+Z]"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Desfazer</span>
                </button>

                <div className="w-px h-4 bg-slate-800 mx-0.5"></div>

                <button
                  type="button"
                  onClick={onRedo}
                  disabled={!canRedo}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded transition ${
                    canRedo
                      ? "text-indigo-400 hover:bg-slate-800 hover:text-indigo-300"
                      : "text-slate-600 cursor-not-allowed"
                  }`}
                  id="header-redo-btn"
                  title="Refazer alteração [Ctrl+Y ou Ctrl+Shift+Z]"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Refazer</span>
                </button>
              </div>

              {/* Toggle Audio Controls Window */}
              <button
                onClick={onToggleFloatingControls}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all shadow-sm ${
                  isFloatingControlsVisible
                    ? "bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-400"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                }`}
                id="header-toggle-controls-btn"
                title="Mostrar / Ocultar Painel Flutuante de Áudio"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{isFloatingControlsVisible ? "Ocultar Controles" : "Painel de Controles"}</span>
              </button>

              <button
                onClick={onOpenAiAssistant}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-md shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02]"
                id="header-ai-btn"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Falar com IA</span>
              </button>

              <button
                onClick={onOpenRenameSpeakers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
                id="header-rename-btn"
                title="Renomear palestrantes"
              >
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>Palestrantes</span>
              </button>

              <button
                onClick={() => exportToPDF(transcript, showTimestamps)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
                id="header-pdf-btn"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>PDF</span>
              </button>

              <button
                onClick={() => exportToTXT(transcript, showTimestamps)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-md border border-slate-700 transition"
                id="header-txt-btn"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>TXT</span>
              </button>

              <button
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-rose-900/50 text-slate-300 hover:text-rose-200 text-xs font-medium rounded-md border border-slate-700 hover:border-rose-700 transition ml-1"
                id="header-reset-btn"
                title="Novo Upload"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Novo Áudio</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
