import { useState, useEffect, FormEvent } from "react";
import { INITIAL_DREAMS } from "./initialDreams";
import { Dream, MOODS, SYMBOLS, REACTION_TYPES } from "./types";
import DreamCreator from "./components/DreamCreator";
import SubconsciousInsights from "./components/SubconsciousInsights";
import { 
  Sparkles, Moon, Cloud, Heart, MessageSquare, Compass, 
  Search, Plus, Layers, User, TrendingUp, Info, HelpCircle, 
  Smile, Share2, Eye, Volume2, VolumeX, EyeOff, Zap, RefreshCw, X, Radio, ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // --- Persistent Dream State ---
  const [dreams, setDreams] = useState<Dream[]>(() => {
    const saved = localStorage.getItem("dream_social_feed");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse dreams", e);
      }
    }
    return INITIAL_DREAMS;
  });

  useEffect(() => {
    localStorage.setItem("dream_social_feed", JSON.stringify(dreams));
  }, [dreams]);

  // --- UI States ---
  const [currentTab, setCurrentTab] = useState<"discovery" | "diary" | "analysis" | "ritual">("discovery");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [selectedDreamForDetail, setSelectedDreamForDetail] = useState<Dream | null>(null);
  
  // Custom interactive mock states to bring the dashboard Alive
  const [onlineCount, setOnlineCount] = useState(14203);
  const [isMuted, setIsMuted] = useState(true);
  const [newCommentTexts, setNewCommentTexts] = useState<{ [dreamId: string]: string }>({});
  const [activeRitualPhase, setActiveRitualPhase] = useState<"breathe-in" | "hold" | "breathe-out" | "idle">("idle");
  const [ritualTimer, setRitualTimer] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  // Fluctuating online counter for a realistic server element
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineCount(prev => prev + Math.floor(Math.random() * 9) - 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync Ritual timer sequence
  useEffect(() => {
    if (activeRitualPhase === "idle") return;
    
    const interval = setInterval(() => {
      setRitualTimer(prev => {
        if (prev <= 1) {
          // Switch phase
          if (activeRitualPhase === "breathe-in") {
            setActiveRitualPhase("hold");
            return 4; // hold for 4s
          } else if (activeRitualPhase === "hold") {
            setActiveRitualPhase("breathe-out");
            return 5; // exhale for 5s
          } else {
            setActiveRitualPhase("breathe-in");
            return 4; // inhale for 4s
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeRitualPhase]);

  const startRitual = () => {
    setActiveRitualPhase("breathe-in");
    setRitualTimer(4);
    // Play subtle audio synthetic note if supported and unmuted
    if (!isMuted) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.value = 180; // warm soothing hum
        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 4);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 4);
      } catch (err) {
        console.log("Audio not supported yet or gesture required");
      }
    }
  };

  const stopRitual = () => {
    setActiveRitualPhase("idle");
    setRitualTimer(0);
  };

  // --- Interaction Handlers ---
  const handleLike = (dreamId: string) => {
    setDreams(prev => prev.map(d => {
      if (d.id === dreamId) {
        return {
          ...d,
          likes: d.likedByMe ? d.likes - 1 : d.likes + 1,
          likedByMe: !d.likedByMe
        };
      }
      return d;
    }));
  };

  const handleReaction = (dreamId: string, reactionId: string) => {
    setDreams(prev => prev.map(d => {
      if (d.id === dreamId) {
        const oldMyReaction = d.myReaction;
        const nextReactions = { ...d.reactions };

        // decrement old reaction if exists
        if (oldMyReaction && nextReactions[oldMyReaction] > 0) {
          nextReactions[oldMyReaction]--;
        }

        // if user clicked another reaction, increment it. If they clicked the same reaction, they removed it
        let nextMyReaction: string | undefined = reactionId;
        if (oldMyReaction === reactionId) {
          nextMyReaction = undefined;
        } else {
          nextReactions[reactionId] = (nextReactions[reactionId] || 0) + 1;
        }

        return {
          ...d,
          reactions: nextReactions,
          myReaction: nextMyReaction
        };
      }
      return d;
    }));
  };

  const handleAddComment = (dreamId: string, e: FormEvent) => {
    e.preventDefault();
    const txt = newCommentTexts[dreamId];
    if (!txt || !txt.trim()) return;

    setDreams(prev => prev.map(d => {
      if (d.id === dreamId) {
        return {
          ...d,
          comments: [
            ...d.comments,
            {
              id: `comment-${Date.now()}`,
              authorName: "Seeker (You)",
              authorAvatar: "✨",
              text: txt.trim(),
              createdAt: new Date().toISOString()
            }
          ]
        };
      }
      return d;
    }));

    setNewCommentTexts(prev => ({ ...prev, [dreamId]: "" }));
  };

  const handleSaveDream = (newDream: Dream) => {
    setDreams(prev => [newDream, ...prev]);
    setIsCreatorOpen(false);
    // Show premium visual confirmation
    setShowCelebration(true);
    setTimeout(() => {
      setShowCelebration(false);
    }, 4500);
  };

  // --- Feed Filter Logic ---
  const filteredDreams = dreams.filter(d => {
    // Only show direct user matches or public simulated dreams
    const matchesSearch = 
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.moodTags.some(m => m.toLowerCase().includes(searchQuery.toLowerCase())) ||
      d.symbolTags.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    if (currentTab === "diary") {
      return matchesSearch && d.userId === "current-user-main";
    }

    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200" id="rem-hub-app">
      
      {/* Celebration Notification */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 p-[1px] rounded-2xl shadow-2xl shadow-indigo-500/20 w-11/12 max-w-md"
          >
            <div className="bg-slate-900 rounded-2xl p-4 flex items-center gap-4">
              <span className="text-3xl">🌀</span>
              <div className="flex-1">
                <h5 className="font-bold text-slate-100 text-sm">Subconscious Logged</h5>
                <p className="text-[11px] text-slate-400">Your dream sequence has successfully materialized inside the collective vault. Run analysis anytime.</p>
              </div>
              <button 
                onClick={() => setShowCelebration(false)} 
                className="text-slate-500 hover:text-slate-300 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner/Header */}
      <header className="h-16 flex items-center justify-between px-4 sm:px-8 bg-slate-900/50 border-b border-white/5 backdrop-blur-xl shrink-0 sticky top-0 z-30" id="rem-hub-navigation">
        
        {/* Logo Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)] cursor-pointer hover:rotate-12 transition-transform">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
          </div>
          <span className="text-lg font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            REM HUB
          </span>
        </div>

        {/* Global Search Bar (Interacts immediately with list feeds) */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symbols, moods, or weavers..." 
              className="w-full bg-white/5 hover:bg-white/[0.08] focus:bg-slate-950 border border-white/10 focus:border-indigo-500/50 rounded-full py-2 pl-10 pr-4 text-xs transition-all outline-none text-slate-100 placeholder:text-slate-500 font-medium"
            />
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")} 
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Action Header Items */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => setIsCreatorOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-xs px-4 py-2 rounded-full font-bold uppercase tracking-wider transition-all duration-200 shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Log a Dream
          </button>
          
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 via-indigo-500 to-cyan-500 border-2 border-white/20 shadow-md flex items-center justify-center text-xs font-bold cursor-help" title="My Spiritual Signiture">
            ✨
          </div>
        </div>
      </header>

      {/* Main Content Layout Block */}
      <div className="flex flex-1 overflow-hidden" id="main-rem-layout">
        
        {/* Sidebar Left: Navigation & Static Info */}
        <aside className="hidden lg:flex w-64 border-r border-white/5 bg-slate-900/10 p-6 flex-col gap-6 shrink-0" id="sidebar-left">
          
          {/* Main Navigation menu */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3">Navigation</h3>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => { setCurrentTab("discovery"); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    currentTab === "discovery" 
                      ? "bg-white/10 text-slate-100 shadow-sm" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span className="text-base filter drop-shadow">✨</span> Discovery Feed
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setCurrentTab("diary"); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    currentTab === "diary" 
                      ? "bg-white/10 text-slate-100 shadow-sm" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span className="text-base filter drop-shadow">🌙</span> Dream Diary
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setCurrentTab("analysis"); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    currentTab === "analysis" 
                      ? "bg-white/10 text-slate-100 shadow-sm" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span className="text-base filter drop-shadow">🔮</span> Insights & Analytics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { setCurrentTab("ritual"); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    currentTab === "ritual" 
                      ? "bg-white/10 text-slate-100 shadow-sm" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                  }`}
                >
                  <span className="text-base filter drop-shadow">🌀</span> Synchronization Room
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Filters / Tags */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3">Popular Vibrations</h3>
            <div className="flex flex-wrap gap-1.5 px-3">
              {["Flying", "Weird Creature", "Water/Ocean", "Chased", "Clock/Time", "Outer Space"].map(tag => {
                const isFiltered = searchQuery.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(isFiltered ? "" : tag)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all duration-150 ${
                      isFiltered 
                        ? 'bg-indigo-500 text-slate-100 border border-indigo-400 shadow-md' 
                        : 'bg-white/5 text-slate-300 border border-white/5 hover:border-slate-750 hover:bg-white/10'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guidelines info card for users */}
          <div className="mt-auto p-4 rounded-xl bg-slate-950/40 border border-slate-900 flex flex-col gap-2">
            <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" /> Sleep Hygiene Tip
            </h5>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Consuming caffeinated beverages or looking at luminous screens within 90 minutes of heading to bed compresses your REM cycle, minimizing dream recall stability.
            </p>
          </div>
        </aside>

        {/* Center Canvas Feed scrollable */}
        <main className="flex-1 flex flex-col min-h-0 bg-slate-950 relative overflow-y-auto" id="feed-canvas">
          
          {/* Quick mobile navigation headers */}
          <div className="lg:hidden flex border-b border-white/5 bg-slate-900/40 p-2 overflow-x-auto gap-1 sticky top-0 z-20 scrollbar-none" id="mobile-navigation-bar">
            {[
              { id: "discovery", label: "Discovery", emoji: "✨" },
              { id: "diary", label: "My Diary", emoji: "🌙" },
              { id: "analysis", label: "Insights", emoji: "🔮" },
              { id: "ritual", label: "Ritual Room", emoji: "🌀" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id as any)}
                className={`flex-none flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  currentTab === tab.id ? 'bg-indigo-600 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Quick Search entry for small devices */}
          <div className="md:hidden p-4 border-b border-white/5">
            <div className="relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search symbols or moods..." 
                className="w-full bg-white/5 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-xs text-slate-200 outline-none"
              />
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
            </div>
          </div>

          {/* Sub-Header view indicators depending on Tab */}
          <div className="p-6 md:p-8 space-y-6">
            
            {/* Headline Switch */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-light italic tracking-wide text-slate-100 flex items-center gap-2">
                  {currentTab === "discovery" && "Collective Manifestations"}
                  {currentTab === "diary" && "My Subconscious Diary"}
                  {currentTab === "analysis" && "Dream Analytics Core"}
                  {currentTab === "ritual" && "Synchronization Ritual Room"}
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  {currentTab === "discovery" && "Observe the shared sleep waves, recurring motifs and interpretations of the collective mind."}
                  {currentTab === "diary" && "Your private digital codex mapping every dream sequence and personal AI feedback safely."}
                  {currentTab === "analysis" && "A psychological engine dissecting your sleep patterns, emotional ratios and active symbols automatically."}
                  {currentTab === "ritual" && "Enter a dynamic meditation space to sync with nocturnal dream waves around the world."}
                </p>
              </div>

              {currentTab === "discovery" && (
                <div className="flex border border-white/5 rounded-lg overflow-hidden bg-slate-900/60 p-0.5 text-xs">
                  <button 
                    onClick={() => setSearchQuery("")} 
                    className={`px-3 py-1 rounded font-medium ${!searchQuery ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setSearchQuery("Flying")} 
                    className={`px-3 py-1 rounded font-medium ${searchQuery.toLowerCase() === "flying" ? 'bg-white/10 text-white' : 'text-slate-400/80 hover:text-slate-200'}`}
                  >
                    Flying
                  </button>
                  <button 
                    onClick={() => setSearchQuery("Water")} 
                    className={`px-3 py-1 rounded font-medium ${searchQuery.toLowerCase() === "water" ? 'bg-white/10 text-white' : 'text-slate-400/80 hover:text-slate-200'}`}
                  >
                    Waters
                  </button>
                </div>
              )}
            </div>

            {/* IF NO SEARCH RESULTS */}
            {filteredDreams.length === 0 && (currentTab === "discovery" || currentTab === "diary") && (
              <div className="p-12 text-center bg-white/5 rounded-2xl border border-white/5 max-w-xl mx-auto flex flex-col items-center gap-4">
                <span className="text-4xl filter drop-shadow">🌙</span>
                <div>
                  <h4 className="text-base font-semibold text-slate-200">No Manifestations Materialized</h4>
                  <p className="text-xs text-slate-400 mt-1">We couldn&apos;t find any records matching your active filter configuration or search queries.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setSearchQuery(""); }} 
                    className="px-4 py-1.5 bg-slate-800 text-slate-200 hover:bg-slate-700 rounded-lg text-xs font-semibold"
                  >
                    Clear Filter
                  </button>
                  <button 
                    onClick={() => setIsCreatorOpen(true)}
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold text-slate-100"
                  >
                    Create Entry
                  </button>
                </div>
              </div>
            )}

            {/* TAB: DISCOVERY & MY DIARY TAB */}
            {(currentTab === "discovery" || currentTab === "diary") && filteredDreams.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dashboard-feed-grid">
                {filteredDreams.map((dream) => (
                  <motion.div
                    key={dream.id}
                    layoutId={`dream-container-${dream.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4 hover:bg-white/[0.07] hover:border-violet-500/25 transition-all relative overflow-hidden group shadow-lg"
                    id={`card-${dream.id}`}
                  >
                    {/* Glowing aesthetic backdrops */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-indigo-500/5 to-purple-500/5 rounded-full blur-2xl group-hover:from-indigo-500/10 transition-all pointer-events-none"></div>

                    {/* Badge Sleeping vs Imagination */}
                    <span className={`absolute top-4 right-4 text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-md border ${
                      dream.isImagination 
                        ? 'bg-indigo-950/40 text-indigo-400 border-indigo-500/20' 
                        : 'bg-violet-950/40 text-violet-400 border-violet-500/20'
                    }`}>
                      {dream.isImagination ? "Imagination" : "Sleeping Dream"}
                    </span>

                    {/* Card Top: Author profile information */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-lg filter drop-shadow">
                        {dream.authorAvatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-slate-200">@{dream.authorName}</p>
                          {dream.userId === "current-user-main" && (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[9px] px-1 py-0.1 font-bold uppercase">
                              you
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 italic flex items-center gap-1">
                          <span>{new Date(dream.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="text-violet-400">Vividness {dream.vividness || 5}/10</span>
                        </p>
                      </div>
                    </div>

                    {/* Card Narrative */}
                    <div className="flex-1 cursor-pointer" onClick={() => setSelectedDreamForDetail(dream)}>
                      <h3 className="text-lg font-medium text-indigo-100 hover:text-indigo-300 transition-colors tracking-tight line-clamp-1">
                        {dream.title}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-4 mt-2 leading-relaxed font-light">
                        {dream.text}
                      </p>
                    </div>

                    {/* Mood Emojis & Tag representation */}
                    <div className="flex flex-wrap gap-1.5">
                      {dream.moodTags.map(tagId => {
                        const mMeta = MOODS.find(m => m.id === tagId);
                        return (
                          <span 
                            key={tagId} 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSearchQuery(tagId);
                            }}
                            className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 cursor-pointer hover:border-slate-600 transition-all"
                          >
                            {mMeta ? mMeta.emoji : "✨"} {mMeta ? mMeta.label : tagId}
                          </span>
                        );
                      })}

                      {dream.symbolTags.map(symbol => {
                        const sMeta = SYMBOLS.find(s => s.symbol === symbol);
                        return (
                          <span 
                            key={symbol} 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSearchQuery(symbol);
                            }}
                            className="text-[10px] px-2.5 py-0.5 rounded-full bg-violet-950/20 text-violet-300 border border-violet-500/20 cursor-pointer hover:bg-violet-900/30 transition-all font-semibold"
                          >
                            {sMeta ? sMeta.emoji : "🏷️"} {symbol}
                          </span>
                        );
                      })}
                    </div>

                    {/* Dynamic Reactions row: Interactive counters */}
                    <div className="flex items-center gap-2 border-t border-white/5 pt-3 mt-1 justify-between">
                      <div className="flex items-center gap-1.5">
                        {REACTION_TYPES.map(reaction => {
                          const count = dream.reactions[reaction.id] || 0;
                          const isActive = dream.myReaction === reaction.id;
                          return (
                            <button
                              key={reaction.id}
                              type="button"
                              onClick={() => handleReaction(dream.id, reaction.id)}
                              className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg border text-[11px] font-semibold transition-all ${
                                isActive 
                                  ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200 scale-105' 
                                  : 'bg-transparent border-transparent text-slate-500 hover:text-slate-350 hover:bg-white/5'
                              }`}
                              title={reaction.label}
                            >
                              <span>{reaction.emoji}</span>
                              {count > 0 && <span>{count}</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Right actions: View interpretation button & Quick comments counter trigger */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedDreamForDetail(dream)}
                          className="text-[11px] text-violet-400 hover:text-violet-300 font-bold tracking-wide uppercase flex items-center gap-0.5 group"
                        >
                          Oracle Analysis <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => handleLike(dream.id)}
                          className={`flex items-center gap-1 text-[11px] font-bold ${dream.likedByMe ? 'text-pink-400' : 'text-slate-500 hover:text-pink-300'}`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${dream.likedByMe ? 'fill-pink-400' : ''}`} />
                          <span>{dream.likes}</span>
                        </button>
                      </div>
                    </div>

                    {/* Integrated compact comments drawer */}
                    <div className="border-t border-white/5 pt-3 space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" /> Replies ({dream.comments.length})
                      </p>

                      {dream.comments.length > 0 && (
                        <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                          {dream.comments.map(comment => (
                            <div key={comment.id} className="text-[11px] bg-slate-950/40 border border-slate-900 rounded-lg p-2 flex items-start gap-1.5">
                              <span className="text-xs">{comment.authorAvatar}</span>
                              <div className="flex-1">
                                <span className="font-bold text-slate-300 mr-1.5">@{comment.authorName}</span>
                                <span className="text-slate-400 font-light leading-relaxed">{comment.text}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Quick Comment Input Form */}
                      <form onSubmit={(e) => handleAddComment(dream.id, e)} className="flex gap-2">
                        <input
                          type="text"
                          value={newCommentTexts[dream.id] || ""}
                          onChange={(e) => setNewCommentTexts(prev => ({ ...prev, [dream.id]: e.target.value }))}
                          placeholder="Interpret this weaver's dream..."
                          className="flex-1 bg-slate-950/60 border border-slate-900 rounded-lg py-1 px-2.5 text-[11px] outline-none text-slate-100 placeholder:text-slate-600 focus:border-indigo-500/20"
                        />
                        <button
                          type="submit"
                          disabled={!(newCommentTexts[dream.id] || "").trim()}
                          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-100 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase"
                        >
                          Post
                        </button>
                      </form>
                    </div>

                  </motion.div>
                ))}
              </div>
            )}

            {/* TAB: SUBCONSCIOUS INSIGHTS (ANALYTICS TAB VIEW) */}
            {currentTab === "analysis" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
                id="analytics-tab-container"
              >
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-slate-200">Neural Sync & Dream Sleep Mapping</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-xl mb-6">
                    By aggregating sleeping parameters (sleep score estimates vs vividness ratios) we chart chronological stability of local REM recovery. A stable correlation marks profound psychic integration.
                  </p>

                  <SubconsciousInsights userDreams={dreams} />
                </div>
              </motion.div>
            )}

            {/* TAB: DYNAMIC MEDITATION RITUAL */}
            {currentTab === "ritual" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-xl mx-auto"
                id="ritual-space-panel"
              >
                <div className="bg-gradient-to-br from-slate-900/80 to-purple-950/40 border border-violet-500/20 rounded-3xl p-6 md:p-8 backdrop-blur-xl relative overflow-hidden flex flex-col items-center text-center justify-center">
                  
                  {/* Decorative orbital paths */}
                  <div className="absolute inset-0 border border-white/[0.02] rounded-full scale-[1.3] pointer-events-none animate-spin" style={{ animationDuration: '60s' }}></div>
                  <div className="absolute inset-0 border border-white/[0.01] rounded-full scale-[0.8] pointer-events-none animate-reverse-spin" style={{ animationDuration: '40s' }}></div>

                  <span className="text-sm font-bold uppercase tracking-widest text-violet-400 mb-2">Weavers&apos; Synclink Ritual</span>
                  <h3 className="text-2xl font-light italic mb-2 text-slate-100">Harmonize the Subconscious Waves</h3>
                  <p className="text-xs text-slate-400 max-w-sm mb-8 leading-relaxed">
                    Tune your nervous system into the collective night waves. Follow the breathing circle to trigger dynamic dream coherence.
                  </p>

                  {/* Interactive rhythmic breath orb */}
                  <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                    
                    {/* Pulsing breathing backdrops depending on active state */}
                    <AnimatePresence>
                      {activeRitualPhase !== "idle" && (
                        <motion.div
                          key={activeRitualPhase}
                          initial={{ scale: activeRitualPhase === "breathe-in" ? 0.8 : 1.4, opacity: 0.1 }}
                          animate={{ 
                            scale: activeRitualPhase === "breathe-in" ? 1.4 : (activeRitualPhase === "hold" ? 1.4 : 0.8),
                            opacity: activeRitualPhase === "hold" ? 0.4 : 0.25
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ 
                            duration: activeRitualPhase === "hold" ? 4 : (activeRitualPhase === "breathe-in" ? 4 : 5), 
                            ease: "easeInOut" 
                          }}
                          className={`absolute inset-0 rounded-full blur-xl ${
                            activeRitualPhase === "breathe-in" ? 'bg-indigo-500' :
                            (activeRitualPhase === "hold" ? 'bg-cyan-400' : 'bg-purple-500')
                          }`}
                        />
                      )}
                    </AnimatePresence>

                    {/* Central Interactive clickable button */}
                    <div 
                      onClick={activeRitualPhase === "idle" ? startRitual : stopRitual}
                      className="w-36 h-36 rounded-full bg-slate-950 border border-white/10 hover:border-violet-500/40 flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 shadow-2xl z-10"
                    >
                      {activeRitualPhase === "idle" ? (
                        <>
                          <span className="text-2xl mb-1 filter drop-shadow">🔮</span>
                          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-300">Begin Sync</span>
                          <span className="text-[9px] text-slate-500 mt-1">Soothe mind</span>
                        </>
                      ) : (
                        <>
                          <span className="text-xl font-bold tracking-widest text-slate-100 uppercase animate-pulse">
                            {activeRitualPhase === "breathe-in" && "Inhale"}
                            {activeRitualPhase === "hold" && "Hold"}
                            {activeRitualPhase === "breathe-out" && "Exhale"}
                          </span>
                          <span className="text-3xl font-light font-mono text-cyan-400 mt-2">{ritualTimer}s</span>
                          <span className="text-[8px] text-slate-500 tracking-wider uppercase mt-2 hover:text-red-400">Cancel</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Audio mute settings */}
                  <div className="flex items-center gap-2 mb-6">
                    <button
                      type="button"
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-slate-200 transition-all flex items-center gap-1.5 text-[10px] font-semibold"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-rose-400" /> Sound Muted
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-teal-400 animate-bounce" /> Ambient Active
                        </>
                      )}
                    </button>
                  </div>

                  {/* Mini ritual instructions */}
                  <div className="bg-slate-950/80 p-4 rounded-2xl w-full border border-slate-900/60 text-left">
                    <span className="text-[9px] font-bold text-violet-400 tracking-widest uppercase block mb-1">Ritual Parameters</span>
                    <div className="grid grid-cols-2 gap-4 text-xs mt-2 text-slate-300">
                      <div>
                        <span className="text-slate-500 block text-[9px] font-medium">ESTIMATED COHERENCE</span>
                        <span className="font-mono font-bold text-slate-200 text-sm">78.4%</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] font-medium">RESONANT KEYWAY</span>
                        <span className="font-mono font-bold text-slate-200 text-sm">Sol&apos;s Lullaby</span>
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

          </div>
        </main>

        {/* Sidebar Right: Trending Motifs & Core Analytics Status info */}
        <aside className="hidden xl:flex w-72 p-6 flex-col gap-6 shrink-0 bg-slate-900/20 border-l border-white/5" id="sidebar-right">
          
          {/* Trending Symbols Panel */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Trending Symbols</h3>
            <div className="space-y-3 bg-slate-950/20 p-4 rounded-2xl border border-white/5">
              {[
                { symbol: "Total Eclipse", emoji: "🌑", change: "+12%", color: "text-indigo-400" },
                { symbol: "Black Tide", emoji: "🌊", change: "+8%", color: "text-indigo-400" },
                { symbol: "Golden Key", emoji: "🔑", change: "-3%", color: "text-pink-400" },
                { symbol: "Glass Wings", emoji: "🦋", change: "+22%", color: "text-indigo-400" }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-all">
                  <span className="text-slate-300 hover:text-white transition-colors">{item.emoji} {item.symbol}</span>
                  <span className={`font-mono font-bold text-[11px] ${item.color}`}>{item.change}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sync Level Widget */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-purple-950/40 border border-indigo-500/20">
            <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-ping" /> Global Sync Level: High
            </h4>
            <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
              There is a 78% correlation in collective archetypal imagery tonight. Hundreds of weavers are noting &quot;Flying&quot; and &quot;Aquatic&quot; elements in consecutive hours.
            </p>
            <button
              onClick={() => setCurrentTab("ritual")}
              className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
            >
              Join the Ritual
            </button>
          </div>

          {/* Online count */}
          <div className="mt-auto">
            <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-[11px] font-medium text-slate-400">{onlineCount.toLocaleString()} Dreamers Online</span>
            </div>
          </div>

        </aside>

      </div>

      {/* MODAL: CREATE A NEW DREAM */}
      <AnimatePresence>
        {isCreatorOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-3xl my-8"
            >
              <DreamCreator 
                onSave={handleSaveDream} 
                onClose={() => setIsCreatorOpen(false)} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL MODAL: REVEAL DEEP SUBCONSCIOUS INTERPRETATION */}
      <AnimatePresence>
        {selectedDreamForDetail && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-lg z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-violet-500/20 p-6 md:p-8 rounded-3xl w-full max-w-2xl shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedDreamForDetail(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Author and top metadata */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-lg filter drop-shadow">
                  {selectedDreamForDetail.authorAvatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-200">@{selectedDreamForDetail.authorName}</p>
                  <p className="text-[10px] text-slate-500 font-light">Mapped on {new Date(selectedDreamForDetail.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Title and main text */}
              <h2 className="text-xl font-bold text-slate-100 tracking-tight mb-2">
                {selectedDreamForDetail.title}
              </h2>
              <div className="max-h-48 overflow-y-auto pr-1 bg-slate-950/40 border border-slate-800/60 p-4 rounded-xl text-xs text-slate-300 leading-relaxed font-light mb-6">
                {selectedDreamForDetail.text}
              </div>

              {/* Dynamic Analysis Presentation */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping"></div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-violet-400">Oracle Subconscious Analysis</h4>
                </div>

                {selectedDreamForDetail.aiAnalysis ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850">
                        <span className="text-[9px] uppercase font-bold text-pink-400 tracking-wider block mb-1">Jungian Psychoanalysis</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{selectedDreamForDetail.aiAnalysis.psychological}</p>
                      </div>

                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850">
                        <span className="text-[9px] uppercase font-bold text-teal-400 tracking-wider block mb-1">Mystical Folklore</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{selectedDreamForDetail.aiAnalysis.mystical}</p>
                      </div>
                    </div>

                    {/* Sentiment Analysis Meter */}
                    <div className="bg-slate-950/20 p-4 rounded-xl border border-slate-850">
                      <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider block mb-2">Energy Balance Ratio</span>
                      <div className="h-6 w-full rounded-lg overflow-hidden flex text-[10px] font-bold text-slate-950 leading-6 text-center select-none">
                        <div 
                          style={{ width: `${selectedDreamForDetail.aiAnalysis.sentiment.positive}%` }} 
                          className="bg-teal-400"
                        >
                          {selectedDreamForDetail.aiAnalysis.sentiment.positive > 15 && `Peace ${selectedDreamForDetail.aiAnalysis.sentiment.positive}%`}
                        </div>
                        <div 
                          style={{ width: `${selectedDreamForDetail.aiAnalysis.sentiment.neutral}%` }} 
                          className="bg-slate-400"
                        >
                          {selectedDreamForDetail.aiAnalysis.sentiment.neutral > 15 && `Calm ${selectedDreamForDetail.aiAnalysis.sentiment.neutral}%`}
                        </div>
                        <div 
                          style={{ width: `${selectedDreamForDetail.aiAnalysis.sentiment.negative}%` }} 
                          className="bg-rose-500"
                        >
                          {selectedDreamForDetail.aiAnalysis.sentiment.negative > 15 && `Tense ${selectedDreamForDetail.aiAnalysis.sentiment.negative}%`}
                        </div>
                      </div>
                    </div>

                    {/* Theme list */}
                    <div className="flex flex-wrap gap-1.5">
                      {selectedDreamForDetail.aiAnalysis.keyThemes.map((theme, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-violet-950/40 border border-violet-500/25 text-violet-300 px-2 py-0.5 rounded-full">
                          ✨ {theme}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-950/20 rounded-xl border border-slate-850 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                    <span>No analytical report found inside this manifestation yet.</span>
                    <button
                      onClick={async () => {
                        // Dynamically request analysis on this specific dream if they forgot
                        try {
                          const response = await fetch("/api/dreams/analyze", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              title: selectedDreamForDetail.title,
                              text: selectedDreamForDetail.text,
                              moodTags: selectedDreamForDetail.moodTags,
                              symbolTags: selectedDreamForDetail.symbolTags,
                              isImagination: selectedDreamForDetail.isImagination
                            })
                          });
                          const report = await response.json();
                          
                          // update state
                          setDreams(prev => prev.map(d => d.id === selectedDreamForDetail.id ? { ...d, aiAnalysis: report } : d));
                          setSelectedDreamForDetail(prev => prev ? { ...prev, aiAnalysis: report } : null);
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-[10px] font-bold"
                    >
                      Retrieve Oracle Interpretation
                    </button>
                  </div>
                )}
              </div>

              {/* Close footer button */}
              <div className="mt-8 pt-4 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedDreamForDetail(null)}
                  className="px-5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
                >
                  Return to Discovery
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
