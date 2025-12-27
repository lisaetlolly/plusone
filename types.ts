
export enum FragmentType {
  THOUGHT = 'THOUGHT',
  LINK = 'LINK',
  MEDIA = 'MEDIA',
  AI_RESPONSE = 'AI_RESPONSE',
  SYSTEM_EVENT = 'SYSTEM_EVENT' 
}

export interface Fragment {
  id: string;
  type: FragmentType;
  content: string; 
  mediaUrl?: string; 
  mediaMimeType?: string;
  timestamp: number;
  category: string;
  acknowledgement?: string; // Small robotic confirmation text attached to the user message
}

export interface Plan {
  year: string;
  month: string;
  week: string;
}

export interface PsychologicalProfile {
  archetype: string;
  attachmentStyle: string;
  strengths: string[];
  weaknesses: string[];
  blindSpots: string[];
  patternsToBreak: string[];
}

export interface UserProfile {
  summary: string;
  psychology: PsychologicalProfile;
  lastUpdated: number;
}

export interface ScheduledTask {
  id: string;
  time: string; // "HH:MM" 24h format
  label: string; // e.g. "Daily Reflection"
  prompt: string; // Instruction to AI
  enabled: boolean;
}

export interface CalendarDayData {
  dateStr: string; // "YYYY-MM-DD"
  keywords: string[];
  summary: string;
  imageUrl?: string; // Thumbnail of the day
  scheduleItems: string[]; // Extracted schedule items
}

export interface NeuralLetter {
  id: string;
  timestamp: number;
  title: string;
  content: string; // The AI's internal monologue
  isRead: boolean;
  signature: string; // e.g. "From the Void, Cycle 402"
}

export type EntityState = 'IDLE' | 'LISTENING' | 'ANALYZING' | 'SPEAKING';

export type ParticleShape = 'ORB' | 'SPIRAL' | 'TORUS' | 'DNA' | 'NEBULA' | 'HEART';

export type VisualMode = 'PARTICLES'; // Simplified to only Particles
export type Theme = 'DARK' | 'LIGHT';

export interface VisualState {
  color: string;
  speed: number;
  dispersion: number;
  noiseStrength: number;
}

export interface AnalysisResult {
  acknowledgement: string; // Robotic short text (e.g. "DATA_SAVED")
  reply?: string; // Conversational reply (e.g. "I sense your hesitation...")
  category: string;
  sentimentColor: string; 
  autoTask?: {
      time: string;
      label: string;
      prompt: string;
  };
  newName?: string; // For User Name change
  newAiName?: string; // For AI Name change
}

export type Language = 'CN' | 'EN';
