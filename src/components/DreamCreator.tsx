import { useState, FormEvent } from "react";
import { Dream, MOODS, SYMBOLS } from "../types";
import { Sparkles, Save, Eye, EyeOff, Moon, Cloud, Heart, Info, X, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DreamCreatorProps {
  onSave: (newDream: Dream) => void;
  onClose?: () => void;
}

export default function DreamCreator({ onSave, onClose }: DreamCreatorProps) {
  // Core narrative states
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [isImagination, setIsImagination] = useState(false);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [sleepQuality, setSleepQuality] = useState(6);
  const [vividness, setVividness] = useState(6);
  const [isPublic, setIsPublic] = useState(true);

  // Analysis and UI state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedData, setAnalyzedData] = useState<any | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  // Pre-configured loading steps to engage the user in a mystical, relaxing way
  const loadingMessages = [
    "Establishing link with the subconscious mainframe...",
    "Tracing Jungian shadow dynamics and dream symbols...",
    "Consulting the mystical archetypes and historic folklore...",
    "Balancing emotional sentiments and lucidity potentials...",
    "Whispering back the subconscious secrets..."
  ];

  const handleMoodSelect = (moodId: string) => {
    if (selectedMoods.includes(moodId)) {
      setSelectedMoods(selectedMoods.filter(id => id !== moodId));
    } else {
      setSelectedMoods([...selectedMoods, moodId]);
    }
  };

  const handleSymbolSelect = (symName: string) => {
    if (selectedSymbols.includes(symName)) {
      setSelectedSymbols(selectedSymbols.filter(n => n !== symName));
    } else {
      setSelectedSymbols([...selectedSymbols, symName]);
    }
  };

  // Trigger server-side Gemini API analysis
  const handleRequestAnalysis = async () => {
    if (!text.trim()) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    setLoadingStep(0);

    // Increment loading step at dynamic intervals to create a stunning, reassuring UX
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      const response = await fetch("/api/dreams/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          text,
          moodTags: selectedMoods,
          symbolTags: selectedSymbols,
          isImagination
        })
      });

      if (!response.ok) {
        throw new Error("Unable to interpret dream. The Subconscious Gateway returned an error.");
      }

      const report = await response.json();
      setAnalyzedData(report);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "Something went wrong during dynamic analysis.");
    } finally {
      clearInterval(interval);
      setIsAnalyzing(false);
    }
  };

  const handleFinalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const mockDreamId = `dream-${Date.now()}`;
    const authorAvatarList = ["🌙", "⚡", "🔮", "🌌", "🌲", "🦅", "🌊", "✨"];
    const randomAvatar = authorAvatarList[Math.floor(Math.random() * authorAvatarList.length)];

    const finalDream: Dream = {
      id: mockDreamId,
      userId: "current-user-main",
      authorName: "My Subconscious",
      authorAvatar: randomAvatar,
      title: title.trim() || "An Unnamed Expedition",
      text: text.trim(),
      moodTags: selectedMoods,
      symbolTags: selectedSymbols,
      isImagination,
      sleepQuality: isImagination ? undefined : sleepQuality,
      vividness: vividness,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedByMe: false,
      reactions: { wow: 0, mystical: 0, lucid: 0, spooky: 0 },
      comments: [],
      aiAnalysis: analyzedData || undefined
    };

    onSave(finalDream);

    // Reset Form
    setTitle("");
    setText("");
    setSelectedMoods([]);
    setSelectedSymbols([]);
    setSleepQuality(6);
    setVividness(6);
    setAnalyzedData(null);
  };

  return (
    <div className="bg-slate-900/60 border border-violet-500/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl relative" id="dream-creator-form">
      {onClose && (
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-sm">
          <Sparkles className="w-5 h-5 text-violet-400 filter drop-shadow-[0_0_5px_rgba(167,139,250,0.5)]" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-100 tracking-tight">Record Subconscious Currents</h3>
          <p className="text-xs text-slate-400">Map your sleeping dreams or daytime imaginative voyages</p>
        </div>
      </div>

      <form onSubmit={handleFinalSubmit} className="space-y-6">
        
        {/* Toggle between sleep dream vs daydream */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-950/40 rounded-xl border border-slate-800/80">
          <button
            type="button"
            onClick={() => { setIsImagination(false); }}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all ${!isImagination ? 'bg-violet-600 text-slate-100 filter drop-shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
          >
            <Moon className="w-4 h-4" /> Sleeping Dream
          </button>
          <button
            type="button"
            onClick={() => { setIsImagination(true); }}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all ${isImagination ? 'bg-indigo-600 text-slate-100 filter drop-shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
          >
            <Cloud className="w-4 h-4" /> Imagination / Daydream
          </button>
        </div>

        {/* Title Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Expedition Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Flying over glowing purple cliffs..."
            className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Narrative Body */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Narrative Transcript</label>
          <textarea
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder="Write down everything you remember. The lighting, emotions, key actions, talking entities, color details, and environment. Mention flying mechanisms, shapes, colors..."
            className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all placeholder:text-slate-600 resize-none leading-relaxed"
          ></textarea>
        </div>

        {/* Sliders for Slept Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {!isImagination && (
            <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">Sleep Quality</span>
                <span className="text-xs font-bold text-teal-400 bg-teal-950/30 border border-teal-500/10 px-2 py-0.2 rounded-md">{sleepQuality}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={sleepQuality}
                onChange={(e) => setSleepQuality(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500 mt-1">Estimates resting score before remembering memory.</p>
            </div>
          )}

          <div className="bg-slate-950/20 border border-slate-850 p-4 rounded-xl col-span-1 sm:col-span-1">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-semibold text-slate-300">Dream Vividness</span>
              <span className="text-xs font-bold text-pink-400 bg-pink-950/30 border border-pink-500/10 px-2 py-0.2 rounded-md">{vividness}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={vividness}
              onChange={(e) => setVividness(Number(e.target.value))}
              className="w-full accent-pink-400 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500 mt-1">Sensory richness, brightness, or recall fidelity.</p>
          </div>
        </div>

        {/* Mood Tags Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Select Subconscious Moods</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MOODS.map((m) => {
              const isSelected = selectedMoods.includes(m.id);
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => handleMoodSelect(m.id)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all ${
                    isSelected
                      ? `bg-gradient-to-r ${m.color} border-transparent text-slate-100 shadow-[0_4px_10px_rgba(0,0,0,0.3)] scale-[1.03]`
                      : 'bg-slate-950/30 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 text-slate-400'
                  }`}
                >
                  <span className="text-base">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Symbols Tags Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Incorporate Focus Symbols</label>
          <div className="flex flex-wrap gap-2">
            {SYMBOLS.map((s) => {
              const isSelected = selectedSymbols.includes(s.symbol);
              return (
                <button
                  type="button"
                  key={s.symbol}
                  onClick={() => handleSymbolSelect(s.symbol)}
                  className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg border text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-violet-950/50 border-violet-500/50 text-violet-300 scale-[1.02]'
                      : 'bg-slate-950/20 border-slate-850 text-slate-400 hover:text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{s.emoji}</span>
                  <span>{s.symbol}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action strip to request AI interpretation */}
        <div className="bg-slate-950/30 border border-slate-850 p-4 rounded-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2 max-w-md">
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">The Subconscious Oracle</p>
                <p className="text-[10px] text-slate-400">Unlock a psychological and mythical breakdown powered by Gemini before committing this dream. It maps themes, emotional percentages, and lucidity variables instantly.</p>
              </div>
            </div>

            <button
              type="button"
              disabled={isAnalyzing || !text.trim()}
              onClick={handleRequestAnalysis}
              className={`w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                analyzedData 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20' 
                  : (text.trim()
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 border-violet-500/20 text-slate-100 hover:from-violet-500 hover:to-indigo-500 hover:shadow-[0_0_12px_rgba(139,92,246,0.3)] cursor-pointer'
                      : 'bg-slate-800 border-transparent text-slate-500 cursor-not-allowed')
              }`}
            >
              <Sparkles className="w-4 h-4" />
              {analyzedData ? "Interpretation Loaded" : "Interpret with AI"}
            </button>
          </div>

          {/* Loading Animation Overlay */}
          {isAnalyzing && (
            <div className="mt-4 p-4 rounded-lg bg-violet-950/10 border border-violet-500/20 animate-pulse flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin shrink-0"></div>
              <div>
                <p className="text-xs font-semibold text-violet-300">Consulting Oracle...</p>
                <p className="text-[10px] text-slate-400">{loadingMessages[loadingStep]}</p>
              </div>
            </div>
          )}

          {analysisError && (
            <div className="mt-4 p-3 bg-red-950/20 border border-red-500/20 text-red-400 text-xs rounded-xl">
              {analysisError}
            </div>
          )}

          {/* Analysis Result Presentation */}
          <AnimatePresence>
            {analyzedData && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 space-y-4 border-t border-slate-800 pt-4"
                id="ai-analysis-report"
              >
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-indigo-400">Oracle Interpretation Report</h4>
                  {analyzedData.isSimulation && (
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700 font-medium">
                      Interpretation Simulated
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950/30 border border-slate-850/80 rounded-xl p-4">
                    <span className="text-[10px] uppercase font-bold text-pink-400 tracking-wider block mb-1">Subconscious Psychoanalysis</span>
                    <p className="text-xs text-slate-300 leading-relaxed">{analyzedData.psychological}</p>
                  </div>

                  <div className="bg-slate-950/30 border border-slate-850/80 rounded-xl p-4">
                    <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider block mb-1">Traditional Celestial Archetype</span>
                    <p className="text-xs text-slate-300 leading-relaxed">{analyzedData.mystical}</p>
                  </div>
                </div>

                {/* Energy split & key themes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/10 p-4 rounded-xl border border-slate-850/40">
                  
                  {/* Energy Meter */}
                  <div className="col-span-1 sm:col-span-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">Subconscious Energy Meter</span>
                    <div className="h-6 w-full rounded-lg overflow-hidden flex text-[10px] font-bold text-slate-950 leading-6 text-center select-none" id="energy-meter">
                      <div 
                        style={{ width: `${analyzedData.sentiment.positive || 100}%` }} 
                        className="bg-teal-400 hover:bg-teal-300 transition-all cursor-help"
                        title={`Positive: ${analyzedData.sentiment.positive}%`}
                      >
                        {analyzedData.sentiment.positive > 15 && `Peace ${analyzedData.sentiment.positive}%`}
                      </div>
                      <div 
                        style={{ width: `${analyzedData.sentiment.neutral || 0}%` }} 
                        className="bg-slate-400 hover:bg-slate-300 transition-all cursor-help"
                        title={`Neutral: ${analyzedData.sentiment.neutral}%`}
                      >
                        {analyzedData.sentiment.neutral > 15 && `Calm ${analyzedData.sentiment.neutral}%`}
                      </div>
                      <div 
                        style={{ width: `${analyzedData.sentiment.negative || 0}%` }} 
                        className="bg-rose-500 hover:bg-rose-400 transition-all cursor-help"
                        title={`Anxious or tense: ${analyzedData.sentiment.negative}%`}
                      >
                        {analyzedData.sentiment.negative > 15 && `Tense ${analyzedData.sentiment.negative}%`}
                      </div>
                    </div>
                  </div>

                  {/* Lucidity Index */}
                  <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80 flex flex-col justify-center items-center">
                    <span className="text-[9px] uppercase font-semibold text-slate-500 tracking-wider">Lucidity Index</span>
                    <span className="text-sm font-extrabold text-indigo-400 tracking-wide mt-1 animate-pulse">
                      🌀 {analyzedData.lucidityPotential || "Medium"}
                    </span>
                  </div>
                </div>

                {/* Theme recommendations */}
                {analyzedData.keyThemes && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-semibold text-slate-400">Oracle Themes:</span>
                    {analyzedData.keyThemes.map((theme: string, idx: number) => (
                      <span key={idx} className="text-[10px] font-bold bg-violet-950/40 border border-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full">
                        ✨ {theme}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer controls: Privacy and Commit button */}
        <div className="border-t border-slate-800 pt-5 flex flex-col sm:flex-row gap-4 items-center justify-between">
          
          {/* Privacy Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all ${
                isPublic 
                  ? 'bg-violet-600/10 border-violet-500/30 text-violet-300 shadow-sm' 
                  : 'bg-slate-950/20 border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              <Eye className="w-4 h-4" /> Share Community Feed
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all ${
                !isPublic 
                  ? 'bg-slate-800 border-slate-700 text-slate-300' 
                  : 'bg-slate-950/20 border-transparent text-slate-500 hover:text-slate-350'
              }`}
            >
              <EyeOff className="w-4 h-4" /> Keep Private Journal
            </button>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={!text.trim()}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              text.trim()
                ? 'bg-slate-100 hover:bg-white text-slate-950 hover:shadow-[0_4px_15px_rgba(255,255,255,0.15)] scale-[1.01] hover:scale-[1.02] cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850'
            }`}
          >
            <Save className="w-4 h-4" /> Commit to Subconscious Store
          </button>
        </div>

      </form>
    </div>
  );
}
