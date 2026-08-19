import React, { useState, useRef } from "react";
import { X, UserPlus, Check, User, Scissors, AlertCircle, HelpCircle } from "lucide-react";
import { Segment, Sentence } from "../types";
import { generateUniqueId } from "../utils/timeUtils";

interface EditorModalProps {
  segment: Segment;
  isOpen: boolean;
  onClose: () => void;
  onSaveSplit: (updatedSegments: Segment[], targetSegmentId: string) => void;
  availableSpeakers: string[];
}

export const EditorModal: React.FC<EditorModalProps> = ({
  segment,
  isOpen,
  onClose,
  onSaveSplit,
  availableSpeakers,
}) => {
  if (!isOpen) return null;

  const [currentText, setCurrentText] = useState(segment.text);
  const [selectedSpeaker, setSelectedSpeaker] = useState(segment.speaker);
  const [splitSpeaker, setSplitSpeaker] = useState<string>(
    segment.speaker === "Palestrante 1" ? "Palestrante 2" : "Palestrante 1"
  );
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [selectedSubstring, setSelectedSubstring] = useState<string>("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Capture user selection inside textarea
  const handleSelectText = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      setSelectionStart(start);
      setSelectionEnd(end);
      if (start !== end) {
        setSelectedSubstring(currentText.substring(start, end));
      } else {
        setSelectedSubstring("");
      }
    }
  };

  // Perform "INSERIR PALESTRANTE" split algorithm
  const handleInsertSpeaker = () => {
    if (selectionStart === null || selectionStart === undefined) {
      alert("Por favor, selecione uma palavra ou posicionar o cursor no texto para inserir o novo palestrante.");
      return;
    }

    const start = selectionStart;
    const end = selectionEnd && selectionEnd > start ? selectionEnd : start;

    // Split text into 3 parts:
    // Part 1: before cursor/selection (Original Speaker)
    // Part 2: selected word(s) or text from cursor (New Speaker)
    // Part 3: text after selection/cursor (Original Speaker)
    const part1 = currentText.substring(0, start).trim();
    let part2 = "";
    let part3 = "";

    if (start !== end) {
      // User selected specific words
      part2 = currentText.substring(start, end).trim();
      part3 = currentText.substring(end).trim();
    } else {
      // Cursor is at a specific position: split from cursor to end
      part2 = currentText.substring(start).trim();
      part3 = "";
    }

    const newSegments: Segment[] = [];
    const baseTime = segment.startTime;
    const totalDuration = Math.max(1, segment.endTime - segment.startTime);

    // Segment 1 (if part1 is not empty)
    if (part1) {
      newSegments.push({
        id: generateUniqueId("seg"),
        speaker: selectedSpeaker,
        timestamp: segment.timestamp,
        startTime: baseTime,
        endTime: baseTime + totalDuration * 0.3,
        text: part1,
        sentences: [
          {
            id: generateUniqueId("s"),
            text: part1,
            startTime: baseTime,
            endTime: baseTime + totalDuration * 0.3,
            timestamp: segment.timestamp,
          },
        ],
      });
    }

    // Segment 2 (New Speaker)
    if (part2) {
      const seg2Time = baseTime + (part1 ? totalDuration * 0.35 : 0);
      newSegments.push({
        id: generateUniqueId("seg"),
        speaker: splitSpeaker,
        timestamp: segment.timestamp,
        startTime: seg2Time,
        endTime: seg2Time + totalDuration * 0.35,
        text: part2,
        sentences: [
          {
            id: generateUniqueId("s"),
            text: part2,
            startTime: seg2Time,
            endTime: seg2Time + totalDuration * 0.35,
            timestamp: segment.timestamp,
          },
        ],
      });
    }

    // Segment 3 (Rest of text back to Original Speaker if part3 exists)
    if (part3) {
      const seg3Time = baseTime + totalDuration * 0.7;
      newSegments.push({
        id: generateUniqueId("seg"),
        speaker: selectedSpeaker,
        timestamp: segment.timestamp,
        startTime: seg3Time,
        endTime: segment.endTime,
        text: part3,
        sentences: [
          {
            id: generateUniqueId("s"),
            text: part3,
            startTime: seg3Time,
            endTime: segment.endTime,
            timestamp: segment.timestamp,
          },
        ],
      });
    }

    if (newSegments.length === 0) {
      alert("Texto inválido para divisão.");
      return;
    }

    onSaveSplit(newSegments, segment.id);
    onClose();
  };

  // Regular Save (Without Split, just text and speaker update)
  const handleSaveRegular = () => {
    const updatedSegment: Segment = {
      ...segment,
      speaker: selectedSpeaker,
      text: currentText,
      sentences: [
        {
          id: segment.sentences[0]?.id || generateUniqueId("s"),
          text: currentText,
          startTime: segment.startTime,
          endTime: segment.endTime,
          timestamp: segment.timestamp,
        },
      ],
    };
    onSaveSplit([updatedSegment], segment.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-slate-700 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] ring-2 ring-amber-500/40">
        {/* Header */}
        <div className="p-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Modo Editor de Transcrição</h3>
                <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/30 uppercase">
                  Modo Editor Ativo
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Corrija o texto ou divida a fala inserindo outro palestrante
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1 bg-[#0F172A]">
          {/* Current Speaker Selection */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] p-3.5 rounded-lg border border-slate-700/80">
            <div>
              <label className="text-xs font-bold text-slate-300 block">Palestrante Atual Deste Bloco:</label>
              <span className="text-xs text-slate-400">Altere o responsável por todo este trecho</span>
            </div>
            <select
              value={selectedSpeaker}
              onChange={(e) => setSelectedSpeaker(e.target.value)}
              className="bg-slate-900 text-slate-100 border border-slate-700 rounded-md text-xs font-bold px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {availableSpeakers.map((spk) => (
                <option key={spk} value={spk}>
                  {spk}
                </option>
              ))}
              <option value="Palestrante 1">Palestrante 1</option>
              <option value="Palestrante 2">Palestrante 2</option>
              <option value="Palestrante 3">Palestrante 3</option>
            </select>
          </div>

          {/* Textarea for Editing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300">
                Texto do Trecho:
              </label>
              <span className="text-[11px] text-slate-400">
                Selecione as palavras ou coloque o cursor onde a fala do outro palestrante começa
              </span>
            </div>

            <textarea
              ref={textareaRef}
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              onSelect={handleSelectText}
              onClick={handleSelectText}
              onKeyUp={handleSelectText}
              rows={5}
              className="w-full bg-[#111827] border border-amber-500/40 rounded-lg p-3.5 text-sm text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none leading-relaxed font-sans"
              placeholder="Digite ou selecione o texto..."
            />
          </div>

          {/* Selection Info & Insert Speaker Tool */}
          <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-2 text-xs text-indigo-200">
              <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-indigo-300">Como funciona a ação INSERIR PALESTRANTE:</strong>
                {selectedSubstring ? (
                  <span>
                    Texto selecionado: <strong className="text-amber-400">"{selectedSubstring}"</strong> será atribuído ao novo palestrante.
                  </span>
                ) : (
                  <span>
                    Selecione as palavras no texto acima que correspondem ao outro palestrante e clique no botão de divisão.
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-indigo-800/40">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-300 font-medium">Atribuir para:</span>
                <select
                  value={splitSpeaker}
                  onChange={(e) => setSplitSpeaker(e.target.value)}
                  className="bg-slate-900 text-slate-100 border border-slate-700 rounded-md text-xs font-bold px-3 py-1.5"
                >
                  {availableSpeakers.map((spk) => (
                    <option key={spk} value={spk}>
                      {spk}
                    </option>
                  ))}
                  <option value="Palestrante 1">Palestrante 1</option>
                  <option value="Palestrante 2">Palestrante 2</option>
                  <option value="Palestrante 3">Palestrante 3</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleInsertSpeaker}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-lg shadow-lg transition-all"
                id="btn-insert-speaker-action"
              >
                <UserPlus className="w-4 h-4" />
                <span>INSERIR PALESTRANTE (DIVIDIR)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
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
            onClick={handleSaveRegular}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-md shadow-lg shadow-indigo-600/30 transition-all"
            id="btn-save-editor"
          >
            <Check className="w-4 h-4" />
            <span>Salvar Alterações</span>
          </button>
        </div>
      </div>
    </div>
  );
};
