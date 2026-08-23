import React, { useState } from "react";
import { motion } from "motion/react";
import { Play, Pause, FastForward, UserPlus, Clock, Sparkles, GripHorizontal, ChevronDown, Volume2, VolumeX, X, Command } from "lucide-react";
import { formatTime } from "../utils/timeUtils";

interface FloatingControlWindowProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  playbackRate: number;
  onChangeSpeed: (speed: number) => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  showTimestamps: boolean;
  onToggleTimestamps: () => void;
  onOpenAiAssistant: () => void;
  onInsertSpeakerAction: () => void;
  onClose: () => void;
}

export const FloatingControlWindow: React.FC<FloatingControlWindowProps> = ({
  isPlaying,
  onTogglePlay,
  playbackRate,
  onChangeSpeed,
  currentTime,
  duration,
  onSeek,
  showTimestamps,
  onToggleTimestamps,
  onOpenAiAssistant,
  onInsertSpeakerAction,
  onClose,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ x: 0, y: 0 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-800/95 border border-slate-600 shadow-2xl rounded-2xl backdrop-blur-xl p-3 max-w-2xl w-[92vw] sm:w-[680px] text-slate-100 select-none cursor-grab active:cursor-grabbing border-t-2 border-t-indigo-500"
      id="floating-popup-window"
    >
      {/* Mini Handle & Header Bar */}
      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-700/80">
        <div className="flex items-center gap-2">
          <GripHorizontal className="w-4 h-4 text-slate-400" />
          <span className="text-[11px] font-bold text-slate-300 tracking-wider uppercase">
            Controle de Áudio & Diarização
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
            Atalho: <kbd className="text-amber-400 font-bold">Espaço</kbd>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition"
            title={isMinimized ? "Expandir" : "Minimizar"}
          >
            <ChevronDown className={`w-4 h-4 transform transition-transform ${isMinimized ? "rotate-180" : ""}`} />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition"
            title="Ocultar Painel Flutuante"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="space-y-2.5 cursor-default" onClick={(e) => e.stopPropagation()}>
          {/* Progress Scrubber */}
          <div className="space-y-1 px-1">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              id="audio-progress-scrubber"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {/* Play Button & Speed */}
            <div className="flex items-center gap-3">
              <button
                onClick={onTogglePlay}
                className={`w-10 h-10 flex items-center justify-center rounded-full text-slate-900 transition-all font-bold shadow-lg ${
                  isPlaying
                    ? "bg-amber-400 hover:bg-amber-300 ring-2 ring-amber-400/50"
                    : "bg-white hover:bg-slate-200"
                }`}
                id="floating-play-pause-btn"
                title={isPlaying ? "Pausar áudio [Espaço]" : "Tocar áudio [Espaço]"}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-slate-900" /> : <Play className="w-5 h-5 fill-slate-900 ml-0.5" />}
              </button>

              <div className="flex items-center gap-1 bg-slate-700/80 rounded-lg px-2.5 py-1.5 border border-slate-600/80">
                <span className="text-[10px] font-bold text-slate-400">VEL</span>
                <select
                  value={playbackRate}
                  onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
                  className="bg-transparent text-xs font-bold text-indigo-400 hover:text-white focus:outline-none cursor-pointer"
                  id="floating-speed-select"
                  title="Acelerar / Reduzir Velocidade"
                >
                  {speedOptions.map((spd) => (
                    <option key={spd} value={spd} className="bg-slate-800 text-slate-100">
                      {spd}x
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-slate-700"></div>

            {/* Middle Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={onInsertSpeakerAction}
                className="flex flex-col items-center gap-0.5 hover:bg-slate-700/60 px-2.5 py-1 rounded-lg transition-all border border-transparent hover:border-slate-600"
                id="floating-insert-speaker-btn"
                title="Inserir troca de palestrante na fala selecionada"
              >
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Diarização</span>
                <span className="text-xs text-white font-medium flex items-center gap-1">
                  <UserPlus className="w-3 h-3 text-amber-400" />
                  <span>Inserir Palestrante</span>
                </span>
              </button>

              <button
                onClick={onToggleTimestamps}
                className="flex flex-col items-center gap-0.5 hover:bg-slate-700/60 px-2.5 py-1 rounded-lg transition-all border border-transparent hover:border-slate-600"
                id="floating-timestamp-toggle"
                title={showTimestamps ? "Ocultar Timestamp" : "Exibir Timestamp"}
              >
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Timestamp</span>
                <span className="text-xs text-white font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  <span>{showTimestamps ? "Ocultar" : "Exibir"}</span>
                </span>
              </button>
            </div>

            <div className="hidden sm:block h-7 w-px bg-slate-700"></div>

            {/* AI Action CTA */}
            <button
              onClick={onOpenAiAssistant}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform flex items-center gap-1.5"
              id="floating-ai-assistant-btn"
            >
              <Sparkles className="w-4 h-4" />
              <span>Falar com IA</span>
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

