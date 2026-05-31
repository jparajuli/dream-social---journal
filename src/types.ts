export interface Dream {
  id: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  text: string;
  moodTags: string[];
  symbolTags: string[];
  isImagination: boolean; // false = Sleeping Dream, true = Imagination
  sleepQuality?: number; // 1-10
  vividness?: number; // 1-10
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
  comments: DreamComment[];
  reactions: { [key: string]: number }; // e.g. "wow", "mystical", "lucid", "spooky"
  myReaction?: string; // the reaction the current user gave
  aiAnalysis?: DreamAnalysis;
}

export interface DreamComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface DreamAnalysis {
  psychological: string;
  mystical: string;
  sentiment: {
    positive: number; // e.g., 60
    negative: number; // e.g., 20
    neutral: number;  // e.g., 20
  };
  keyThemes: string[];
  lucidityPotential: string; // e.g., "High", "Medium", "Low"
}

export interface SymbolMeaning {
  symbol: string;
  emoji: string;
  meaning: string;
}

export const MOODS = [
  { id: 'lucid', label: 'Lucid', emoji: '🌀', color: 'from-cyan-500 to-blue-500' },
  { id: 'nightmare', label: 'Nightmare', emoji: '☠️', color: 'from-red-600 to-black' },
  { id: 'dreamy', label: 'Dreamy', emoji: '✨', color: 'from-purple-400 to-pink-500' },
  { id: 'mystic', label: 'Mystic', emoji: '🔮', color: 'from-violet-600 to-indigo-800' },
  { id: 'peaceful', label: 'Peaceful', emoji: '🕊️', color: 'from-teal-400 to-emerald-500' },
  { id: 'anxious', label: 'Anxious', emoji: '😰', color: 'from-amber-600 to-orange-700' },
  { id: 'bizarre', label: 'Bizarre', emoji: '🤪', color: 'from-yellow-400 to-orange-500' },
  { id: 'melancholy', label: 'Melancholy', emoji: '🌧️', color: 'from-blue-600 to-slate-700' }
];

export const SYMBOLS: SymbolMeaning[] = [
  { symbol: 'Flying', emoji: '🦅', meaning: 'Represents liberation, desire for freedom, rising above local challenges, or feeling a sense of control and empowerment.' },
  { symbol: 'Falling', emoji: '📉', meaning: 'Insecurity, fear of losing control, self-doubt, or the sensation of letting go in your waking life.' },
  { symbol: 'Water/Ocean', emoji: '🌊', meaning: 'Deep subconscious emotions. Calm waters indicate emotional peace, while stormy oceans represent inner turmoil.' },
  { symbol: 'Forest', emoji: '🌲', meaning: 'The unexplored subconscious mind, finding your path, mystery, or retreat from external daily noise.' },
  { symbol: 'Chased', emoji: '🏃', meaning: 'Avoiding a situation, responsibility, or unrecognized core emotion in waking life that needs confrontation.' },
  { symbol: 'Weird Creature', emoji: '👾', meaning: 'Represents unrecognized facets of your subconscious personality, wild imagination, or unfamiliar desires.' },
  { symbol: 'Mirrors/Reflections', emoji: '🪞', meaning: 'Self-reflection, identity exploration, or a search for authenticity. Distorted mirrors signify self-identity confusion.' },
  { symbol: 'Clock/Time', emoji: '⏰', meaning: 'Anxiety about deadlines, time passing, a feeling of missed opportunities, or impending life transitions.' },
  { symbol: 'Outer Space', emoji: '🚀', meaning: 'Infinite potential, escape from terrestrial limits, alienation, or an exploratory state of mind.' },
  { symbol: 'Lost', emoji: '🗺️', meaning: 'Feeling directionless, seeking purpose, or processing a transition period in career, relationship, or self-work.' }
];

export const REACTION_TYPES = [
  { id: 'wow', label: 'Wow', emoji: '😮' },
  { id: 'mystical', label: 'Mystical', emoji: '🔮' },
  { id: 'lucid', label: 'Lucid', emoji: '🌀' },
  { id: 'spooky', label: 'Spooky', emoji: '😰' }
];
