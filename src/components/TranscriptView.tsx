import React, { useEffect, useRef, useState } from "react";
import { User, Users, Clock, Edit2, Play, Volume2, Sparkles, AlertCircle, GripVertical, Move } from "lucide-react";
import { Segment, Sentence, TranscriptData } from "../types";
import { formatTime } from "../utils/timeUtils";

interface TranscriptViewProps {
  transcript: TranscriptData;
  currentTime: number;
  isPlaying: boolean;
  showTimestamps: boolean;
  activeSentenceId: string | null;
  selectedSegmentId: string | null;
  onSentenceClick: (sentence: Sentence, segment: Segment) => void;
  onSentenceDoubleClick: (sentence: Sentence, segment: Segment) => void;
  onOpenEditorForSegment: (segment: Segment, initialSentenceIndex?: number) => void;
  onReorderSegments: (fromIndex: number, toIndex: number) => void;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  transcript,
  currentTime,
  isPlaying,
  showTimestamps,
  activeSentenceId,
  selectedSegmentId,
  onSentenceClick,
  onSentenceDoubleClick,
  onOpenEditorForSegment,
  onReorderSegments,
}) => {
  const sentenceRefs = useRef<{ [key: string]: HTMLSpanElement | null }>({});
  const activeContainerRef = useRef<HTMLDivElement>(null);

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Auto Roll-Up / Smooth Scroll to Active Sentence during audio playback
  useEffect(() => {
    if (isPlaying && activeSentenceId && sentenceRefs.current[activeSentenceId]) {
      const activeEl = sentenceRefs.current[activeSentenceId];
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [isPlaying, activeSentenceId]);

  // Color generator for different speakers
  const getSpeakerBadgeStyle = (speakerName: string) => {
    const lower = speakerName.toLowerCase();
    if (lower.includes("1") || lower.includes("a") || lower.includes("apresentador") || lower.includes("principal")) {
      return "text-indigo-400 bg-indigo-500/10 border-indigo-500/30";
    }
    if (lower.includes("2") || lower.includes("b") || lower.includes("convidado") || lower.includes("renata")) {
      return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    }
    if (lower.includes("3") || lower.includes("c")) {
      return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    }
    return "text-indigo-300 bg-indigo-500/10 border-indigo-500/20";
  };

  const getSpeakerBorderAccent = (speakerName: string) => {
    const lower = speakerName.toLowerCase();
    if (lower.includes("1") || lower.includes("a") || lower.includes("apresentador") || lower.includes("principal")) {
      return "border-l-indigo-500";
    }
    if (lower.includes("2") || lower.includes("b") || lower.includes("convidado") || lower.includes("renata")) {
      return "border-l-emerald-500";
    }
    if (lower.includes("3") || lower.includes("c")) {
      return "border-l-amber-500";
    }
    return "border-l-indigo-400";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-fade-in pb-36">
      {/* Transcript Header Info Bar */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {transcript.speakerMode === "single" ? "UM PALESTRANTE" : "MAIS DE UM PALESTRANTE (DIARIZADO)"}
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-white mt-2">{transcript.title}</h2>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5 bg-[#111827] px-2.5 py-1 rounded border border-slate-800">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              {formatTime(transcript.durationSeconds)}
            </span>
            <span>•</span>
            <span className="bg-[#111827] px-2.5 py-1 rounded border border-slate-800">
              {transcript.segments.length} blocos de fala
            </span>
          </div>
        </div>

        {/* Quick Instructions banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300 bg-[#111827]/80 p-3 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Instrução:</strong> Clique 1x para tocar. Arraste e solte o ícone <GripVertical className="w-3.5 h-3.5 inline text-slate-400" /> para trocar de posição qualquer caixa de fala.
            </span>
          </div>
          <div className="text-[11px] font-mono text-indigo-300 shrink-0 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/60">
            Atalho: <kbd className="font-bold text-amber-400">Espaço</kbd> (Play/Pause)
          </div>
        </div>
      </div>

      {/* Main Transcript Body */}
      <div ref={activeContainerRef} className="space-y-4">
        {transcript.segments.map((segment, index) => {
          const isSelectedSegment = selectedSegmentId === segment.id;
          const borderAccentClass = getSpeakerBorderAccent(segment.speaker);
          const isBeingDragged = draggedIndex === index;
          const isTargetedOver = dragOverIndex === index && draggedIndex !== index;

          return (
            <div
              key={segment.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", index.toString());
                setDraggedIndex(index);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverIndex(index);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const fromIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
                if (!isNaN(fromIndex) && fromIndex !== index) {
                  onReorderSegments(fromIndex, index);
                }
                setDraggedIndex(null);
                setDragOverIndex(null);
              }}
              onDragEnd={() => {
                setDraggedIndex(null);
                setDragOverIndex(null);
              }}
              className={`group relative bg-[#1E293B] border-y border-r border-slate-800 rounded-r-xl border-l-4 ${borderAccentClass} p-5 transition-all duration-200 ${
                isBeingDragged ? "opacity-40 border-dashed border-indigo-400 scale-[0.98]" : ""
              } ${isTargetedOver ? "ring-2 ring-amber-400 bg-slate-800" : ""} ${
                isSelectedSegment && !isBeingDragged
                  ? "bg-slate-800/90 shadow-xl ring-1 ring-indigo-500/40"
                  : "hover:bg-slate-800/60"
              }`}
            >
              {/* Speaker Header & Drag Handle & Timestamp */}
              <div className="flex items-center justify-between gap-3 mb-3 pb-2 border-b border-slate-800/60">
                <div className="flex items-center gap-2.5">
                  {/* Drag Handle Icon */}
                  <div
                    className="cursor-grab active:cursor-grabbing text-slate-500 hover:text-amber-400 p-1 rounded hover:bg-slate-800 transition"
                    title="Arraste e solte para reordenar esta caixa de texto"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wide border ${getSpeakerBadgeStyle(
                      segment.speaker
                    )}`}
                  >
                    <User className="w-3.5 h-3.5" />
                    {segment.speaker}
                  </span>

                  {showTimestamps && (
                    <span className="text-xs font-mono text-slate-400 bg-[#111827] px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      [{segment.timestamp}]
                    </span>
                  )}
                </div>

                {/* Edit Segment Button */}
                <button
                  onClick={() => onOpenEditorForSegment(segment)}
                  className="opacity-80 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded border border-slate-700"
                  title="Abrir Modo Editor para esta fala"
                  id={`edit-segment-${segment.id}`}
                >
                  <Edit2 className="w-3 h-3 text-indigo-400" />
                  <span>Editar</span>
                </button>
              </div>

              {/* Sentences with subtle glow highlighting */}
              <div className="text-slate-200 text-sm sm:text-base leading-relaxed space-y-1 pl-1">
                {segment.sentences.map((sentence) => {
                  const isActive = activeSentenceId === sentence.id;

                  return (
                    <span
                      key={sentence.id}
                      ref={(el) => (sentenceRefs.current[sentence.id] = el)}
                      onClick={() => onSentenceClick(sentence, segment)}
                      onDoubleClick={() => onSentenceDoubleClick(sentence, segment)}
                      className={`inline cursor-pointer rounded px-1.5 py-0.5 mx-0.5 transition-all duration-300 ${
                        isActive
                          ? "bg-indigo-500/20 text-white font-medium ring-2 ring-indigo-500/50 shadow-sm"
                          : "hover:bg-slate-800/80 hover:text-white"
                      }`}
                      title="Clique 1x para tocar a partir daqui. Clique 2x para editar."
                    >
                      {sentence.text}{" "}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

