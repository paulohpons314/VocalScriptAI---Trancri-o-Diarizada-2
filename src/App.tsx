import React, { useState, useEffect, useRef } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Header } from "./components/Header";
import { PreUploadConfig } from "./components/PreUploadConfig";
import { ProgressFeedback } from "./components/ProgressFeedback";
import { TranscriptView } from "./components/TranscriptView";
import { FloatingControlWindow } from "./components/FloatingControlWindow";
import { EditorModal } from "./components/EditorModal";
import { AiAssistantModal } from "./components/AiAssistantModal";
import { SpeakerRenameModal } from "./components/SpeakerRenameModal";
import { ProcessingStep, Segment, Sentence, TranscriptData, UploadOptions } from "./types";
import { SAMPLE_MULTI_SPEAKER, SAMPLE_SINGLE_SPEAKER } from "./data/sampleTranscripts";

export default function App() {
  const [options, setOptions] = useState<UploadOptions>({
    speakerMode: "multiple",
    includeTimestamps: true,
  });

  const [appState, setAppState] = useState<"config" | "processing" | "transcript">("config");
  const [processingFileName, setProcessingFileName] = useState("audio.mp3");
  const [currentProgress, setCurrentProgress] = useState(0);

  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    { id: 1, label: "Carregando e validando arquivo de áudio", status: "pending", progress: 20 },
    { id: 2, label: "Analisando voz com IA Gemini 3.6", status: "pending", progress: 50 },
    { id: 3, label: "Realizando Diarização de Palestrantes", status: "pending", progress: 75 },
    { id: 4, label: "Gerando marcas temporais (timestamps)", status: "pending", progress: 90 },
    { id: 5, label: "Concluindo e formatando texto", status: "pending", progress: 100 },
  ]);

  const [transcript, setTranscript] = useState<TranscriptData | null>(null);

  // Audio Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);

  // Modals & UI State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingSegment, setEditingSegment] = useState<Segment | null>(null);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [isRenameSpeakersOpen, setIsRenameSpeakersOpen] = useState(false);
  const [isFloatingControlsVisible, setIsFloatingControlsVisible] = useState(true);

  // Global Spacebar Keyboard Shortcut for Play/Pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // HTML Audio Element Ref for real files
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSpokenSentenceIdRef = useRef<string | null>(null);

  // Initialize SpeechSynthesis voices
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Helper to speak a sentence with speaker-differentiated voice
  const speakSentence = (text: string, speakerName: string, rate: number = 1.0) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      utterance.rate = Math.max(0.7, Math.min(2.0, rate));

      const lowerSpeaker = speakerName.toLowerCase();
      if (lowerSpeaker.includes("2") || lowerSpeaker.includes("renata") || lowerSpeaker.includes("convidado")) {
        utterance.pitch = 1.3;
      } else {
        utterance.pitch = 0.9;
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

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("Speech synthesis error:", err);
    }
  };

  // Synchronize audio element events
  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("ended", handleEnded);
    return () => {
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  // Sync actual HTML audio element or Web Speech API when playing/pausing or sentence changes
  useEffect(() => {
    if (!isPlaying) {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      lastSpokenSentenceIdRef.current = null;
      return;
    }

    // If an uploaded audio element exists with a valid source
    if (audioRef.current && audioRef.current.src && audioRef.current.src !== window.location.href) {
      audioRef.current.playbackRate = playbackRate;
      if (Math.abs(audioRef.current.currentTime - currentTime) > 0.5) {
        audioRef.current.currentTime = currentTime;
      }
      if (audioRef.current.paused) {
        audioRef.current.play().catch((e) => console.warn("Audio play prevented:", e));
      }
    } else {
      // Demo sample mode: use Web Speech Synthesis
      if (activeSentenceId && activeSentenceId !== lastSpokenSentenceIdRef.current && transcript) {
        lastSpokenSentenceIdRef.current = activeSentenceId;
        for (const seg of transcript.segments) {
          const sent = seg.sentences.find((s) => s.id === activeSentenceId);
          if (sent) {
            speakSentence(sent.text, seg.speaker, playbackRate);
            break;
          }
        }
      }
    }
  }, [isPlaying, activeSentenceId, playbackRate, transcript]);

  // Update active sentence highlighting based on currentTime
  useEffect(() => {
    if (!transcript) return;

    let foundSentenceId: string | null = null;
    let foundSegment: Segment | null = null;

    for (const seg of transcript.segments) {
      for (const sent of seg.sentences) {
        if (currentTime >= sent.startTime && currentTime <= sent.endTime + 0.5) {
          foundSentenceId = sent.id;
          foundSegment = seg;
          break;
        }
      }
      if (foundSentenceId) break;
    }

    setActiveSentenceId(foundSentenceId);
    if (foundSegment) {
      setSelectedSegment(foundSegment);
    }
  }, [currentTime, transcript]);

  // Handle Playback Loop timer (for smooth timer & sentence advancement)
  useEffect(() => {
    if (isPlaying) {
      playbackTimerRef.current = setInterval(() => {
        setCurrentTime((prevTime) => {
          // If real audio file is loaded and playing, sync currentTime from audio element
          if (audioRef.current && audioRef.current.src && audioRef.current.src !== window.location.href && !audioRef.current.paused) {
            return audioRef.current.currentTime;
          }
          const nextTime = prevTime + 0.1 * playbackRate;
          if (nextTime >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return nextTime;
        });
      }, 100);
    } else {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
    }

    return () => {
      if (playbackTimerRef.current) {
        clearInterval(playbackTimerRef.current);
      }
    };
  }, [isPlaying, playbackRate, duration]);

  // Handle User Single Click on Sentence (Start Audio & Roll-up from this sentence)
  const handleSentenceClick = (sentence: Sentence, segment: Segment) => {
    setCurrentTime(sentence.startTime);
    setSelectedSegment(segment);
    setActiveSentenceId(sentence.id);
    lastSpokenSentenceIdRef.current = null;
    setIsPlaying(true);

    if (audioRef.current && audioRef.current.src && audioRef.current.src !== window.location.href) {
      audioRef.current.currentTime = sentence.startTime;
      audioRef.current.play().catch((e) => console.warn("Audio play error:", e));
    } else {
      speakSentence(sentence.text, segment.speaker, playbackRate);
      lastSpokenSentenceIdRef.current = sentence.id;
    }
  };

  // Handle Seek from Floating Window
  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenSentenceIdRef.current = null;
  };

  // Handle User Double Click on Sentence (Open Editor Mode)
  const handleSentenceDoubleClick = (sentence: Sentence, segment: Segment) => {
    setIsPlaying(false);
    setEditingSegment(segment);
    setIsEditorOpen(true);
  };

  // Handle Opening Editor for Segment
  const handleOpenEditorForSegment = (segment: Segment) => {
    setIsPlaying(false);
    setEditingSegment(segment);
    setIsEditorOpen(true);
  };

  // Handle File Upload and Gemini API Transcription
  const handleFileSelected = async (file: File) => {
    setProcessingFileName(file.name);
    setAppState("processing");
    setCurrentProgress(5);

    // Create local object URL for audio playback if audio file
    const objectUrl = URL.createObjectURL(file);
    audioRef.current = new Audio(objectUrl);

    // Animated progress simulation while calling backend
    let currentStep = 1;
    const stepInterval = setInterval(() => {
      if (currentStep <= 5) {
        setProcessingSteps((prev) =>
          prev.map((s) => {
            if (s.id < currentStep) return { ...s, status: "completed" };
            if (s.id === currentStep) return { ...s, status: "active" };
            return { ...s, status: "pending" };
          })
        );
        setCurrentProgress((currentStep / 5) * 85);
        currentStep++;
      } else {
        clearInterval(stepInterval);
      }
    }, 800);

    try {
      // Read file as Base64
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = async () => {
        const base64Data = reader.result as string;

        const response = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            audioData: base64Data,
            mimeType: file.type || "audio/mp3",
            speakerMode: options.speakerMode,
            includeTimestamps: options.includeTimestamps,
            fileName: file.name,
          }),
        });

        const data = await response.json();

        clearInterval(stepInterval);

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Erro ao realizar transcrição.");
        }

        // Set completed state
        setProcessingSteps((prev) => prev.map((s) => ({ ...s, status: "completed" })));
        setCurrentProgress(100);

        const resultTranscript: TranscriptData = {
          ...data.transcription,
          speakerMode: options.speakerMode,
          audioUrl: objectUrl,
        };

        setTimeout(() => {
          setTranscript(resultTranscript);
          setDuration(resultTranscript.durationSeconds || 120);
          setCurrentTime(0);
          setAppState("transcript");
        }, 500);
      };
    } catch (error: any) {
      clearInterval(stepInterval);
      alert(`Falha no processamento: ${error.message || "Tente novamente com outro arquivo."}`);
      setAppState("config");
    }
  };

  // Handle Load Demo Samples
  const handleLoadSample = (sampleType: "multi" | "single") => {
    setProcessingFileName(sampleType === "multi" ? "entrevista_podcast.mp3" : "palestra_tecnica.mp3");
    setAppState("processing");
    setCurrentProgress(10);

    let step = 1;
    const interval = setInterval(() => {
      if (step <= 5) {
        setProcessingSteps((prev) =>
          prev.map((s) => {
            if (s.id < step) return { ...s, status: "completed" };
            if (s.id === step) return { ...s, status: "active" };
            return { ...s, status: "pending" };
          })
        );
        setCurrentProgress((step / 5) * 100);
        step++;
      } else {
        clearInterval(interval);
        const sampleData = sampleType === "multi" ? SAMPLE_MULTI_SPEAKER : SAMPLE_SINGLE_SPEAKER;
        setTranscript(sampleData);
        setDuration(sampleData.durationSeconds);
        setCurrentTime(0);
        setAppState("transcript");
      }
    }, 400);
  };

  // Save changes from Editor Modal (including splits / INSERIR PALESTRANTE)
  const handleSaveSplitSegments = (updatedSegments: Segment[], targetSegmentId: string) => {
    if (!transcript) return;

    const targetIndex = transcript.segments.findIndex((s) => s.id === targetSegmentId);
    if (targetIndex === -1) return;

    const newSegmentsList = [...transcript.segments];
    // Replace target segment with the newly split/updated array of segments
    newSegmentsList.splice(targetIndex, 1, ...updatedSegments);

    setTranscript({
      ...transcript,
      segments: newSegmentsList,
    });
  };

  // Global Speaker Rename Handler
  const handleRenameSpeakersGlobal = (renameMap: { [oldName: string]: string }) => {
    if (!transcript) return;

    const updatedSegments = transcript.segments.map((seg) => {
      const newSpeaker = renameMap[seg.speaker] || seg.speaker;
      return {
        ...seg,
        speaker: newSpeaker,
      };
    });

    setTranscript({
      ...transcript,
      segments: updatedSegments,
    });
  };

  // Reorder speech blocks via Drag and Drop
  const handleReorderSegments = (fromIndex: number, toIndex: number) => {
    if (!transcript) return;
    const newSegments = [...transcript.segments];
    const [moved] = newSegments.splice(fromIndex, 1);
    newSegments.splice(toIndex, 0, moved);
    setTranscript({
      ...transcript,
      segments: newSegments,
    });
  };

  // Toggle Timestamps Globally
  const handleToggleTimestamps = () => {
    setOptions((prev) => ({ ...prev, includeTimestamps: !prev.includeTimestamps }));
  };

  // Reset App to upload screen
  const handleReset = () => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setTranscript(null);
    setAppState("config");
  };

  // Available unique speaker names for modal dropdown
  const availableSpeakers = transcript
    ? Array.from(new Set(transcript.segments.map((s) => s.speaker)))
    : ["Palestrante 1", "Palestrante 2"];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans selection:bg-indigo-600 selection:text-white flex flex-col">
      {/* Navbar Header */}
      <Header
        transcript={transcript}
        showTimestamps={options.includeTimestamps}
        isFloatingControlsVisible={isFloatingControlsVisible}
        onToggleFloatingControls={() => setIsFloatingControlsVisible(!isFloatingControlsVisible)}
        onReset={handleReset}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        onOpenRenameSpeakers={() => setIsRenameSpeakersOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-24">
        {appState === "config" && (
          <PreUploadConfig
            options={options}
            setOptions={setOptions}
            onFileSelected={handleFileSelected}
            onLoadSample={handleLoadSample}
          />
        )}

        {appState === "processing" && (
          <ProgressFeedback
            fileName={processingFileName}
            steps={processingSteps}
            currentProgress={currentProgress}
          />
        )}

        {appState === "transcript" && transcript && (
          <TranscriptView
            transcript={transcript}
            currentTime={currentTime}
            isPlaying={isPlaying}
            showTimestamps={options.includeTimestamps}
            activeSentenceId={activeSentenceId}
            selectedSegmentId={selectedSegment?.id || null}
            onSentenceClick={handleSentenceClick}
            onSentenceDoubleClick={handleSentenceDoubleClick}
            onOpenEditorForSegment={handleOpenEditorForSegment}
            onReorderSegments={handleReorderSegments}
          />
        )}
      </main>

      {/* Floating Control Window */}
      {appState === "transcript" && transcript && isFloatingControlsVisible && (
        <FloatingControlWindow
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          playbackRate={playbackRate}
          onChangeSpeed={(speed) => setPlaybackRate(speed)}
          currentTime={currentTime}
          duration={duration}
          onSeek={handleSeek}
          showTimestamps={options.includeTimestamps}
          onToggleTimestamps={handleToggleTimestamps}
          onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
          onInsertSpeakerAction={() => {
            const targetSeg = selectedSegment || transcript.segments[0];
            if (targetSeg) {
              handleOpenEditorForSegment(targetSeg);
            }
          }}
          onClose={() => setIsFloatingControlsVisible(false)}
        />
      )}

      {/* Sticky Button to Show Floating Control Window if Hidden */}
      {appState === "transcript" && transcript && !isFloatingControlsVisible && (
        <button
          onClick={() => setIsFloatingControlsVisible(true)}
          className="fixed bottom-6 right-6 z-40 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 border border-indigo-400 transition-all hover:scale-105"
          title="Abrir Painel Flutuante de Áudio [Pressione Espaço para Play/Pause]"
          id="show-floating-controls-btn"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Controles de Áudio</span>
          <span className="bg-indigo-900/80 text-amber-300 px-2 py-0.5 rounded text-xs font-mono">Espaço</span>
        </button>
      )}

      {/* Editor Modal for Text & Diarization Corrections */}
      {editingSegment && (
        <EditorModal
          segment={editingSegment}
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          onSaveSplit={handleSaveSplitSegments}
          availableSpeakers={availableSpeakers}
        />
      )}

      {/* AI Assistant Drawer ("FALAR COM IA") */}
      {transcript && (
        <AiAssistantModal
          isOpen={isAiAssistantOpen}
          onClose={() => setIsAiAssistantOpen(false)}
          transcript={transcript}
        />
      )}

      {/* Global Speaker Rename Modal */}
      {transcript && (
        <SpeakerRenameModal
          isOpen={isRenameSpeakersOpen}
          onClose={() => setIsRenameSpeakersOpen(false)}
          transcript={transcript}
          onRenameSpeakersGlobal={handleRenameSpeakersGlobal}
        />
      )}
    </div>
  );
}
