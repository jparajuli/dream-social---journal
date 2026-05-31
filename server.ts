import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for simulated dream analysis when Gemini key is missing or calls fail.
function generateSimulatedAnalysis(title: string, text: string, moodTags: string[], symbolTags: string[], isImagination: boolean) {
  const lowercaseText = text.toLowerCase();
  
  // Calculate a mock emotional sentiment based on mood tags & text keywords
  let positive = 40;
  let negative = 30;
  let neutral = 30;

  if (moodTags.includes("peaceful") || moodTags.includes("dreamy")) {
    positive += 30;
    negative -= 15;
  }
  if (moodTags.includes("nightmare") || moodTags.includes("anxious")) {
    negative += 40;
    positive -= 20;
  }
  if (moodTags.includes("lucid")) {
    positive += 15;
    neutral += 15;
  }
  if (lowercaseText.includes("fly") || lowercaseText.includes("sky") || lowercaseText.includes("soar")) {
    positive += 10;
  }
  if (lowercaseText.includes("monster") || lowercaseText.includes("chase") || lowercaseText.includes("fear") || lowercaseText.includes("dark")) {
    negative += 15;
  }

  // Constrain to 0-100 & normalize
  positive = Math.max(0, Math.min(100, positive));
  negative = Math.max(0, Math.min(100, negative));
  neutral = Math.max(0, Math.min(100, 100 - positive - negative));
  const total = positive + negative + neutral;
  positive = Math.round((positive / total) * 100);
  negative = Math.round((negative / total) * 100);
  neutral = 100 - positive - negative;

  // Formulate psychological and mystical breakdowns based on symbols
  const psychologicalThemes: string[] = [];
  const mysticalThemes: string[] = [];

  if (symbolTags.length === 0) {
    psychologicalThemes.push("processing general subconscious streams");
    mysticalThemes.push("an unchartered nocturnal voyage");
  }

  symbolTags.forEach(sym => {
    switch(sym) {
      case 'Flying':
        psychologicalThemes.push("a strong desire for personal transcendence, breaking boundaries, or escaping real-world constraints");
        mysticalThemes.push("your spirit rising to a high astral boundary or receiving an invitation to explore higher perspectives");
        break;
      case 'Falling':
        psychologicalThemes.push("the fear of losing control, experiencing vulnerability, or deep-seated anxiety about a perceived failure");
        mysticalThemes.push("descending into the deep underworld of the primal ego to reset your emotional foundations");
        break;
      case 'Water/Ocean':
        psychologicalThemes.push("navigating deep emotional tides, unresolved feelings, or immersing in the raw currents of the subconscious");
        mysticalThemes.push("swimming in the celestial sea of collective wisdom, indicating deep intuition and raw psychic currents");
        break;
      case 'Forest':
        psychologicalThemes.push("exploring the shadow self, seeking direction in an unknown scenario, or reconnecting with fundamental truths");
        mysticalThemes.push("walking through the sacred Grove of the wild. It carries a magical invitation to find your inner path");
        break;
      case 'Chased':
        psychologicalThemes.push("actively running away from an uncomfortable truth, difficult conversation, or unrecognized emotional pain");
        mysticalThemes.push("being pursued by a divine catalyst of transformation. What you run from is forcing you to gain strength");
        break;
      case 'Weird Creature':
        psychologicalThemes.push("encountering an unfamiliar or repressed aspect of your own personality, expressing your eccentric creativity");
        mysticalThemes.push("confronting a mythological chimera or animal guide carrying ancient subconscious warnings or gifts");
        break;
      case 'Mirrors/Reflections':
        psychologicalThemes.push("a strong phase of self-evaluation, questioning who you are, or inspecting the contrast between mask and truth");
        mysticalThemes.push("staring through the threshold of parallel realities, urging you to harmonize your internal and external identities");
        break;
      case 'Clock/Time':
        psychologicalThemes.push("deadline anxiety, acute awareness of aging, or feeling like your waking life is moving too quickly or slowly");
        mysticalThemes.push("the Cosmic Weaver instructing you that some cycles are completing and a new cosmic sequence is beginning");
        break;
      case 'Outer Space':
        psychologicalThemes.push("limitless curiosity, seeking massive scope in your life, or experiencing cosmic solitude or alienation");
        mysticalThemes.push("navigating the super-conscious starry fields, signifying that your soul is seeking deep cosmic integration");
        break;
      case 'Lost':
        psychologicalThemes.push("cognitive confusion about your current career or relationship trajectory, or processing a transition space");
        mysticalThemes.push("the sacred pause of the wanderer: as the proverb tells, to truly find your divine purpose, you must first be lost");
        break;
    }
  });

  const psychologyStr = `This ${isImagination ? "imaginative stream" : "night dream"} indicates ${psychologicalThemes.join(", and ") || "general subconscious activity"}. Your psyche is likely trying to integrate this experience with recent waking events. The sleep quality indicates how deeply these subconscious structures are settling into long-term memory.`;
  const mysticalStr = `Archetypally, this sequence represents ${mysticalThemes.join(" combined with ") || "a deep voyage into the unknown"}. It is reminiscent of the hero's journey into the unconscious to retrieve golden fragments of hidden wisdom.`;

  return {
    psychological: psychologyStr,
    mystical: mysticalStr,
    sentiment: { positive, negative, neutral },
    keyThemes: symbolTags.length > 0 ? symbolTags : ["Subconscious Currents", "Mysterious Realms"],
    lucidityPotential: moodTags.includes("lucid") ? "High" : (text.length > 150 ? "Medium" : "Low"),
    isSimulation: true
  };
}

// API endpoint to analyze dream via Gemini or elegant simulation backup
app.post("/api/dreams/analyze", async (req, res) => {
  const { title, text, moodTags, symbolTags, isImagination } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: "Dream narrative content is required for analysis." });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    // Graceful fallback when API key is not available
    const simulatedResponse = generateSimulatedAnalysis(title || "", text, moodTags || [], symbolTags || [], !!isImagination);
    return res.json(simulatedResponse);
  }

  try {
    // Lazy initialization of the GoogleGenAI SDK to prevent app crashing at server-boot if key is missing or problematic
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const userInstructions = `
      You are an expert dynamic dream interpreter, psychoanalyst, and mystic guide.
      Analyze the following dream text.
      Determine other tags or symbols if relevant, and supply a highly engaging Jungian and mystical analysis.
      
      Dream Title: ${title || "Untitled dream"}
      Dream Narrative: "${text}"
      User Selected Mood Categories: ${moodTags ? moodTags.join(", ") : "None"}
      User Selected Focus Symbols: ${symbolTags ? symbolTags.join(", ") : "None"}
      Is this Sleeping Dream or Daydream/Imagination: ${isImagination ? "Imagination/Daydream" : "Sleeping Dream"}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userInstructions,
      config: {
        systemInstruction: "You represent the Subconscious Oracle. Provide deep, psychological, Jungian, and symbolic mystical analysis formatted strictly as valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            psychological: { 
              type: Type.STRING, 
              description: "A profound psychological analysis (2 to 4 sentences) describing the dream's symbols and narrative in terms of subconscious processing, desires, fears, or ego work." 
            },
            mystical: { 
              type: Type.STRING, 
              description: "An evocative mystical/esoteric/traditional interpretation (2 to 4 sentences) focusing on archetypes, spiritual meaning, and traditional symbolism of this visionary landscape." 
            },
            sentiment: {
              type: Type.OBJECT,
              properties: {
                positive: { type: Type.INTEGER, description: "Percentage of positive, calm, or empowering energy (0 to 100)." },
                negative: { type: Type.INTEGER, description: "Percentage of fearful, insecure, anxious, or tense energy (0 to 100)." },
                neutral: { type: Type.INTEGER, description: "Percentage of quiet, observant, or balanced energy (0 to 100)." }
              },
              required: ["positive", "negative", "neutral"]
            },
            keyThemes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 4 poetic core themes or keywords summarizing this subconscious work."
            },
            lucidityPotential: {
              type: Type.STRING,
              description: "The dream's potential for self-awareness or control. Must be one of: 'High', 'Medium', or 'Low'."
            }
          },
          required: ["psychological", "mystical", "sentiment", "keyThemes", "lucidityPotential"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No textual response from Gemini API");
    }

    const cleanedText = responseText.trim();
    const result = JSON.parse(cleanedText);
    return res.json({ ...result, isSimulation: false });

  } catch (error: any) {
    console.error("Gemini Dream Analysis API Error:", error);
    // Graceful error fallback to simulate response instead of crashing the front-end network
    const simulatedResponse = generateSimulatedAnalysis(title || "", text, moodTags || [], symbolTags || [], !!isImagination);
    return res.json({
      ...simulatedResponse,
      errorInfo: error.message || String(error),
      hasError: true
    });
  }
});

async function startServer() {
  // Vite dev server middleware integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening at http://localhost:${PORT}`);
  });
}

startServer();
