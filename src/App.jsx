import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { evaluateCoffee } from './utils/brewEngine';

const BEANS = {
  ethiopia: { name: 'Ethiopia Yirgacheffe', notes: ['Blueberry', 'Jasmine', 'Bergamot'] },
  colombia: { name: 'Colombia Huila', notes: ['Caramel', 'Red Apple', 'Milk Chocolate'] },
  sumatra: { name: 'Sumatra Mandheling', notes: ['Dark Cocoa', 'Cedar', 'Molasses'] }
};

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

  // Orchestrate the timed brewing sequence and record the completed brew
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
        verdict: result.verdict,
        favourite: false
      };
      setHistory((prev) => [entry, ...prev]);
      setCurrentBrewId(id);
      setPhase('summary');
    }, 6000);

    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [phase, config, result.extraction, result.verdict]);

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

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-2xl space-y-4">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <h1 className="text-2xl font-bold text-amber-400">Brew Lab</h1>
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 transition"
          >
            {showHistory ? 'Back to Brewer' : `History (${history.length})`}
          </button>
        </div>

        {/* HISTORY & FAVOURITES PANEL */}
        {showHistory ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyFavourites(false)}
                  className={`text-xs px-2.5 py-1 rounded-md border ${
                    !onlyFavourites ? 'bg-amber-500 text-stone-950 border-amber-400 font-semibold' : 'bg-stone-800 border-stone-700 text-stone-300'
                  }`}
                >
                  All ({history.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyFavourites(true)}
                  className={`text-xs px-2.5 py-1 rounded-md border ${
                    onlyFavourites ? 'bg-amber-500 text-stone-950 border-amber-400 font-semibold' : 'bg-stone-800 border-stone-700 text-stone-300'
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
                  Clear
                </button>
              )}
            </div>

            {visibleHistory.length === 0 ? (
              <p className="text-sm text-stone-400 text-center py-8">
                {onlyFavourites ? 'No favourite brews yet. Star a cup to save it here.' : 'No brews logged yet. Brew your first cup!'}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {visibleHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-stone-800/70 border border-stone-700 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm capitalize truncate">
                          {item.config.roast} {BEANS[item.config.bean]?.name}
                        </span>
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          {item.extraction}%
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {item.config.weight}g • {item.config.grind} • {item.verdict}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={item.favourite ? 'Unfavourite brew' : 'Favourite brew'}
                        onClick={() => toggleFavourite(item.id)}
                        className={`px-2 py-1 rounded-lg text-sm border transition ${
                          item.favourite
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-amber-300'
                        }`}
                      >
                        {item.favourite ? '★' : '☆'}
                      </button>
                      <button
                        type="button"
                        onClick={() => loadRecipe(item.config)}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-stone-700 hover:bg-stone-600 text-stone-100 font-medium transition"
                      >
                        Load
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* PHASE 1: CONFIGURE */}
            {phase === 'configure' && (
              <motion.div key="config" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div>
                  <label className="text-xs uppercase text-stone-400">Bean Origin</label>
                  <select
                    value={config.bean}
                    onChange={(e) => setConfig({ ...config, bean: e.target.value })}
                    className="w-full mt-1 bg-stone-800 rounded-lg p-2.5 border border-stone-700"
                  >
                    {Object.entries(BEANS).map(([key, b]) => (
                      <option key={key} value={key}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['light', 'medium', 'dark'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setConfig({ ...config, roast: r })}
                      className={`py-2 rounded-lg capitalize text-sm font-medium border ${
                        config.roast === r ? 'bg-amber-500 text-stone-950 border-amber-400' : 'bg-stone-800 border-stone-700'
                      }`}
                    >
                      {r} Roast
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-sm">
                    <span>Dose Weight</span>
                    <span className="font-mono text-amber-400">{config.weight}g</span>
                  </div>
                  <input
                    type="range" min="14" max="22" value={config.weight}
                    onChange={(e) => setConfig({ ...config, weight: Number(e.target.value) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase text-stone-400">Grind Size</label>
                  <select
                    value={config.grind}
                    onChange={(e) => setConfig({ ...config, grind: e.target.value })}
                    className="w-full mt-1 bg-stone-800 rounded-lg p-2.5 border border-stone-700"
                  >
                    <option value="coarse">Coarse (Sea Salt)</option>
                    <option value="medium">Medium (Sand)</option>
                    <option value="medium-fine">Medium-Fine (Table Salt)</option>
                    <option value="fine">Fine (Powdered Sugar)</option>
                  </select>
                </div>

                <button
                  onClick={startBrewing}
                  className="w-full py-3 mt-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition"
                >
                  Start Brewing →
                </button>
              </motion.div>
            )}

            {/* PHASE 2: ANIMATED BREW */}
            {phase === 'brew' && (
              <motion.div key="brew" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-8 space-y-6">
                <p className="text-amber-400 font-medium tracking-wide uppercase text-sm">
                  {brewStage === 0 && `Grinding ${config.weight}g (${config.grind})...`}
                  {brewStage === 1 && `Blooming grounds at ${config.waterTemp}°C...`}
                  {brewStage === 2 && 'Extracting into carafe...'}
                </p>

                {/* Animated Carafe SVG */}
                <svg viewBox="0 0 120 140" className="w-40 h-44 mx-auto">
                  {brewStage >= 1 && (
                    <motion.rect
                      x="58" y="0" width="4" rx="2" fill={brewStage === 1 ? '#93c5fd' : result.liquidColor}
                      initial={{ height: 0 }} animate={{ height: 120 }} transition={{ duration: 0.4 }}
                    />
                  )}
                  <motion.rect
                    x="30" width="60" rx="6" fill={result.liquidColor}
                    initial={{ y: 125, height: 0 }}
                    animate={{ y: brewStage === 2 ? 65 : 115, height: brewStage === 2 ? 60 : 10 }}
                    transition={{ duration: 2, ease: 'easeInOut' }}
                  />
                  <rect x="28" y="45" width="64" height="82" rx="10" fill="none" stroke="#a8a29e" strokeWidth="3" />
                </svg>
              </motion.div>
            )}

            {/* PHASE 3: SUMMARY CARD */}
            {phase === 'summary' && (
              <motion.div key="summary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="border-b border-stone-800 pb-3 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-amber-400">
                      Tasting Notes • Extraction {result.extraction}%
                    </span>
                    <h2 className="text-xl font-bold capitalize">{config.roast} Roast {BEANS[config.bean].name}</h2>
                    <p className="text-sm text-stone-400 mt-1">{BEANS[config.bean].notes.join(' • ')}</p>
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

                {/* Flavor Profile Bars */}
                <div className="space-y-2">
                  {Object.entries(result.stats).map(([label, val]) => (
                    <div key={label} className="text-sm">
                      <div className="flex justify-between capitalize mb-1">
                        <span className="text-stone-300">{label}</span>
                        <span className="font-mono text-stone-400">{val}/10</span>
                      </div>
                      <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }} animate={{ width: `${val * 10}%` }}
                          className="h-full bg-amber-500 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-stone-800/70 p-3 rounded-xl text-sm border border-stone-700">
                  <p className="font-semibold text-amber-300">{result.verdict}</p>
                  <p className="text-stone-300 mt-1">{result.tip}</p>
                </div>

                <button
                  onClick={() => setPhase('configure')}
                  className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 rounded-xl font-medium transition"
                >
                  Brew Another Cup
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
