export interface Track {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'synth' | 'vocals';
  color: string;
  clips: Clip[];
  volume: number;
  pan: number;
  reverb: number;
  delay: number;
  compression: number;
  eq: number;
  isMuted: boolean;
  isSolo: boolean;
}

export interface Clip {
  id: string;
  name: string;
  start: number; // in beats
  duration: number; // in beats
}

export type View = 'studio' | 'ai-gen' | 'beats' | 'vocals' | 'dippy';

export interface GeneratedTrack {
  id: number;
  name: string;
  url: string;
  prompt: string;
}

export interface VocalPreset {
  name: string;
  exag: number;
  temp: number;
  cfg: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
