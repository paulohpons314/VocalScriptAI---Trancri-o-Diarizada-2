import React from "react";
import { Loader2, CheckCircle2, FileAudio, Sparkles, Cpu, Mic, Clock } from "lucide-react";
import { ProcessingStep } from "../types";

interface ProgressFeedbackProps {
  fileName: string;
  steps: ProcessingStep[];
  currentProgress: number;
}

export const ProgressFeedback: React.FC<ProgressFeedbackProps> = ({
  fileName,
  steps,
  currentProgress,
}) => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 animate-fade-in space-y-8 text-center">
      {/* Soundwave graphic */}
      <div className="relative inline-flex items-center justify-center">
        <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
        <div className="relative w-24 h-24 rounded-2xl bg-[#1E293B] border border-slate-700/80 shadow-2xl flex items-center justify-center text-indigo-400">
          <FileAudio className="w-10 h-10 animate-bounce" />
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
          Processando Transcrição & Diarização
        </h2>
        <p className="text-sm text-slate-400 font-mono">
          Arquivo: <span className="text-indigo-400 font-medium">{fileName}</span>
        </p>
      </div>

      {/* Main Progress Bar */}
      <div className="space-y-2 bg-[#1E293B] border border-slate-800 p-5 rounded-xl shadow-lg">
        <div className="flex justify-between items-center text-xs text-slate-300 font-semibold mb-1">
          <span>Progresso do Processamento</span>
          <span className="text-indigo-400 font-mono text-sm">{Math.round(currentProgress)}%</span>
        </div>

        <div className="w-full bg-[#111827] rounded-full h-3.5 overflow-hidden p-0.5 border border-slate-700">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-300 shadow-sm"
            style={{ width: `${Math.min(100, Math.max(0, currentProgress))}%` }}
          />
        </div>
      </div>

      {/* Step Breakdown */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-6 text-left space-y-4 shadow-xl">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Etapas do Processamento
        </h3>

        <div className="space-y-3">
          {steps.map((step) => {
            const isCompleted = step.status === "completed";
            const isActive = step.status === "active";

            return (
              <div
                key={step.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  isActive
                    ? "bg-indigo-950/40 border-indigo-500/50 text-slate-100"
                    : isCompleted
                    ? "bg-[#111827] border-slate-800 text-slate-300"
                    : "bg-[#111827]/40 border-slate-900 text-slate-500"
                }`}
              >
                <div className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : isActive ? (
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-700 shrink-0" />
                  )}
                  <span className="text-xs font-medium">{step.label}</span>
                </div>

                {isActive && (
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider animate-pulse">
                    Em andamento...
                  </span>
                )}
                {isCompleted && (
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                    Concluído
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
