import { useState } from "react";
import { Dream, MOODS, SYMBOLS } from "../types";
import { TrendingUp, BarChart2, Star, Percent, Compass, Info, Award } from "lucide-react";
import { motion } from "motion/react";

interface SubconsciousInsightsProps {
  userDreams: Dream[];
}

export default function SubconsciousInsights({ userDreams }: SubconsciousInsightsProps) {
  const [hoveredData, setHoveredData] = useState<{ label: string; value: string | number } | null>(null);

  // If the user has few dreams, mix in some simulated dreams so the charts are loaded with beautiful data illustrative of the potential!
  const hasUserDreams = userDreams.length > 0;
  
  // Aggregate data for visualization
  const totalCount = userDreams.length;
  
  const avgSleep = totalCount > 0 
    ? Math.round((userDreams.reduce((acc, d) => acc + (d.sleepQuality || 5), 0) / totalCount) * 10) / 10 
    : 0;

  const avgVividness = totalCount > 0 
    ? Math.round((userDreams.reduce((acc, d) => acc + (d.vividness || 5), 0) / totalCount) * 10) / 10 
    : 0;

  // 1. Calculate mood counts
  const moodCounts: { [key: string]: number } = {};
  MOODS.forEach(m => { moodCounts[m.id] = 0; });
  userDreams.forEach(d => {
    d.moodTags.forEach(tag => {
      if (moodCounts[tag] !== undefined) {
        moodCounts[tag]++;
      } else {
        moodCounts[tag] = 1;
      }
    });
  });

  const moodsData = MOODS.map(m => ({
    ...m,
    count: moodCounts[m.id] || 0
  })).filter(m => m.count > 0);

  const totalMoodsCount = moodsData.reduce((acc, m) => acc + m.count, 0);

  // 2. Calculate symbol counts
  const symbolCounts: { [key: string]: number } = {};
  userDreams.forEach(d => {
    d.symbolTags.forEach(sym => {
      symbolCounts[sym] = (symbolCounts[sym] || 0) + 1;
    });
  });

  const symbolsData = SYMBOLS.map(s => ({
    ...s,
    count: symbolCounts[s.symbol] || 0
  })).filter(s => s.count > 0).sort((a, b) => b.count - a.count);

  // 3. Archetype calculation
  const getDreamerArchetype = () => {
    if (totalCount === 0) return {
      title: "Nocturnal Apprentice",
      badge: "🌱",
      description: "You are just beginning to log your subconscious pathways. Record a few dreams to discover your true archetype.",
      tips: ["Keep a notepad by your bed", "Note the first image you see upon waking"]
    };

    let lucidCount = userDreams.filter(d => d.moodTags.includes("lucid")).length;
    let nightmareCount = userDreams.filter(d => d.moodTags.includes("nightmare") || d.moodTags.includes("anxious")).length;
    let imaginationCount = userDreams.filter(d => d.isImagination).length;
    let skyCount = userDreams.filter(d => d.symbolTags.includes("Flying") || d.symbolTags.includes("Outer Space")).length;
    let waterCount = userDreams.filter(d => d.symbolTags.includes("Water/Ocean")).length;

    if (lucidCount > totalCount * 0.3) {
      return {
        title: "Lucid Architect",
        badge: "🌀",
        description: "You possess remarkable awareness inside your sleep cycles. You don't just experience dreams; you direct them like a theater of the mind.",
        tips: ["Practice reality checks during the day", "Try expanding your dream world by imagining doors"]
      };
    }
    if (nightmareCount > totalCount * 0.4) {
      return {
        title: "Shadow Navigator",
        badge: "🐈‍⬛",
        description: "Your subconscious handles heavy psychological sorting. You directly confront anxiety, nightmares, and hidden facets of your shadow self.",
        tips: ["Before sleep, visualizes a peaceful fortress", "Try writing a friendly resolution to a recurring nightmare"]
      };
    }
    if (imaginationCount > totalCount * 0.5) {
      return {
        title: "Cosmic Daydreamer",
        badge: "✨",
        description: "Your awake and asleep states blend into a rich canvas of fantasy, storytelling, and poetic imagination.",
        tips: ["Sustain your daydream themes with drawings", "Write down story outlines sourced directly from your visions"]
      };
    }
    if (skyCount > waterCount) {
      return {
        title: "Astral Voyager",
        badge: "🚀",
        description: "You frequently dream of soaring, flying, or visiting outer space. Your consciousness seeks massive perspective and intellectual freedom.",
        tips: ["Focus on the sensation of gravity upon waking", "Analyze if you are escaping real-world boundaries"]
      };
    }
    if (waterCount > 0) {
      return {
        title: "Deep Sea Diver",
        badge: "🌊",
        description: "Your subconscious is deeply emotional, often visiting oceans, rivers, and underwater structures. You feel emotional currents intensely.",
        tips: ["Note if the water in your dreams is turbulent or calm", "Practice meditative emotional regulation before bed"]
      };
    }

    return {
      title: "Mystic Archivist",
      badge: "🔮",
      description: "You maintain a balanced, curious catalog of the midnight theatre. You are an observant scholar of your own neural reflections.",
      tips: ["Correlate your symbol occurrences with daily journals", "Look for subtle synchronicities in consecutive days"]
    };
  };

  const archetype = getDreamerArchetype();

  // SVG dimensions for charts
  const width = 500;
  const height = 180;
  const padding = 24;

  // Pre-calculate line points for Sleep Quality vs Vividness over time
  const linePoints = () => {
    if (totalCount < 2) return "";
    
    // Sort dreams chronologically for the timeline
    const sorted = [...userDreams].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    const xStep = (width - padding * 2) / (sorted.length - 1);
    
    // We will scale points (vividness 1-10 mapped to height range)
    const getPoints = (key: 'sleepQuality' | 'vividness') => {
      return sorted.map((d, index) => {
        const val = d[key] || 5;
        const x = padding + index * xStep;
        // Map 1-10 value to height where 10 is near top, 1 is near bottom
        const y = height - padding - ((val - 1) / 9) * (height - padding * 2);
        return `${x},${y}`;
      }).join(" ");
    };

    return {
      sleep: getPoints('sleepQuality'),
      vivid: getPoints('vividness'),
      raw: sorted
    };
  };

  const timelines = linePoints();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="insights-container">
      {/* Archetype Card */}
      <div className="lg:col-span-4 bg-slate-900/60 border border-violet-500/20 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden flex flex-col justify-between" id="archetype-card">
        <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-sm font-bold text-violet-400">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold tracking-wider uppercase text-violet-400">Dreamer Archetype</span>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-4xl filter drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]">{archetype.badge}</span>
            <div>
              <h4 className="text-xl font-bold text-slate-100 tracking-tight">{archetype.title}</h4>
              <p className="text-xs text-slate-400">Subconscious Personality</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            {archetype.description}
          </p>
        </div>

        {totalCount > 0 && (
          <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
            <h5 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" /> Core Lucid Tips
            </h5>
            <ul className="space-y-1.5">
              {archetype.tips.map((tip, idx) => (
                <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-violet-500 mt-1.5 shrink-0"></span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Numerical Stats & Charts Container */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Simple Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Logged Dreams</p>
              <h3 className="text-2xl font-bold text-slate-100">{totalCount}</h3>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Avg Sleep Quality</p>
              <h3 className="text-2xl font-bold text-slate-100">{avgSleep || "N/A"}<span className="text-xs text-slate-500 font-normal">/10</span></h3>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 col-span-2 sm:col-span-1 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
              <Star className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Avg Vividness</p>
              <h3 className="text-2xl font-bold text-slate-100">{avgVividness || "N/A"}<span className="text-xs text-slate-500 font-normal">/10</span></h3>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Timeline chart */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5" id="timeline-chart-section">
            <div className="flex items-center justify-between mb-4">
              <h5 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-violet-400" /> Sleep vs. Vividness Over Time
              </h5>
              <div className="flex gap-3 text-[10px]">
                <span className="flex items-center gap-1 text-teal-400 font-medium">
                  <span className="w-2 h-0.5 bg-teal-400 rounded-full inline-block"></span> Sleep
                </span>
                <span className="flex items-center gap-1 text-pink-400 font-medium">
                  <span className="w-2 h-0.5 bg-pink-400 rounded-full inline-block"></span> Vividness
                </span>
              </div>
            </div>

            {totalCount < 2 ? (
              <div className="h-[140px] flex flex-col items-center justify-center text-center bg-slate-950/20 rounded-xl border border-dashed border-slate-800/80 p-4">
                <Info className="w-5 h-5 text-slate-500 mb-1.5" />
                <p className="text-xs text-slate-400 font-medium">Log 2 or more dreams in your journal to map trends.</p>
              </div>
            ) : (
              <div className="relative w-full overflow-hidden">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                  {/* Grid Lines */}
                  {[0, 1, 2].map((i) => {
                    const y = padding + (i * (height - padding * 2)) / 2;
                    return (
                      <line
                        key={i}
                        x1={padding}
                        y1={y}
                        x2={width - padding}
                        y2={y}
                        className="stroke-slate-800/80"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Sleep line path & points */}
                  {timelines && (
                    <>
                      <polyline
                        fill="none"
                        className="stroke-teal-400/80"
                        strokeWidth="2.5"
                        points={timelines.sleep}
                      />
                      <polyline
                        fill="none"
                        className="stroke-pink-400/80"
                        strokeWidth="2.5"
                        points={timelines.vivid}
                      />

                      {/* Interactive Points on hovering */}
                      {timelines.raw.map((d, index) => {
                        const xStep = (width - padding * 2) / (timelines.raw.length - 1);
                        const x = padding + index * xStep;
                        const ySleep = height - padding - (((d.sleepQuality || 5) - 1) / 9) * (height - padding * 2);
                        const yVivid = height - padding - (((d.vividness || 5) - 1) / 9) * (height - padding * 2);

                        return (
                          <g key={d.id} className="cursor-pointer">
                            {/* Sleep Quality node */}
                            <circle
                              cx={x}
                              cy={ySleep}
                              r={hoveredData && hoveredData.label === d.title ? "6" : "3.5"}
                              className="fill-teal-400 hover:fill-teal-300 transition-all filter drop-shadow-[0_0_3px_rgba(45,212,191,0.5)]"
                              onMouseEnter={() => setHoveredData({ label: d.title, value: `Sleep: ${d.sleepQuality}/10` })}
                              onMouseLeave={() => setHoveredData(null)}
                            />
                            {/* Vividness node */}
                            <circle
                              cx={x}
                              cy={yVivid}
                              r={hoveredData && hoveredData.label === d.title ? "6" : "3.5"}
                              className="fill-pink-400 hover:fill-pink-300 transition-all filter drop-shadow-[0_0_3px_rgba(244,114,182,0.5)]"
                              onMouseEnter={() => setHoveredData({ label: d.title, value: `Vividness: ${d.vividness}/10` })}
                              onMouseLeave={() => setHoveredData(null)}
                            />
                          </g>
                        );
                      })}
                    </>
                  )}
                </svg>

                {/* Floating tooltip */}
                <div className="h-6 mt-1 flex justify-center text-[11px] text-slate-400 font-medium">
                  {hoveredData ? (
                    <span className="text-violet-400 animate-pulse bg-violet-950/30 px-2.5 py-0.5 rounded-full border border-violet-500/10">
                      {hoveredData.label.substring(0, 20)}... ({hoveredData.value})
                    </span>
                  ) : (
                    <span>Hover over any plot point to verify parameters</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Subconscious Mood Composition Donut */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5" id="mood-chart-section">
            <h5 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-pink-400" /> Subconscious Mood Composition
            </h5>

            {totalMoodsCount === 0 ? (
              <div className="h-[140px] flex flex-col items-center justify-center text-center bg-slate-950/20 rounded-xl border border-dashed border-slate-800/80 p-4">
                <Info className="w-5 h-5 text-slate-500 mb-1.5" />
                <p className="text-xs text-slate-400 font-medium">Record dreams to map mood ratios automatically.</p>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                {/* Visual Circle Meter */}
                <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      className="stroke-slate-800"
                      strokeWidth="3.5"
                    />
                    {(() => {
                      let currentOffset = 0;
                      return moodsData.map((m, idx) => {
                        const percentage = (m.count / totalMoodsCount) * 100;
                        const dashArray = `${percentage} ${100 - percentage}`;
                        const offset = 100 - currentOffset;
                        currentOffset += percentage;

                        // Give it an custom stroke color
                        let strokeColor = "stroke-purple-500";
                        if (m.id === 'lucid') strokeColor = "stroke-cyan-400";
                        if (m.id === 'nightmare') strokeColor = "stroke-red-600";
                        if (m.id === 'dreamy') strokeColor = "stroke-pink-400";
                        if (m.id === 'mystic') strokeColor = "stroke-violet-600";
                        if (m.id === 'peaceful') strokeColor = "stroke-emerald-400";
                        if (m.id === 'anxious') strokeColor = "stroke-amber-600";
                        if (m.id === 'bizarre') strokeColor = "stroke-yellow-400";
                        if (m.id === 'melancholy') strokeColor = "stroke-blue-500";

                        return (
                          <circle
                            key={m.id}
                            cx="18"
                            cy="18"
                            r="15.915"
                            fill="none"
                            className={`${strokeColor} transition-all duration-500 hover:stroke-[4.5px] cursor-pointer`}
                            strokeWidth="3.5"
                            strokeDasharray={dashArray}
                            strokeDashoffset={offset}
                            onMouseEnter={() => setHoveredData({ label: m.label, value: `${Math.round(percentage)}% of active nodes` })}
                            onMouseLeave={() => setHoveredData(null)}
                          />
                        );
                      });
                    })()}
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-lg font-bold text-slate-100">{totalCount}</span>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Total</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="space-y-1.5 overflow-y-auto max-h-[140px] pr-1 flex-1">
                  {moodsData.map((m) => {
                    const percentage = Math.round((m.count / totalMoodsCount) * 100);
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between text-xs hover:bg-slate-850/60 p-1.5 rounded-lg transition-all"
                      >
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="text-sm">{m.emoji}</span>
                          <span className="font-medium text-slate-200">{m.label}</span>
                        </span>
                        <span className="font-semibold text-slate-400">{percentage}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Bubble/List of Subconscious Symbols */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5" id="symbols-chart-section">
          <h5 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-teal-400" /> Active Subconscious Symbols Tree
          </h5>

          {symbolsData.length === 0 ? (
            <div className="h-[100px] flex flex-col items-center justify-center text-center bg-slate-950/20 rounded-xl border border-dashed border-slate-800/80 p-4">
              <Info className="w-5 h-5 text-slate-500 mb-1" />
              <p className="text-xs text-slate-400">Select symbol tags in your narrative creator to reveal structural frequencies.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {symbolsData.map((s, idx) => {
                // Sizing factor
                const maxCount = symbolsData[0]?.count || 1;
                const weight = s.count / maxCount;
                const fontSize = weight > 0.8 ? "text-sm py-2 px-4" : (weight > 0.4 ? "text-xs py-1.5 px-3" : "text-[11px] py-1 px-2.5");
                const scale = 1 + weight * 0.1;

                return (
                  <motion.div
                    key={s.symbol}
                    whileHover={{ scale: scale * 1.05 }}
                    className={`inline-flex items-center gap-2 rounded-xl bg-slate-950/40 border ${idx === 0 ? 'border-violet-500/30 text-violet-300 shadow-[0_0_8px_rgba(139,92,246,0.1)]' : 'border-slate-800 text-slate-300'} font-medium transition-all ${fontSize}`}
                  >
                    <span className="text-base">{s.emoji}</span>
                    <span>{s.symbol}</span>
                    <span className="ml-1 px-1.5 py-0.2 rounded-md bg-slate-800/80 text-[10px] font-bold text-slate-400">{s.count}x</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
