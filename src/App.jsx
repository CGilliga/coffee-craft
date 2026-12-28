import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { evaluateCoffee } from './utils/brewEngine';

const BEANS = {
  ethiopia: {
    name: 'Ethiopia Yirgacheffe',
    region: 'Gedeb • Washed',
    bagColor: 'from-amber-700/90 to-amber-950 border-amber-500/50',
    badge: 'bg-amber-400 text-stone-950',
    notes: ['Blueberry', 'Jasmine', 'Bergamot']
  },
  colombia: {
    name: 'Colombia Huila',
    region: 'San Agustín • Honey',
    bagColor: 'from-rose-800/90 to-stone-900 border-rose-500/40',
    badge: 'bg-rose-300 text-stone-950',
    notes: ['Caramel', 'Red Apple', 'Milk Chocolate']
  },
  sumatra: {
    name: 'Sumatra Mandheling',
    region: 'Aceh • Wet-Hulled',
    bagColor: 'from-emerald-900/90 to-stone-950 border-emerald-500/40',
    badge: 'bg-emerald-300 text-stone-950',
    notes: ['Dark Cocoa', 'Cedar', 'Molasses']
  }
};

const GRINDS = [
  { value: 'coarse', label: 'Coarse (Sea Salt)', short: 'Coarse', dotSize: 'w-2.5 h-2.5', setting: '8' },
  { value: 'medium', label: 'Medium (Sand)', short: 'Medium', dotSize: 'w-2 h-2', setting: '6' },
  { value: 'medium-fine', label: 'Medium-Fine (Table Salt)', short: 'Med-Fine', dotSize: 'w-1.5 h-1.5', setting: '4' },
  { value: 'fine', label: 'Fine (Powdered Sugar)', short: 'Fine', dotSize: 'w-1 h-1', setting: '2' }
];

const TEMP_PRESETS = [
  { temp: 88, label: '88°C Dark' },
  { temp: 93, label: '93°C Med' },
  { temp: 96, label: '96°C Light' }
];

const STORAGE_KEY = 'coffee-craft-history';

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [phase, setPhase] = useState('configure'); // 'configure' | 'brew' | 'summary'
  const [brewStage, setBrewStage] = useState(0);    // 0: Grinding, 1: Blooming, 2: Pouring
  const [config, setConfig] = useState({
    bean: 'ethiopia',
    roast: 'light',
    weight: 18,
    grind: 'medium-fine',
    waterTemp: 93
  });

  const [history, setHistory] = useState(loadHistory);
  const [currentBrewId, setCurrentBrewId] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const result = evaluateCoffee(config);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const startBrewing = () => {
    setBrewStage(0);
    setShowHistory(false);
    setPhase('brew');
  };

  useEffect(() => {
    if (phase !== 'brew') return;
    const t1 = setTimeout(() => setBrewStage(1), 1800);
    const t2 = setTimeout(() => setBrewStage(2), 3600);
    const t3 = setTimeout(() => {
      const id = Date.now().toString();
      const entry = {
        id,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        config: { ...config },
        extraction: result.extraction,
        extractionYield: result.extractionYield,
        verdict: result.verdict,
        favourite: false
      };
      setHistory((prev) => [entry, ...prev]);
      setCurrentBrewId(id);
      setPhase('summary');
    }, 6000);

    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [phase, config, result.extraction, result.extractionYield, result.verdict]);

  const toggleFavourite = (id) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, favourite: !item.favourite } : item))
    );
  };

  const loadRecipe = (savedConfig) => {
    setConfig({ ...savedConfig });
    setShowHistory(false);
    setPhase('configure');
  };

  const currentBrew = history.find((item) => item.id === currentBrewId);
  const visibleHistory = onlyFavourites ? history.filter((item) => item.favourite) : history;
  const activeGrind = GRINDS.find((g) => g.value === config.grind) || GRINDS[2];
  const tempPercent = ((config.waterTemp - 85) / (96 - 85)) * 100;

  return (
    <div
      className="min-h-screen text-stone-100 flex items-center justify-center p-4 sm:p-6"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, #3a271c 0%, #1c1410 55%, #0f0b09 100%)'
      }}
    >
      {/* Kitchen Worktop Surface */}
      <div className="w-full max-w-2xl rounded-3xl border border-amber-900/40 bg-stone-900/90 shadow-[0_25px_70px_rgba(0,0,0,0.75)] overflow-hidden">
        
        {/* Overhead Backsplash / Bar Header */}
        <div className="px-6 py-4 bg-stone-950/80 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-amber-400">Brew Lab</h1>
              <p className="text-[11px] uppercase tracking-widest text-stone-400">Home Barista Worktop</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="text-xs font-medium px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 transition"
          >
            {showHistory ? 'Back to Worktop' : `History (${history.length})`}
          </button>
        </div>

        {/* Worktop Workspace */}
        <div className="p-6">
          {showHistory ? (
            /* RECIPE LOGBOOK ON THE COUNTER */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyFavourites(false)}
                    className={`text-xs px-3 py-1.5 rounded-lg border ${
                      !onlyFavourites
                        ? 'bg-amber-500 text-stone-950 border-amber-400 font-semibold'
                        : 'bg-stone-800 border-stone-700 text-stone-300'
                    }`}
                  >
                    All ({history.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyFavourites(true)}
                    className={`text-xs px-3 py-1.5 rounded-lg border ${
                      onlyFavourites
                        ? 'bg-amber-500 text-stone-950 border-amber-400 font-semibold'
                        : 'bg-stone-800 border-stone-700 text-stone-300'
                    }`}
                  >
                    Favourites ({history.filter((h) => h.favourite).length})
                  </button>
                </div>

                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-xs text-stone-400 hover:text-red-400 transition"
                  >
                    Clear Log
                  </button>
                )}
              </div>

              {visibleHistory.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-10">
                  {onlyFavourites
                    ? 'No favourite brews yet. Star a tasting card to save it here.'
                    : 'Your barista logbook is empty. Brew a cup on the worktop!'}
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {visibleHistory.map((item) => {
                    const itemYield = item.extractionYield ?? (16 + (item.extraction / 100) * 8).toFixed(1);
                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-stone-800/80 border border-stone-700/80 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-sm capitalize truncate">
                              {item.config.roast} {BEANS[item.config.bean]?.name}
                            </span>
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                              {itemYield}% Yield
                            </span>
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                              Idx {item.extraction}/100
                            </span>
                          </div>
                          <p className="text-xs text-stone-400 mt-1">
                            {item.config.weight}g • {item.config.grind} • {item.config.waterTemp ?? 93}°C • {item.verdict}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={item.favourite ? 'Unfavourite brew' : 'Favourite brew'}
                            onClick={() => toggleFavourite(item.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-sm border transition ${
                              item.favourite
                                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                                : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-amber-300'
                            }`}
                          >
                            {item.favourite ? '★' : '☆'}
                          </button>
                          <button
                            type="button"
                            onClick={() => loadRecipe(item.config)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-stone-700 hover:bg-stone-600 text-stone-100 font-medium transition"
                          >
                            Load
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {/* PHASE 1: KITCHEN WORKTOP STATIONS */}
              {phase === 'configure' && (
                <motion.div
                  key="config"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  {/* STATION 1: COFFEE BAGS ON SHELF */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                        1. Select Coffee Bag
                      </span>
                      <span className="text-xs text-amber-400/90">
                        {BEANS[config.bean].notes.join(' • ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {Object.entries(BEANS).map(([key, b]) => {
                        const selected = config.bean === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setConfig({ ...config, bean: key })}
                            className={`relative text-left rounded-2xl p-3.5 border transition-all bg-gradient-to-b ${b.bagColor} ${
                              selected
                                ? 'ring-2 ring-amber-400 -translate-y-1 shadow-lg shadow-amber-950/50'
                                : 'opacity-75 hover:opacity-100 border-stone-700'
                            }`}
                          >
                            <div className="h-1.5 w-full rounded-full bg-black/30 mb-2.5 border-b border-white/10" />
                            <span className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${b.badge}`}>
                              Single Origin
                            </span>
                            <p className="font-bold text-sm text-stone-100 mt-2 leading-snug">
                              {b.name}
                            </p>
                            <p className="text-[11px] text-stone-300/80 mt-0.5">{b.region}</p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Roast Level Stamp */}
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {['light', 'medium', 'dark'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setConfig({ ...config, roast: r })}
                          className={`py-2 rounded-xl capitalize text-xs font-semibold border transition ${
                            config.roast === r
                              ? 'bg-amber-500 text-stone-950 border-amber-400 shadow'
                              : 'bg-stone-800/80 border-stone-700 text-stone-300 hover:bg-stone-800'
                          }`}
                        >
                          {r} Roast
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* STATIONS 2, 3 & 4: GRINDER, DIGITAL SCALE & GOOSENECK KETTLE */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {/* Station 2: Burr Grinder */}
                    <div className="rounded-2xl bg-stone-950/70 border border-stone-800 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                          2. Grinder
                        </span>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-stone-800 text-amber-400 border border-stone-700">
                          #{activeGrind.setting}
                        </span>
                      </div>

                      <div className="my-1.5 py-2 px-3 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3].map((dot) => (
                            <span
                              key={dot}
                              className={`${activeGrind.dotSize} rounded-full bg-amber-600 inline-block`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-stone-300 font-medium">{activeGrind.short}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 mt-2">
                        {GRINDS.map((g) => (
                          <button
                            key={g.value}
                            type="button"
                            onClick={() => setConfig({ ...config, grind: g.value })}
                            className={`py-1.5 px-1.5 rounded-lg text-[11px] font-medium border transition ${
                              config.grind === g.value
                                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                            }`}
                          >
                            {g.short}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Station 3: Digital Barista Scale */}
                    <div className="rounded-2xl bg-stone-950/70 border border-stone-800 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                          3. Scale
                        </span>
                        <span className="text-[10px] text-stone-400">1:16</span>
                      </div>

                      <div className="flex flex-col items-center my-1">
                        <div className="w-16 h-9 rounded-b-xl border-2 border-t-0 border-stone-600 bg-stone-900/90 relative overflow-hidden flex items-end justify-center">
                          <div
                            className="w-full bg-amber-800/90 transition-all duration-200"
                            style={{ height: `${((config.weight - 12) / 12) * 100}%` }}
                          />
                        </div>
                        <div className="w-24 h-1.5 rounded-t bg-stone-500 mt-0.5" />
                        <div className="w-28 bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1 mt-1 flex items-center justify-between">
                          <span className="text-[9px] uppercase text-emerald-400 font-bold">Tare</span>
                          <span className="font-mono text-sm font-bold text-emerald-300">
                            {config.weight}.0g
                          </span>
                        </div>
                      </div>

                      <input
                        type="range"
                        aria-label="Dose Weight"
                        min="14"
                        max="22"
                        value={config.weight}
                        onChange={(e) => setConfig({ ...config, weight: Number(e.target.value) })}
                        className="w-full accent-amber-500 mt-2"
                      />
                    </div>

                    {/* Station 4: Variable-Temp Gooseneck Kettle */}
                    <div className="rounded-2xl bg-stone-950/70 border border-stone-800 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                          4. Kettle
                        </span>
                        <span className="text-[10px] text-rose-300/90">85–96°C</span>
                      </div>

                      <div className="my-1 rounded-xl bg-stone-900 border border-stone-800 p-2.5">
                        <div className="flex items-baseline justify-between">
                          <span className="text-[10px] uppercase tracking-wider text-stone-400">Target</span>
                          <span className="font-mono text-lg font-bold text-rose-400">
                            {config.waterTemp}°C
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-stone-800 rounded-full overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 transition-all duration-200"
                            style={{ width: `${tempPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1 mt-1.5">
                        {TEMP_PRESETS.map((p) => (
                          <button
                            key={p.temp}
                            type="button"
                            onClick={() => setConfig({ ...config, waterTemp: p.temp })}
                            className={`py-1 rounded text-[10px] font-medium border transition ${
                              config.waterTemp === p.temp
                                ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                            }`}
                          >
                            {p.temp}°
                          </button>
                        ))}
                      </div>

                      <input
                        type="range"
                        aria-label="Water Temperature"
                        min="85"
                        max="96"
                        value={config.waterTemp}
                        onChange={(e) => setConfig({ ...config, waterTemp: Number(e.target.value) })}
                        className="w-full accent-rose-500 mt-2"
                      />
                    </div>
                  </div>

                  {/* Brew Trigger Bar */}
                  <button
                    type="button"
                    onClick={startBrewing}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-2xl shadow-lg shadow-amber-500/20 transition"
                  >
                    Start Brewing →
                  </button>
                </motion.div>
              )}

              {/* PHASE 2: POUR-OVER STAND ON WORKTOP */}
              {phase === 'brew' && (
                <motion.div
                  key="brew"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-6 space-y-5"
                >
                  <p className="text-amber-400 font-semibold tracking-wide uppercase text-sm">
                    {brewStage === 0 && `Grinding ${config.weight}g (${config.grind})...`}
                    {brewStage === 1 && `Blooming grounds at ${config.waterTemp}°C...`}
                    {brewStage === 2 && 'Extracting into carafe...'}
                  </p>

                  {/* Animated Pour-Over Dripper + Carafe SVG */}
                  <svg viewBox="0 0 140 160" className="w-44 h-48 mx-auto">
                    {brewStage >= 1 && (
                      <motion.rect
                        x="68"
                        y="0"
                        width="4"
                        rx="2"
                        fill={brewStage === 1 ? '#93c5fd' : result.liquidColor}
                        initial={{ height: 0 }}
                        animate={{ height: 135 }}
                        transition={{ duration: 0.4 }}
                      />
                    )}
                    <polygon
                      points="42,24 98,24 80,56 60,56"
                      fill="#292524"
                      stroke="#a8a29e"
                      strokeWidth="2.5"
                    />
                    <motion.rect
                      x="38"
                      width="64"
                      rx="6"
                      fill={result.liquidColor}
                      initial={{ y: 140, height: 0 }}
                      animate={{
                        y: brewStage === 2 ? 82 : 130,
                        height: brewStage === 2 ? 58 : 10
                      }}
                      transition={{ duration: 2, ease: 'easeInOut' }}
                    />
                    <rect
                      x="36"
                      y="62"
                      width="68"
                      height="80"
                      rx="10"
                      fill="none"
                      stroke="#a8a29e"
                      strokeWidth="3"
                    />
                    <rect x="20" y="144" width="100" height="6" rx="3" fill="#78350f" />
                  </svg>
                </motion.div>
              )}

              {/* PHASE 3: BARISTA TASTING TICKET ON COUNTER */}
              {phase === 'summary' && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="border-b border-stone-800 pb-3 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-amber-400">
                        Tasting Notes • {config.waterTemp}°C
                      </span>
                      <h2 className="text-xl font-bold capitalize">
                        {config.roast} Roast {BEANS[config.bean].name}
                      </h2>
                      <p className="text-sm text-stone-400 mt-1">
                        {BEANS[config.bean].notes.join(' • ')}
                      </p>
                    </div>

                    {currentBrew && (
                      <button
                        type="button"
                        onClick={() => toggleFavourite(currentBrew.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition shrink-0 ${
                          currentBrew.favourite
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-stone-800 border-stone-700 text-stone-300 hover:border-amber-400'
                        }`}
                      >
                        {currentBrew.favourite ? '★ Saved' : '☆ Save'}
                      </button>
                    )}
                  </div>

                  {/* Dual Extraction Metrics Readout */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-stone-950/80 border border-stone-800 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                          Extraction Yield
                        </span>
                        <span className="text-[10px] text-emerald-400 font-medium">18–22% Ideal</span>
                      </div>
                      <p className="font-mono text-2xl font-bold text-emerald-300 mt-1">
                        {result.extractionYield}%
                      </p>
                    </div>

                    <div className="rounded-2xl bg-stone-950/80 border border-stone-800 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">
                          Balance Index
                        </span>
                        <span className="text-[10px] text-amber-400 font-medium">50 Sweet Spot</span>
                      </div>
                      <p className="font-mono text-2xl font-bold text-amber-300 mt-1">
                        {result.extraction}
                        <span className="text-sm text-stone-500">/100</span>
                      </p>
                    </div>
                  </div>

                  {/* Flavor Profile Bars */}
                  <div className="space-y-2.5">
                    {Object.entries(result.stats).map(([label, val]) => (
                      <div key={label} className="text-sm">
                        <div className="flex justify-between capitalize mb-1">
                          <span className="text-stone-300">{label}</span>
                          <span className="font-mono text-stone-400">{val}/10</span>
                        </div>
                        <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${val * 10}%` }}
                            className="h-full bg-amber-500 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-stone-800/70 p-3.5 rounded-2xl text-sm border border-stone-700">
                    <p className="font-semibold text-amber-300">{result.verdict}</p>
                    <p className="text-stone-300 mt-1">{result.tip}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPhase('configure')}
                    className="w-full py-3 bg-stone-800 hover:bg-stone-700 rounded-2xl font-medium transition"
                  >
                    Brew Another Cup
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
