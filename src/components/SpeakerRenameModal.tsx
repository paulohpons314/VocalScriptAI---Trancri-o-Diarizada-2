import React, { useState } from "react";
import { X, Users, Check } from "lucide-react";
import { TranscriptData } from "../types";

interface SpeakerRenameModalProps {
  isOpen: boolean;
  onClose: () => void;
  transcript: TranscriptData;
  onRenameSpeakersGlobal: (renameMap: { [oldName: string]: string }) => void;
}

export const SpeakerRenameModal: React.FC<SpeakerRenameModalProps> = ({
  isOpen,
  onClose,
  transcript,
  onRenameSpeakersGlobal,
}) => {
  if (!isOpen) return null;

  // Extract unique speaker names present in transcript
  const uniqueSpeakers = Array.from(
    new Set<string>(transcript.segments.map((s) => s.speaker))
  );

  const [renameMap, setRenameMap] = useState<{ [oldName: string]: string }>(() => {
    const map: { [key: string]: string } = {};
    uniqueSpeakers.forEach((spk) => {
      map[spk] = spk;
    });
    return map;
  });

  const handleInputChange = (oldName: string, newName: string) => {
    setRenameMap((prev) => ({ ...prev, [oldName]: newName }));
  };

  const handleSave = () => {
    onRenameSpeakersGlobal(renameMap);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-slate-700 rounded-xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Gerenciar Palestrantes</h3>
              <p className="text-xs text-slate-400">Renomeie os participantes em todo o documento</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4 bg-[#0F172A]">
          <p className="text-xs text-slate-300">
            Substitua identificadores genéricos (ex: <em>Palestrante 1</em>) pelos nomes reais dos participantes.
          </p>

          <div className="space-y-3">
            {uniqueSpeakers.map((speaker) => (
              <div key={speaker} className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 block">
                  Identificador Original: <strong className="text-indigo-400">{speaker}</strong>
                </label>
                <input
                  type="text"
                  value={renameMap[speaker] || ""}
                  onChange={(e) => handleInputChange(speaker, e.target.value)}
                  placeholder={`Digite o nome de ${speaker}`}
                  className="w-full bg-[#111827] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  id={`input-rename-${speaker.replace(/\s+/g, "_")}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111827] border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-md border border-slate-700 transition"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-md shadow-lg shadow-indigo-600/30 transition-all"
            id="btn-save-renamed-speakers"
          >
            <Check className="w-4 h-4" />
            <span>Aplicar Nomes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
