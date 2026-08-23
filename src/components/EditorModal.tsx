import React, { useState, useRef, useEffect } from "react";
import {
  X,
  UserPlus,
  Check,
  User,
  Scissors,
  AlertCircle,
  HelpCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Clock,
  Sparkles,
  Radio,
} from "lucide-react";
import { Segment, Sentence } from "../types";
import { generateUniqueId, formatTime } from "../utils/timeUtils";

interface EditorModalProps {
  segment: Segment;
  isOpen: boolean;
  onClose: () => void;
  onSaveSplit: (updatedSegments: Segment[], targetSegmentId: string) => void;
  availableSpeakers: string[];
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  playbackRate: number;
  onChangeSpeed: (speed: number) => void;
  onPlaySegment?: (startTime: number, endTime: number) => void;
}

export const EditorModal: React.FC<EditorModalProps> = ({
  segment,
  isOpen,
  onClose,
  onSaveSplit,
  availableSpeakers,
  isPlaying,
  onTogglePlay,
  currentTime,
  duration,
  onSeek,
  playbackRate,
  onChangeSpeed,
  onPlaySegment,
}) => {
  if (!isOpen) return null;

  const originalText = segment.text;
  const originalSpeaker = segment.speaker;

  const [currentText, setCurrentText] = useState(segment.text);
  const [selectedSpeaker, setSelectedSpeaker] = useState(segment.speaker);
  const [splitSpeaker, setSplitSpeaker] = useState<string>(
    segment.speaker === "Palestrante 1" ? "Palestrante 2" : "Palestrante 1"
  );
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [selectedSubstring, setSelectedSubstring] = useState<string>("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cursorPosRef = useRef<{ start: number; end: number }>({
    start: segment.text.length,
    end: segment.text.length,
  });

  // Voice Dictation (Speech Recognition) State
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [dictationFeedback, setDictationFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Text-To-Speech (TTS) State
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);

  // Insert dictated text directly at the cursor position
  const insertDictatedTextAtCursor = (dictatedChunk: string) => {
    if (!dictatedChunk) return;
    const chunkTrimmed = dictatedChunk.trim();
    if (!chunkTrimmed) return;

    setCurrentText((prev) => {
      const start = Math.min(Math.max(0, cursorPosRef.current.start), prev.length);
      const end = Math.min(Math.max(start, cursorPosRef.current.end), prev.length);

      const textBefore = prev.substring(0, start);
      const textAfter = prev.substring(end);

      // Smart spacing
      const needsSpaceBefore = textBefore.length > 0 && !/\s$/.test(textBefore);
      const needsSpaceAfter = textAfter.length > 0 && !/^\s/.test(textAfter);

      const formattedChunk = `${needsSpaceBefore ? " " : ""}${chunkTrimmed}${needsSpaceAfter ? " " : ""}`;
      const newText = textBefore + formattedChunk + textAfter;

      const newCursorPos = start + formattedChunk.length;
      cursorPosRef.current = { start: newCursorPos, end: newCursorPos };

      setSelectionStart(newCursorPos);
      setSelectionEnd(newCursorPos);
      setSelectedSubstring("");

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
      }, 10);

      return newText;
    });
  };

  const insertDictatedTextRef = useRef(insertDictatedTextAtCursor);
  useEffect(() => {
    insertDictatedTextRef.current = insertDictatedTextAtCursor;
  });

  // Initialize Speech Recognition if available
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "pt-BR";

      recognition.onstart = () => {
        setIsListening(true);
        setDictationFeedback("Ouvindo... O texto falado será inserido na posição do cursor.");
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          insertDictatedTextRef.current(finalTranscript);
          setDictationFeedback(`Texto inserido na posição do cursor: "${finalTranscript.trim()}"`);
        } else if (interimTranscript) {
          setDictationFeedback(`Ouvindo: "${interimTranscript.trim()}"...`);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setDictationFeedback("Permissão de microfone negada. Verifique as configurações do navegador.");
        } else if (event.error === "no-speech") {
          setDictationFeedback("Nenhuma voz detectada. Tente falar novamente.");
        } else {
          setDictationFeedback(`Erro no microfone: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn("Could not init speech recognition:", err);
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Toggle Voice Dictation (Microphone)
  const handleToggleDictation = () => {
    if (!speechSupported) {
      alert("O seu navegador não possui suporte à API de Reconhecimento de Voz (Web Speech API). Recomendamos usar Google Chrome, Edge ou Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      setDictationFeedback(null);
    } else {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
      } catch (err) {
        console.warn("Recognition start error:", err);
      }
    }
  };

  // Text-To-Speech (TTS) handler
  const handleToggleTts = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Seu navegador não suporta a síntese de voz (TTS).");
      return;
    }

    if (isTtsPlaying) {
      window.speechSynthesis.cancel();
      setIsTtsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = currentText.trim() || segment.text;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "pt-BR";
    utterance.rate = Math.max(0.7, Math.min(2.0, playbackRate));

    const lowerSpeaker = selectedSpeaker.toLowerCase();
    if (lowerSpeaker.includes("2") || lowerSpeaker.includes("renata") || lowerSpeaker.includes("convidado")) {
      utterance.pitch = 1.25;
    } else {
      utterance.pitch = 0.95;
    }

    const voices = window.speechSynthesis.getVoices();
    const ptVoices = voices.filter((v) => v.lang.startsWith("pt"));
    if (ptVoices.length > 1) {
      if (lowerSpeaker.includes("2") || lowerSpeaker.includes("renata")) {
        utterance.voice = ptVoices[1] || ptVoices[0];
      } else {
        utterance.voice = ptVoices[0];
      }
    } else if (ptVoices.length === 1) {
      utterance.voice = ptVoices[0];
    }

    utterance.onstart = () => setIsTtsPlaying(true);
    utterance.onend = () => setIsTtsPlaying(false);
    utterance.onerror = () => setIsTtsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  // Play Segment Audio from startTime
  const handlePlaySegmentAudio = () => {
    if (onPlaySegment) {
      onPlaySegment(segment.startTime, segment.endTime);
    } else {
      onSeek(segment.startTime);
      if (!isPlaying) {
        onTogglePlay();
      }
    }
  };

  // Restore Original Text for this block (Desfazer / Reverter)
  const handleRevertBlock = () => {
    setCurrentText(originalText);
    setSelectedSpeaker(originalSpeaker);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
    setDictationFeedback("Texto restaurado para a versão original deste bloco.");
    setTimeout(() => setDictationFeedback(null), 3000);
  };

  // Capture user selection inside textarea
  const handleSelectText = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      cursorPosRef.current = { start, end };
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
      alert("Por favor, selecione uma palavra ou posicione o cursor no texto para inserir o novo palestrante.");
      return;
    }

    const start = selectionStart;
    const end = selectionEnd && selectionEnd > start ? selectionEnd : start;

    const part1 = currentText.substring(0, start).trim();
    let part2 = "";
    let part3 = "";

    if (start !== end) {
      part2 = currentText.substring(start, end).trim();
      part3 = currentText.substring(end).trim();
    } else {
      part2 = currentText.substring(start).trim();
      part3 = "";
    }

    const newSegments: Segment[] = [];
    const baseTime = segment.startTime;
    const totalDuration = Math.max(1, segment.endTime - segment.startTime);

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

  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-slate-700 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] ring-2 ring-amber-500/50">
        {/* Header */}
        <div className="p-4 bg-[#111827] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Modo Editor de Transcrição</h3>
                <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/30 uppercase">
                  Edição & Escuta Ativa
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Corrija, dite por voz, escute o áudio em tempo real ou divida a fala
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Fechar Editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Integrated Audio Control Bar Inside Editor */}
        <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            {/* Play/Pause Global Audio */}
            <button
              type="button"
              onClick={onTogglePlay}
              className={`p-2 rounded-full font-bold transition-all shadow ${
                isPlaying
                  ? "bg-amber-400 text-slate-950 hover:bg-amber-300 ring-2 ring-amber-400/50"
                  : "bg-white text-slate-900 hover:bg-slate-200"
              }`}
              title={isPlaying ? "Pausar Áudio Geral [Espaço]" : "Tocar Áudio Geral [Espaço]"}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
            </button>

            {/* Play Specific Segment Audio */}
            <button
              type="button"
              onClick={handlePlaySegmentAudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/80 hover:bg-indigo-600 text-white font-semibold rounded-lg border border-indigo-500/50 transition"
              title={`Ouvir este trecho específico (${segment.timestamp || formatTime(segment.startTime)})`}
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Ouvir Este Trecho ({segment.timestamp || formatTime(segment.startTime)})</span>
            </button>

            {/* Rewind / Fast-Forward 5s */}
            <button
              type="button"
              onClick={() => onSeek(Math.max(0, currentTime - 5))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
              title="Voltar 5 segundos"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSeek(Math.min(duration, currentTime + 5))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
              title="Avançar 5 segundos"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Speed selection */}
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold">VEL</span>
              <select
                value={playbackRate}
                onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
                className="bg-transparent text-indigo-400 font-bold focus:outline-none cursor-pointer text-xs"
              >
                {speedOptions.map((spd) => (
                  <option key={spd} value={spd} className="bg-slate-800 text-white">
                    {spd}x
                  </option>
                ))}
              </select>
            </div>

            {/* Scrubber progress */}
            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
              <span className="text-amber-400 font-bold">{formatTime(currentTime)}</span>
              <span>/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 bg-[#0F172A]">
          {/* Current Speaker Selection */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] p-3.5 rounded-xl border border-slate-700/80">
            <div>
              <label className="text-xs font-bold text-slate-300 block">Palestrante Atual Deste Bloco:</label>
              <span className="text-xs text-slate-400">Altere o responsável por todo este trecho</span>
            </div>
            <select
              value={selectedSpeaker}
              onChange={(e) => setSelectedSpeaker(e.target.value)}
              className="bg-slate-900 text-slate-100 border border-slate-700 rounded-lg text-xs font-bold px-3.5 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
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

          {/* Textarea for Editing + Microphone Dictation & TTS toolbar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-300">
                Texto da Transcrição:
              </label>

              {/* Voice Dictation (Microphone) & TTS Actions */}
              <div className="flex items-center gap-2">
                {/* Voice Dictation Button */}
                <button
                  type="button"
                  onClick={handleToggleDictation}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-all shadow ${
                    isListening
                      ? "bg-rose-600 hover:bg-rose-500 text-white animate-pulse ring-2 ring-rose-400"
                      : "bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40"
                  }`}
                  id="btn-voice-dictation"
                  title="Falar o texto através do microfone (Reconhecimento de Voz)"
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Parar Gravação (Ouvindo...)</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-rose-400" />
                      <span>Falar Texto (Microfone)</span>
                    </>
                  )}
                </button>

                {/* Text-To-Speech (TTS) Button */}
                <button
                  type="button"
                  onClick={handleToggleTts}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-all border ${
                    isTtsPlaying
                      ? "bg-emerald-600 text-white border-emerald-400 animate-pulse"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                  }`}
                  id="btn-tts-listen"
                  title="Ouvir a leitura deste texto com síntese de voz (TTS)"
                >
                  {isTtsPlaying ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Parar Leitura (TTS)</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Ouvir Texto (TTS)</span>
                    </>
                  )}
                </button>

                {/* Revert Single Block Changes */}
                <button
                  type="button"
                  onClick={handleRevertBlock}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300 text-xs rounded-lg border border-slate-700 transition"
                  title="Restaurar o texto original que estava antes da edição deste bloco"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar Bloco</span>
                </button>
              </div>
            </div>

            {/* Live Dictation Banner */}
            {isListening && (
              <div className="flex items-center gap-2 p-2.5 bg-rose-950/40 border border-rose-500/40 rounded-lg text-rose-200 text-xs animate-pulse">
                <Radio className="w-4 h-4 text-rose-400 animate-spin shrink-0" />
                <span>
                  <strong>Microfone ativo:</strong> Fale no microfone. As palavras ditadas serão inseridas <u>automaticamente na posição do cursor</u> no texto abaixo.
                </span>
              </div>
            )}

            {dictationFeedback && !isListening && (
              <div className="flex items-center gap-2 p-2 bg-indigo-950/40 border border-indigo-500/30 rounded-lg text-indigo-200 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{dictationFeedback}</span>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={currentText}
              onChange={(e) => {
                setCurrentText(e.target.value);
                const pos = e.target.selectionStart;
                cursorPosRef.current = { start: pos, end: pos };
              }}
              onSelect={handleSelectText}
              onClick={handleSelectText}
              onKeyUp={handleSelectText}
              onFocus={handleSelectText}
              rows={5}
              className="w-full bg-[#111827] border border-amber-500/40 rounded-xl p-3.5 text-sm text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none leading-relaxed font-sans"
              placeholder="Digite ou posicione o cursor e clique em 'Falar Texto' para ditar por voz..."
            />
          </div>

          {/* Selection Info & Insert Speaker Tool */}
          <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-4 space-y-3">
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
        <div className="p-4 bg-[#111827] border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRevertBlock}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Desfazer Alterações Deste Bloco</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSaveRegular}
              className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-600/30 transition-all"
              id="btn-save-editor"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Alterações</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
