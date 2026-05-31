import { Dream } from "./types";

export const INITIAL_DREAMS: Dream[] = [
  {
    id: "sim-1",
    userId: "user-alpha",
    authorName: "AetherWanderer",
    authorAvatar: "⚡",
    title: "Flying High & The Nimble Chimera",
    text: "I saw myself flying high up in the sky, soaring past wispy, indigo clouds. The wind felt warm, like liquid velvet. I looked down and saw a colossal, ancient neon temple. In its courtyard, there was a weird creature with glowing violet fur and wings made of old clock gears, jumping around and swinging from column to column with endless energy. Every time it leaped, it left a trail of shimmering space-dust.",
    moodTags: ["lucid", "bizarre", "dreamy"],
    symbolTags: ["Flying", "Weird Creature", "Clock/Time"],
    isImagination: false,
    sleepQuality: 8,
    vividness: 9,
    createdAt: "2026-05-31T01:10:00Z",
    likes: 24,
    likedByMe: false,
    reactions: { wow: 12, mystical: 8, lucid: 5, spooky: 1 },
    comments: [
      {
        id: "c-1-1",
        authorName: "SubconsciousDreamer",
        authorAvatar: "🌙",
        text: "Flying with such freedom while observing a kinetic creature is a classic lucid sign! Did you try to talk to it?",
        createdAt: "2026-05-31T01:45:00Z"
      },
      {
        id: "c-1-2",
        authorName: "LunaOracle",
        authorAvatar: "🔮",
        text: "The clock work wings of the creature suggest that your subconscious feels like time is something you can dance and swing around rather than be controlled by.",
        createdAt: "2026-05-31T02:15:00Z"
      }
    ],
    aiAnalysis: {
      psychological: "Your flight represents a powerful emergence of ego empowerment, signaling high self-esteem or a desire to transcend immediate real-world limits. The weird creature with clock gears symbolizes your active, kinetic creative energy trying to break free from the regimented schedules (clocks) that normally govern your waking days.",
      mystical: "This is a classical high-astral visitation dream. Soaring above the clouds indicates an aerial spiritual perspective, while the gear-winged chimera acts as a whimsical psychopomp - a soul guide inviting you to find ancient playfulness in modern structures.",
      sentiment: { positive: 70, negative: 10, neutral: 20 },
      keyThemes: ["Aviation of the Soul", "Playful Shadow", "Mechanical Time"],
      lucidityPotential: "High"
    }
  },
  {
    id: "sim-2",
    userId: "user-beta",
    authorName: "SinkingSublime",
    authorAvatar: "🌊",
    title: "The Obsidian Mirror and Silent Waves",
    text: "I was standing alone on an endless beach of black obsidian sand. The sky had no stars, just a massive crescent moon that looked like it was made of glowing silver foil. I walked into the water and it wasn't wet, it felt like cold silk. Looking down, my reflection didn't move when I moved. Instead, it was waving back at me, smiling quietly, pointing to a clock hands spinning backwards on its wrist.",
    moodTags: ["mystic", "peaceful", "melancholy"],
    symbolTags: ["Water/Ocean", "Mirrors/Reflections", "Clock/Time"],
    isImagination: false,
    sleepQuality: 7,
    vividness: 8,
    createdAt: "2026-05-31T02:30:00Z",
    likes: 18,
    likedByMe: false,
    reactions: { wow: 4, mystical: 14, lucid: 2, spooky: 5 },
    comments: [
      {
        id: "c-2-1",
        authorName: "AetherWanderer",
        authorAvatar: "⚡",
        text: "A non-matching reflection is incredibly eerie but beautiful. The backwards clock is such a strong symbol of reversing age or wanting a fresh start.",
        createdAt: "2026-05-31T03:00:00Z"
      }
    ],
    aiAnalysis: {
      psychological: "Walking into obsidian-dark water represents a gentle, voluntary descent into the deep emotional self. The mirror reflection moving independently indicates a dialogue between your conscious persona and your hidden subconscious shadow, signaling a deep thirst for inner authenticity.",
      mystical: "The black sands and parallel mirror-twin symbolize the mystical gateway of self-dissolution. Your reflection waving with a running-backward clock hints at ancestral timelines opening up, suggesting a healing or releasing of past burdens.",
      sentiment: { positive: 50, negative: 15, neutral: 35 },
      keyThemes: ["Mirror Oracle", "Stille Ozean", "Subconscious Synchronicities"],
      lucidityPotential: "Medium"
    }
  },
  {
    id: "sim-3",
    userId: "user-gamma",
    authorName: "CosmicNomad",
    authorAvatar: "🪐",
    title: "Voyage to the Shimmering Nebulae",
    text: "An imaginative daydream I keep returning to: traveling through space in a glass spherical capsule, surrounded by rings of emerald dust and glowing indigo star storms. I am looking for a lost solar system that only appears when you whistle a specific, half-remembered lullaby. Every star feels like a friend you forgot you knew.",
    moodTags: ["dreamy", "peaceful"],
    symbolTags: ["Outer Space", "Lost"],
    isImagination: true,
    sleepQuality: 10,
    vividness: 7,
    createdAt: "2026-05-30T22:15:00Z",
    likes: 31,
    likedByMe: false,
    reactions: { wow: 15, mystical: 12, lucid: 2, spooky: 0 },
    comments: [
      {
        id: "c-3-1",
        authorName: "NebulaSeer",
        authorAvatar: "🌌",
        text: "This feels like pure galactic nostalgia! Whistling to summon stars is such a lyrical concept.",
        createdAt: "2026-05-31T01:30:00Z"
      }
    ],
    aiAnalysis: {
      psychological: "Traveling alone inside a glass protective globe shows a desire for quiet introspection and emotional safety while exploring massive outer aspirations. Whistling a childhood melody signals a gentle nostalgia and a search for innocent creative curiosity in your adult waking life.",
      mystical: "The cosmic star-mapping encapsulates the Seeker archetype in search of forgotten spiritual homes. It signifies alignment with cosmic frequencies, indicating your subconscious operates at an expansive, highly intuitive scale.",
      sentiment: { positive: 85, negative: 5, neutral: 10 },
      keyThemes: ["Galactic Nostalgia", "Whistling the Void", "Introspective Orbs"],
      lucidityPotential: "Medium"
    }
  },
  {
    id: "sim-4",
    userId: "user-delta",
    authorName: "ShadowRunner",
    authorAvatar: "🐈‍⬛",
    title: "Chased through the Emerald Spines",
    text: "I was running as fast as I could inside a maze of towering pine trees with razor-sharp glowing jade needles. Something massive was chasing me—I couldn't look back but I could hear its breath sounding like dry leaves rustling under footsteps. Every path I took seemed to bring me back directly to the same wooden dial that read 11:59.",
    moodTags: ["nightmare", "anxious", "melancholy"],
    symbolTags: ["Forest", "Chased", "Clock/Time"],
    isImagination: false,
    sleepQuality: 4,
    vividness: 10,
    createdAt: "2026-05-30T19:40:00Z",
    likes: 12,
    likedByMe: false,
    reactions: { wow: 1, mystical: 3, lucid: 0, spooky: 16 },
    comments: [
      {
        id: "c-4-1",
        authorName: "SubconsciousDreamer",
        authorAvatar: "🌙",
        text: "11:59 is the minute before midnight—the final tick of a cycle. This suggests something urgent in your waking life is seeking resolution!",
        createdAt: "2026-05-30T21:00:00Z"
      }
    ],
    aiAnalysis: {
      psychological: "Being pursued in a jagged labyrinth highlights feelings of avoidance and intense real-world pressure. The clock stuck at 11:59 suggests a pressing sense of deadline urgency, signaling that procrastination or an impending life transition is weighing heavy on your waking mind.",
      mystical: "The forest maze represents the underworld labyrinth of the psyche. Being chased by the invisible beast is actually a blessing: it is your primal energy urging your conscious self to make the leaps of faith required to begin the next spiritual hour.",
      sentiment: { positive: 15, negative: 70, neutral: 15 },
      keyThemes: ["Midnight Labyrinth", "Primal Chases", "Cycles of Eleven"],
      lucidityPotential: "Low"
    }
  }
];
