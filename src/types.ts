export type SpeakerMode = 'single' | 'multiple';

export interface Sentence {
  id: string;
  text: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  timestamp: string; // e.g. "00:10"
}

export interface Segment {
  id: string;
  speaker: string;     // e.g. "Palestrante 1"
  timestamp: string;   // e.g. "00:00"
  startTime: number;   // in seconds
  endTime: number;     // in seconds
  text: string;
  sentences: Sentence[];
}

export interface TranscriptData {
  title: string;
  speakerMode: SpeakerMode;
  durationSeconds: number;
  summary: string;
  topics: string[];
  keywords: string[];
  segments: Segment[];
  audioUrl?: string; // Blob or Object URL or synthetic audio stream
}

export interface UploadOptions {
  speakerMode: SpeakerMode;
  includeTimestamps: boolean;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: 'pending' | 'active' | 'completed';
  progress: number;
}

export interface AiChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export type AiActionType = 'topics' | 'summary' | 'conclusions' | 'keywords' | 'chat';
