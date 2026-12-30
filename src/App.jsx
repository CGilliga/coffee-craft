import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { evaluateCoffee } from './utils/brewEngine';
import {
  BAG_CAPACITY,
  MAX_SHELF_BAGS,
  REGIONS,
  generateRegionalBag,
  createInitialPantry
} from './utils/beanCatalog';

const METHODS = {
  v60: {
    name: 'V60 Pour-Over',
    short: 'V60',
    ratio: '1:16',
    tagline: 'Clean & Floral',
    stages: (w, grind, temp) => [
      `Grinding ${w}g (${grind})...`,
      `Blooming grounds at ${temp}°C...`,
      'Extracting into carafe...'
    ]
  },
  espresso: {
    name: 'Espresso',
    short: 'Espresso',
    ratio: '1:2',
    tagline: 'Rich & Syrupy',
    stages: (w, grind, temp) => [
      `Grinding & tamping ${w}g (${grind})...`,
      `Pre-infusing puck at ${temp}°C...`,
      'Pulling 9-bar shot with crema...'
    ]
  },
  'french-press': {
    name: 'French Press',
    short: 'French Press',
    ratio: '1:15',
    tagline: 'Full-Bodied',
    stages: (w, grind, temp) => [
      `Grinding ${w}g (${grind})...`,
      `Steeping immersion at ${temp}°C...`,
      'Pressing mesh plunger...'
    ]
  }
};

function OriginFlag({ country }) {
  switch (country) {
    case 'ethiopia':
      return (
        <svg viewBox="0 0 24 16" aria-label="Ethiopia flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="5.33" y="0" fill="#078930" />
          <rect width="24" height="5.34" y="5.33" fill="#FCDD09" />
          <rect width="24" height="5.33" y="10.67" fill="#DA121A" />
          <circle cx="12" cy="8" r="3.4" fill="#0F47AF" />
          <circle cx="12" cy="8" r="1.4" fill="#FCDD09" />
        </svg>
      );
    case 'colombia':
      return (
        <svg viewBox="0 0 24 16" aria-label="Colombia flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="8" y="0" fill="#FCD116" />
          <rect width="24" height="4" y="8" fill="#003893" />
          <rect width="24" height="4" y="12" fill="#CE1126" />
        </svg>
      );
    case 'sumatra':
      return (
        <svg viewBox="0 0 24 16" aria-label="Indonesia flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="8" y="0" fill="#CE1126" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
        </svg>
      );
    case 'kenya':
      return (
        <svg viewBox="0 0 24 16" aria-label="Kenya flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="4.8" y="0" fill="#111111" />
          <rect width="24" height="1" y="4.8" fill="#FFFFFF" />
          <rect width="24" height="4.4" y="5.8" fill="#BB0000" />
          <rect width="24" height="1" y="10.2" fill="#FFFFFF" />
          <rect width="24" height="4.8" y="11.2" fill="#006600" />
          <ellipse cx="12" cy="8" rx="2.2" ry="4.5" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.7" />
        </svg>
      );
    case 'guatemala':
      return (
        <svg viewBox="0 0 24 16" aria-label="Guatemala flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="8" height="16" x="0" fill="#4997D0" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#4997D0" />
          <circle cx="12" cy="8" r="2" fill="#84A942" />
        </svg>
      );
    case 'costa-rica':
      return (
        <svg viewBox="0 0 24 16" aria-label="Costa Rica flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="2.6" y="0" fill="#002B7F" />
          <rect width="24" height="2.6" y="2.6" fill="#FFFFFF" />
          <rect width="24" height="5.6" y="5.2" fill="#CE1126" />
          <rect width="24" height="2.6" y="10.8" fill="#FFFFFF" />
          <rect width="24" height="2.6" y="13.4" fill="#002B7F" />
        </svg>
      );
    case 'brazil':
      return (
        <svg viewBox="0 0 24 16" aria-label="Brazil flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="16" fill="#009739" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#FEDD00" />
          <circle cx="12" cy="8" r="3" fill="#012169" />
        </svg>
      );
    case 'rwanda':
      return (
        <svg viewBox="0 0 24 16" aria-label="Rwanda flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="24" height="8" y="0" fill="#00A1DE" />
          <rect width="24" height="4" y="8" fill="#FAD201" />
          <rect width="24" height="4" y="12" fill="#20603D" />
          <circle cx="18" cy="4" r="1.5" fill="#FAD201" />
        </svg>
      );
    case 'panama':
      return (
        <svg viewBox="0 0 24 16" aria-label="Panama flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <rect width="12" height="8" x="0" y="0" fill="#FFFFFF" />
          <rect width="12" height="8" x="12" y="0" fill="#DA121A" />
          <rect width="12" height="8" x="0" y="8" fill="#072357" />
          <rect width="12" height="8" x="12" y="8" fill="#FFFFFF" />
          <circle cx="6" cy="4" r="1.4" fill="#072357" />
          <circle cx="18" cy="12" r="1.4" fill="#DA121A" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 16" aria-label="Papua New Guinea flag" className="w-6 h-4 rounded-[3px] shadow-xs border border-stone-300 shrink-0">
          <polygon points="0,0 24,0 24,16" fill="#CE1126" />
          <polygon points="0,0 24,16 0,16" fill="#111111" />
          <polygon points="17,3 18,5 20,5 18.5,6.5 19,8.5 17,7.2 15,8.5 15.5,6.5 14,5 16,5" fill="#FCD116" />
        </svg>
      );
  }
}

const GRINDS = [
  { value: 'coarse', label: 'Coarse (Sea Salt)', short: 'Coarse', dotSize: 'w-2.5 h-2.5', bestFor: 'French Press' },
  { value: 'medium', label: 'Medium (Sand)', short: 'Medium', dotSize: 'w-2 h-2', bestFor: 'Drip / AeroPress' },
  { value: 'medium-fine', label: 'Medium-Fine (Table Salt)', short: 'Med-Fine', dotSize: 'w-1.5 h-1.5', bestFor: 'V60 Pour-Over' },
  { value: 'fine', label: 'Fine (Powdered Sugar)', short: 'Fine', dotSize: 'w-1 h-1', bestFor: 'Espresso' }
];

const TEMP_PRESETS = [
  { temp: 88, label: '88°C Dark' },
  { temp: 93, label: '93°C Med' },
  { temp: 96, label: '96°C Light' }
];

const STORAGE_KEY = 'coffee-craft-history';
const PANTRY_KEY = 'coffee-craft-pantry-v2';
const HOF_KEY = 'coffee-craft-hall-of-fame';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [phase, setPhase] = useState('configure'); // 'configure' | 'brew' | 'summary'
  const [brewStage, setBrewStage] = useState(0);    // 0: Prep/Grind, 1: Bloom/Steep, 2: Extract/Plunge

  const [pantry, setPantry] = useState(() => {
    const saved = loadJson(PANTRY_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : createInitialPantry();
  });
  const [selectedBagId, setSelectedBagId] = useState(() => {
    const saved = loadJson(PANTRY_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved[0].id : 'starter-ethiopia';
  });
  const [hallOfFame, setHallOfFame] = useState(() => loadJson(HOF_KEY, []));
  const [history, setHistory] = useState(() => loadJson(STORAGE_KEY, []));

  // Active drawer: 'worktop' | 'history' | 'hof' | 'stock'
  const [drawer, setDrawer] = useState('worktop');
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  // Regional restocker state
  const [stockRegion, setStockRegion] = useState('east-africa');
  const [stockCountry, setStockCountry] = useState('ethiopia');
  const [lastStockedBag, setLastStockedBag] = useState(null);

  const activeBag = pantry.find((b) => b.id === selectedBagId) || pantry[0] || null;
  const shelfBags = pantry.filter((b) => b.id !== activeBag?.id);

  const [config, setConfig] = useState({
    method: 'v60',
    roast: 'light',
    weight: 18,
    grind: 'medium-fine',
    waterTemp: 93
  });

  const [currentBrewId, setCurrentBrewId] = useState(null);

  const evalInput = {
    ...config,
    bean: activeBag?.countryKey || 'ethiopia'
  };
  const result = evaluateCoffee(evalInput);
  const activeMethod = METHODS[config.method] || METHODS.v60;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry));
    } catch {
      // Ignore storage quota errors
    }
  }, [pantry]);

  useEffect(() => {
    try {
      localStorage.setItem(HOF_KEY, JSON.stringify(hallOfFame));
    } catch {
      // Ignore storage quota errors
    }
  }, [hallOfFame]);

  const handleSelectRegion = (regionKey) => {
    setStockRegion(regionKey);
    const firstCountry = Object.keys(REGIONS[regionKey].countries)[0];
    setStockCountry(firstCountry);
    setLastStockedBag(null);
  };

  const handleGenerateBagToShelf = () => {
    if (pantry.length >= MAX_SHELF_BAGS + 1) return;
    const newBag = generateRegionalBag(stockRegion, stockCountry);
    setPantry((prev) => [...prev, newBag]);
    setLastStockedBag(newBag);
    if (!activeBag) {
      setSelectedBagId(newBag.id);
    }
  };

  const retireActiveBag = (destination) => {
    if (!activeBag) return;
    if (destination === 'hof') {
      const avgYield =
        activeBag.yieldHistory.length > 0
          ? (
              activeBag.yieldHistory.reduce((sum, y) => sum + y, 0) /
              activeBag.yieldHistory.length
            ).toFixed(1)
          : '20.0';
      const archived = {
        ...activeBag,
        retiredAt: new Date().toLocaleDateString(),
        avgYield
      };
      setHallOfFame((prev) => [archived, ...prev]);
    }

    const remaining = pantry.filter((b) => b.id !== activeBag.id);
    setPantry(remaining);
    setSelectedBagId(remaining[0]?.id || null);
    if (phase === 'summary') {
      setPhase('configure');
    }
  };

  const hasEnoughBeans = activeBag && activeBag.gramsLeft >= config.weight;
  const isBagDepleted = activeBag && activeBag.gramsLeft < 14;

  const startBrewing = () => {
    if (!hasEnoughBeans) return;
    setBrewStage(0);
    setDrawer('worktop');
    setPhase('brew');
  };

  useEffect(() => {
    if (phase !== 'brew' || !activeBag) return;
    const t1 = setTimeout(() => setBrewStage(1), 1800);
    const t2 = setTimeout(() => setBrewStage(2), 3600);
    const t3 = setTimeout(() => {
      const id = Date.now().toString();
      const entry = {
        id,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bagName: activeBag.name,
        countryKey: activeBag.countryKey,
        config: { ...config, bean: activeBag.countryKey },
        extraction: result.extraction,
        extractionYield: result.extractionYield,
        verdict: result.verdict,
        favourite: false
      };

      setPantry((prev) =>
        prev.map((bag) =>
          bag.id === activeBag.id
            ? {
                ...bag,
                gramsLeft: Math.max(0, bag.gramsLeft - config.weight),
                brewsCount: (bag.brewsCount || 0) + 1,
                yieldHistory: [...(bag.yieldHistory || []), result.extractionYield]
              }
            : bag
        )
      );

      setHistory((prev) => [entry, ...prev]);
      setCurrentBrewId(id);
      setPhase('summary');
    }, 6000);

    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [phase, activeBag, config, result.extraction, result.extractionYield, result.verdict]);

  const toggleFavourite = (id) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, favourite: !item.favourite } : item))
    );
  };

  const loadRecipe = (savedConfig) => {
    setConfig({
      method: savedConfig.method || 'v60',
      roast: savedConfig.roast || 'light',
      weight: savedConfig.weight || 18,
      grind: savedConfig.grind || 'medium-fine',
      waterTemp: savedConfig.waterTemp || 93
    });
    const matchingBag = pantry.find((b) => b.countryKey === savedConfig.bean && b.gramsLeft >= (savedConfig.weight || 18));
    if (matchingBag) {
      setSelectedBagId(matchingBag.id);
    }
    setDrawer('worktop');
    setPhase('configure');
  };

  const currentBrew = history.find((item) => item.id === currentBrewId);
  const visibleHistory = onlyFavourites ? history.filter((item) => item.favourite) : history;
  const activeGrind = GRINDS.find((g) => g.value === config.grind) || GRINDS[2];
  const tempPercent = ((config.waterTemp - 85) / (96 - 85)) * 100;
  const stageLabels = activeMethod.stages(config.weight, config.grind, config.waterTemp);

  return (
    <div
      className="min-h-screen text-stone-900 flex items-center justify-center p-4 sm:p-6"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, #fffbf5 0%, #f3eadc 55%, #e5d7c3 100%)'
      }}
    >
      {/* Kitchen Room Frame */}
      <div className="w-full max-w-4xl rounded-3xl border border-stone-300/90 bg-white/95 shadow-[0_20px_60px_rgba(120,85,50,0.14)] overflow-hidden">
        
        {/* Overhead Kitchen Backsplash Header */}
        <div className="px-6 py-4 bg-amber-50/90 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_#f59e0b]" />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-amber-800">Brew Lab</h1>
              <p className="text-[11px] uppercase tracking-widest text-stone-500">
                Shelf & Countertop Roastery
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawer(drawer === 'stock' ? 'worktop' : 'stock')}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition ${
                drawer === 'stock'
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950'
              }`}
            >
              + Stock Shelf ({pantry.length}/{MAX_SHELF_BAGS + 1})
            </button>

            <button
              type="button"
              onClick={() => setDrawer(drawer === 'hof' ? 'worktop' : 'hof')}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition ${
                drawer === 'hof'
                  ? 'bg-stone-900 text-amber-300 border-stone-900'
                  : 'bg-white hover:bg-stone-100 border-stone-300 text-stone-800'
              }`}
            >
              Hall of Fame ({hallOfFame.length})
            </button>

            <button
              type="button"
              onClick={() => setDrawer(drawer === 'history' ? 'worktop' : 'history')}
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition ${
                drawer === 'history'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white hover:bg-stone-100 border-stone-300 text-stone-800'
              }`}
            >
              {drawer === 'history' ? 'Back to Worktop' : `History (${history.length})`}
            </button>
          </div>
        </div>

        {/* DRAWER 1: REGIONAL ROASTERY SUPPLIER (STOCK SHELF) */}
        {drawer === 'stock' && (
          <div className="p-6 space-y-5 bg-amber-50/30">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Stock Your Coffee Shelf</h2>
                <p className="text-xs text-stone-600">
                  Pick a growing region and country to order a freshly roasted 250g single-origin lot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawer('worktop')}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-900 text-white"
              >
                Done
              </button>
            </div>

            {/* Step A: Pick Region */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                1. Choose Coffee Region
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2">
                {Object.entries(REGIONS).map(([rKey, reg]) => {
                  const active = stockRegion === rKey;
                  return (
                    <button
                      key={rKey}
                      type="button"
                      onClick={() => handleSelectRegion(rKey)}
                      className={`p-3 rounded-2xl border text-left transition ${
                        active
                          ? 'bg-amber-100/80 border-amber-500 text-amber-950 ring-1 ring-amber-400'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      <p className="font-bold text-sm">{reg.name}</p>
                      <p className="text-[11px] text-stone-600 mt-1">{reg.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step B: Pick Country Within Region */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                2. Choose Country in {REGIONS[stockRegion].name}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-2">
                {Object.entries(REGIONS[stockRegion].countries).map(([cKey, c]) => {
                  const active = stockCountry === cKey;
                  return (
                    <button
                      key={cKey}
                      type="button"
                      onClick={() => {
                        setStockCountry(cKey);
                        setLastStockedBag(null);
                      }}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 transition ${
                        active
                          ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                          : 'bg-white border-stone-200 text-stone-800 hover:border-stone-300'
                      }`}
                    >
                      <OriginFlag country={cKey} />
                      <div>
                        <p className="font-bold text-xs leading-tight">{c.countryName}</p>
                        <p className={`text-[10px] mt-0.5 ${active ? 'text-amber-300' : 'text-stone-500'}`}>
                          {c.notePool.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step C: Generate Random Lot Bag */}
            <div className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Roaster Surprise Lot • {REGIONS[stockRegion].countries[stockCountry]?.countryName}
                </p>
                <p className="text-xs text-stone-600 mt-0.5">
                  Generates a 250g pouch with authentic farm micro-region, elevation, process & tasting notes.
                </p>
              </div>

              {pantry.length >= MAX_SHELF_BAGS + 1 ? (
                <span className="text-xs font-semibold px-3 py-2 rounded-xl bg-stone-100 text-stone-600 border border-stone-200 shrink-0">
                  Shelf Full ({MAX_SHELF_BAGS + 1} bags max)
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateBagToShelf}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-xs shrink-0 transition"
                >
                  Roast & Add Bag to Shelf (250g)
                </button>
              )}
            </div>

            {lastStockedBag && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <OriginFlag country={lastStockedBag.countryKey} />
                  <div>
                    <p className="text-xs font-bold text-emerald-950">
                      Added to Shelf: {lastStockedBag.name} ({lastStockedBag.lotTag})
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      {lastStockedBag.elevation} • {lastStockedBag.process} •{' '}
                      {lastStockedBag.notes.join(' • ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBagId(lastStockedBag.id);
                    setDrawer('worktop');
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-600 shrink-0"
                >
                  Bring to Counter
                </button>
              </div>
            )}
          </div>
        )}

        {/* DRAWER 2: HALL OF FAME (RETIRED MEMORABLE BAGS) */}
        {drawer === 'hof' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Roastery Hall of Fame</h2>
                <p className="text-xs text-stone-600">
                  Finished coffee pouches you chose to enshrine after their final cup.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawer('worktop')}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-900 text-white"
              >
                Back to Worktop
              </button>
            </div>

            {hallOfFame.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-10">
                No bags in the Hall of Fame yet. Finish a 250g pouch on the counter and enshrine it here!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-h-96 overflow-y-auto pr-1">
                {hallOfFame.map((bag, idx) => (
                  <div
                    key={`${bag.id}-${idx}`}
                    className={`rounded-2xl p-3 border bg-gradient-to-b ${bag.bagColor} shadow-sm`}
                  >
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/30 text-white">
                      <span className="text-[9px] font-mono font-bold uppercase">
                        ★ Hall of Fame
                      </span>
                      <span className="text-[9px] font-mono">{bag.brewsCount} Brews</span>
                    </div>
                    <div className="rounded-xl p-2.5 bg-white text-stone-900">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-bold uppercase text-amber-800">
                          Avg {bag.avgYield}% Yield
                        </span>
                        <OriginFlag country={bag.countryKey} />
                      </div>
                      <p className="font-extrabold text-xs">{bag.name}</p>
                      <p className="text-[10px] text-stone-500 mt-0.5">
                        {bag.elevation} • {bag.process}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2 pt-1.5 border-t border-stone-200">
                        {bag.notes.map((n) => (
                          <span
                            key={n}
                            className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DRAWER 3: BREW HISTORY LOGBOOK */}
        {drawer === 'history' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyFavourites(false)}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${
                    !onlyFavourites
                      ? 'bg-amber-500 text-white border-amber-600 font-semibold'
                      : 'bg-stone-100 border-stone-300 text-stone-700'
                  }`}
                >
                  All ({history.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyFavourites(true)}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${
                    onlyFavourites
                      ? 'bg-amber-500 text-white border-amber-600 font-semibold'
                      : 'bg-stone-100 border-stone-300 text-stone-700'
                  }`}
                >
                  Favourites ({history.filter((h) => h.favourite).length})
                </button>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs text-stone-500 hover:text-red-600 font-medium transition"
                >
                  Clear Log
                </button>
              )}
            </div>

            {visibleHistory.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-10">
                {onlyFavourites
                  ? 'No favourite brews yet. Star a tasting card to save it here.'
                  : 'Your barista logbook is empty. Brew a cup on the worktop!'}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {visibleHistory.map((item) => {
                  const itemYield = item.extractionYield ?? (16 + (item.extraction / 100) * 8).toFixed(1);
                  const itemMethod = METHODS[item.config.method || 'v60']?.short || 'V60';
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-sm text-stone-900 capitalize truncate">
                            {item.config.roast} {item.bagName || item.config.bean}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-stone-200 text-stone-800">
                            {itemMethod}
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            {itemYield}% Yield
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            Idx {item.extraction}/100
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 mt-1">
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
                              ? 'bg-amber-100 border-amber-400 text-amber-700'
                              : 'bg-white border-stone-300 text-stone-500 hover:text-amber-600'
                          }`}
                        >
                          {item.favourite ? '★' : '☆'}
                        </button>
                        <button
                          type="button"
                          onClick={() => loadRecipe(item.config)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-medium transition"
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
        )}

        {/* MAIN VIEW: UPPER COFFEE SHELF + LOWER KITCHEN COUNTER */}
        {drawer === 'worktop' && (
          <div className="divide-y-4 divide-amber-900/20">
            
            {/* UPPER WALL SHELF: UNSELECTED COFFEES */}
            <div className="px-6 pt-4 pb-3 bg-gradient-to-b from-amber-100/55 to-amber-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                  Upper Wall Shelf • Unselected Coffees ({shelfBags.length})
                </span>
                <span className="text-[11px] text-stone-500">
                  Click a bag on the shelf to bring it down to the counter
                </span>
              </div>

              {shelfBags.length === 0 ? (
                <div className="rounded-xl border border-dashed border-amber-900/25 py-3 px-4 flex items-center justify-between bg-white/60">
                  <span className="text-xs text-stone-600">
                    Your upper shelf has no reserve bags right now.
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawer('stock')}
                    className="text-xs font-bold text-amber-800 hover:underline"
                  >
                    + Order by Region
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                  {shelfBags.map((bag) => {
                    const fillPct = Math.round((bag.gramsLeft / BAG_CAPACITY) * 100);
                    return (
                      <button
                        key={bag.id}
                        type="button"
                        onClick={() => {
                          setSelectedBagId(bag.id);
                          setPhase('configure');
                        }}
                        className={`group text-left rounded-t-lg rounded-b-xl pt-1.5 pb-2 px-2 border transition-all bg-gradient-to-b ${bag.bagColor} opacity-90 hover:opacity-100 hover:-translate-y-1 shadow-xs`}
                      >
                        <div className="flex items-center justify-between text-[8px] font-mono text-white/95 font-bold pb-1 mb-1 border-b border-dashed border-white/35">
                          <span>{bag.lotTag}</span>
                          <span>{bag.gramsLeft}g</span>
                        </div>
                        <div className="h-1 w-full bg-black/30 rounded-full overflow-hidden mb-1.5">
                          <div className="h-full bg-white" style={{ width: `${fillPct}%` }} />
                        </div>
                        <div className="rounded-lg p-1.5 bg-white text-stone-900">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[7px] font-bold uppercase text-stone-500 truncate">
                              {bag.countryName}
                            </span>
                            <OriginFlag country={bag.countryKey} />
                          </div>
                          <p className="font-extrabold text-[10px] leading-tight line-clamp-2 min-h-[1.5rem]">
                            {bag.name}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Solid Oak Wall Shelf Ledge */}
              <div className="mt-2.5 h-2.5 rounded-full bg-gradient-to-r from-amber-800/45 via-amber-700/60 to-amber-800/45 shadow-inner" />
            </div>

            {/* FOREFRONT KITCHEN COUNTER */}
            <div className="p-6 bg-white">
              <AnimatePresence mode="wait">
                {/* PHASE 1: COUNTERTOP BREWING STATIONS */}
                {phase === 'configure' && (
                  <motion.div
                    key="config"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                  >
                    {/* FOREFRONT ACTIVE COFFEE BAG ON COUNTER + BREW METHOD */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                      {/* Forefront Selected Coffee Bag */}
                      <div className="md:col-span-5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1.5">
                          Active Bag on Counter
                        </span>

                        {!activeBag ? (
                          <div className="rounded-2xl border-2 border-dashed border-stone-300 p-5 text-center space-y-2">
                            <p className="text-xs font-semibold text-stone-600">No coffee bag on the counter.</p>
                            <button
                              type="button"
                              onClick={() => setDrawer('stock')}
                              className="px-3.5 py-2 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold"
                            >
                              + Stock Shelf by Region
                            </button>
                          </div>
                        ) : (
                          <motion.div
                            key={activeBag.id}
                            layoutId={activeBag.id}
                            className={`rounded-t-xl rounded-b-2xl pt-2 pb-3 px-3 border-2 bg-gradient-to-b ${activeBag.bagColor} shadow-[0_14px_28px_rgba(120,85,50,0.22)]`}
                          >
                            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-dashed border-white/40 text-white">
                              <span className="text-[9px] font-mono uppercase tracking-widest font-bold">
                                Brew Lab • {activeBag.lotTag}
                              </span>
                              <span className="text-[10px] font-mono font-extrabold">
                                {activeBag.gramsLeft}g / {BAG_CAPACITY}g
                              </span>
                            </div>

                            <div className="h-1.5 w-full bg-black/30 rounded-full overflow-hidden mb-2">
                              <div
                                className="h-full bg-white transition-all duration-300"
                                style={{ width: `${Math.round((activeBag.gramsLeft / BAG_CAPACITY) * 100)}%` }}
                              />
                            </div>

                            <div className="rounded-xl p-3 bg-white text-stone-900 shadow-xs">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-800">
                                  {activeBag.regionName} • {activeBag.countryName}
                                </span>
                                <OriginFlag country={activeBag.countryKey} />
                              </div>

                              <h2 className="font-extrabold text-base text-stone-900 leading-snug">
                                {activeBag.name}
                              </h2>
                              <p className="text-[11px] text-stone-600 mt-0.5">
                                {activeBag.elevation} • {activeBag.process}
                              </p>

                              <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-stone-200">
                                {activeBag.notes.map((note) => (
                                  <span
                                    key={note}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded bg-stone-100 text-stone-800 border border-stone-200"
                                  >
                                    {note}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Right Column: Brew Method & Roast Level */}
                      <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              1. Brew Method
                            </span>
                            <span className="text-xs font-medium text-stone-500">{activeMethod.tagline}</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {Object.entries(METHODS).map(([key, m]) => {
                              const selected = config.method === key;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => setConfig({ ...config, method: key })}
                                  className={`py-2.5 px-3 rounded-2xl border text-left transition ${
                                    selected
                                      ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs ring-1 ring-amber-400'
                                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300'
                                  }`}
                                >
                                  <p className="text-xs font-bold leading-tight">{m.name}</p>
                                  <p className="text-[10px] text-stone-500 mt-0.5">Ratio {m.ratio}</p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1.5">
                            Roast Profile
                          </span>
                          <div className="grid grid-cols-3 gap-2">
                            {['light', 'medium', 'dark'].map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setConfig({ ...config, roast: r })}
                                className={`py-2.5 rounded-xl capitalize text-xs font-semibold border transition ${
                                  config.roast === r
                                    ? 'bg-stone-900 text-amber-300 border-stone-900 shadow-xs'
                                    : 'bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200/70'
                                }`}
                              >
                                {r} Roast
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Finished / Low Bag Action Banner (Bin It or Hall of Fame) */}
                        {activeBag && (!hasEnoughBeans || isBagDepleted) && (
                          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3 space-y-2">
                            <p className="text-xs font-bold text-amber-950">
                              {activeBag.gramsLeft === 0
                                ? `${activeBag.name} is empty! What would you like to do with this pouch?`
                                : `Only ${activeBag.gramsLeft}g left in ${activeBag.name} (need ${config.weight}g).`}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => retireActiveBag('hof')}
                                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
                              >
                                ★ Store in Hall of Fame
                              </button>
                              <button
                                type="button"
                                onClick={() => retireActiveBag('bin')}
                                className="px-3 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold transition"
                              >
                                Bin Bag
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* COUNTER STATIONS 2, 3 & 4: GRINDER, DIGITAL SCALE & GOOSENECK KETTLE */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {/* Station 2: Burr Grinder */}
                      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                            2. Grinder
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                            {activeGrind.bestFor}
                          </span>
                        </div>

                        <div className="my-1.5 py-2 px-3 rounded-xl bg-white border border-stone-200 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {[0, 1, 2, 3].map((dot) => (
                              <span
                                key={dot}
                                className={`${activeGrind.dotSize} rounded-full bg-amber-700 inline-block`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-stone-800 font-semibold">
                            {activeGrind.label.split(' (')[1]?.replace(')', '') || activeGrind.short}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 mt-2">
                          {GRINDS.map((g) => (
                            <button
                              key={g.value}
                              type="button"
                              onClick={() => setConfig({ ...config, grind: g.value })}
                              className={`py-1.5 px-1.5 rounded-lg text-[11px] font-semibold border transition ${
                                config.grind === g.value
                                  ? 'bg-amber-100 border-amber-500 text-amber-950'
                                  : 'bg-white border-stone-200 text-stone-600 hover:text-stone-900'
                              }`}
                            >
                              {g.short}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Station 3: Digital Barista Scale */}
                      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                            3. Scale
                          </span>
                          <span className="text-[10px] font-medium text-stone-500">{activeMethod.ratio}</span>
                        </div>

                        <div className="flex flex-col items-center my-1">
                          <div className="w-16 h-9 rounded-b-xl border-2 border-t-0 border-stone-400 bg-white relative overflow-hidden flex items-end justify-center">
                            <div
                              className="w-full bg-amber-700/85 transition-all duration-200"
                              style={{ height: `${((config.weight - 12) / 12) * 100}%` }}
                            />
                          </div>
                          <div className="w-24 h-1.5 rounded-t bg-stone-400 mt-0.5" />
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
                          className="w-full accent-amber-600 mt-2"
                        />
                      </div>

                      {/* Station 4: Variable-Temp Gooseneck Kettle */}
                      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                            4. Kettle
                          </span>
                          <span className="text-[10px] font-medium text-rose-600">85–96°C</span>
                        </div>

                        <div className="my-1 rounded-xl bg-white border border-stone-200 p-2.5">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Target</span>
                            <span className="font-mono text-lg font-bold text-rose-600">
                              {config.waterTemp}°C
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden mt-1.5">
                            <div
                              className="h-full bg-gradient-to-r from-sky-500 via-amber-500 to-rose-600 transition-all duration-200"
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
                              className={`py-1 rounded text-[10px] font-semibold border transition ${
                                config.waterTemp === p.temp
                                  ? 'bg-rose-100 border-rose-500 text-rose-900'
                                  : 'bg-white border-stone-200 text-stone-600 hover:text-stone-900'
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
                          className="w-full accent-rose-600 mt-2"
                        />
                      </div>
                    </div>

                    {/* Brew Trigger Bar */}
                    <button
                      type="button"
                      disabled={!hasEnoughBeans}
                      onClick={startBrewing}
                      className={`w-full py-3.5 font-bold rounded-2xl transition ${
                        hasEnoughBeans
                          ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Start Brewing →
                    </button>
                  </motion.div>
                )}

                {/* PHASE 2: CUSTOM BREW VESSEL SVGS ON COUNTER */}
                {phase === 'brew' && (
                  <motion.div
                    key="brew"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-6 space-y-5"
                  >
                    <p className="text-amber-800 font-bold tracking-wide uppercase text-sm">
                      {stageLabels[brewStage]}
                    </p>

                    {/* 1. V60 POUR-OVER SVG */}
                    {config.method === 'v60' && (
                      <svg viewBox="0 0 140 160" className="w-44 h-48 mx-auto">
                        {brewStage >= 1 && (
                          <motion.rect
                            x="68"
                            y="0"
                            width="4"
                            rx="2"
                            fill={brewStage === 1 ? '#38bdf8' : result.liquidColor}
                            initial={{ height: 0 }}
                            animate={{ height: 135 }}
                            transition={{ duration: 0.4 }}
                          />
                        )}
                        <polygon
                          points="42,24 98,24 80,56 60,56"
                          fill="#f5f5f4"
                          stroke="#57534e"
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
                          stroke="#57534e"
                          strokeWidth="3"
                        />
                        <rect x="20" y="144" width="100" height="6" rx="3" fill="#92400e" />
                      </svg>
                    )}

                    {/* 2. ESPRESSO PORTAFILTER & DEMITASSE CUP SVG */}
                    {config.method === 'espresso' && (
                      <svg viewBox="0 0 140 160" className="w-44 h-48 mx-auto">
                        <rect x="34" y="12" width="72" height="18" rx="4" fill="#d6d3d1" stroke="#57534e" strokeWidth="2" />
                        <rect x="46" y="30" width="48" height="14" rx="4" fill="#57534e" stroke="#292524" strokeWidth="2" />
                        <rect x="94" y="34" width="38" height="6" rx="3" fill="#92400e" />
                        <line x1="60" y1="44" x2="58" y2="52" stroke="#57534e" strokeWidth="2.5" />
                        <line x1="80" y1="44" x2="82" y2="52" stroke="#57534e" strokeWidth="2.5" />

                        {brewStage >= 1 && (
                          <>
                            <motion.rect
                              x="57"
                              y="52"
                              width="2.5"
                              fill="#b45309"
                              initial={{ height: 0 }}
                              animate={{ height: 74 }}
                              transition={{ duration: 0.4 }}
                            />
                            <motion.rect
                              x="80.5"
                              y="52"
                              width="2.5"
                              fill="#b45309"
                              initial={{ height: 0 }}
                              animate={{ height: 74 }}
                              transition={{ duration: 0.4 }}
                            />
                          </>
                        )}

                        <motion.rect
                          x="47"
                          width="46"
                          rx="6"
                          fill={result.liquidColor}
                          initial={{ y: 128, height: 0 }}
                          animate={{
                            y: brewStage === 2 ? 96 : 120,
                            height: brewStage === 2 ? 32 : 8
                          }}
                          transition={{ duration: 2, ease: 'easeInOut' }}
                        />
                        {brewStage === 2 && (
                          <motion.rect
                            x="47"
                            y="93"
                            width="46"
                            height="5"
                            rx="2"
                            fill="#f59e0b"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                          />
                        )}

                        <path
                          d="M 45 84 L 95 84 L 91 124 Q 90 130 82 130 L 58 130 Q 50 130 49 124 Z"
                          fill="none"
                          stroke="#44403c"
                          strokeWidth="3"
                        />
                        <path
                          d="M 94 92 Q 108 92 108 104 Q 108 116 92 116"
                          fill="none"
                          stroke="#44403c"
                          strokeWidth="3"
                        />
                        <rect x="24" y="134" width="92" height="8" rx="3" fill="#78716c" />
                      </svg>
                    )}

                    {/* 3. FRENCH PRESS IMMERSION & PLUNGER SVG */}
                    {config.method === 'french-press' && (
                      <svg viewBox="0 0 140 160" className="w-44 h-48 mx-auto">
                        <motion.rect
                          x="42"
                          width="56"
                          rx="4"
                          fill={result.liquidColor}
                          initial={{ y: 138, height: 0 }}
                          animate={{
                            y: brewStage >= 1 ? 58 : 124,
                            height: brewStage >= 1 ? 80 : 14
                          }}
                          transition={{ duration: 1.4, ease: 'easeInOut' }}
                        />

                        <motion.g
                          initial={{ y: 0 }}
                          animate={{ y: brewStage === 2 ? 64 : 0 }}
                          transition={{ duration: 1.8, ease: 'easeInOut' }}
                        >
                          <circle cx="70" cy="14" r="6" fill="#d97706" />
                          <line x1="70" y1="20" x2="70" y2="54" stroke="#57534e" strokeWidth="3" />
                          <rect x="44" y="54" width="52" height="5" rx="2" fill="#78716c" />
                        </motion.g>

                        <rect x="38" y="34" width="64" height="7" rx="3" fill="#78716c" />
                        <rect
                          x="40"
                          y="41"
                          width="60"
                          height="99"
                          rx="8"
                          fill="none"
                          stroke="#57534e"
                          strokeWidth="3"
                        />
                        <path
                          d="M 100 56 L 114 56 Q 118 56 118 62 L 118 118 Q 118 124 114 124 L 100 124"
                          fill="none"
                          stroke="#57534e"
                          strokeWidth="3"
                        />
                        <rect x="26" y="142" width="88" height="6" rx="3" fill="#92400e" />
                      </svg>
                    )}
                  </motion.div>
                )}

                {/* PHASE 3: BARISTA TASTING TICKET ON COUNTER */}
                {phase === 'summary' && activeBag && (
                  <motion.div
                    key="summary"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="border-b border-stone-200 pb-3 flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                          Tasting Notes • {activeMethod.name} • {config.waterTemp}°C • {activeBag.gramsLeft}g left in bag
                        </span>
                        <h2 className="text-xl font-bold text-stone-900 capitalize">
                          {config.roast} Roast {activeBag.name}
                        </h2>
                        <p className="text-sm text-stone-600 mt-1">
                          {activeBag.notes.join(' • ')}
                        </p>
                      </div>

                      {currentBrew && (
                        <button
                          type="button"
                          onClick={() => toggleFavourite(currentBrew.id)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition shrink-0 ${
                            currentBrew.favourite
                              ? 'bg-amber-100 border-amber-500 text-amber-800'
                              : 'bg-stone-100 border-stone-300 text-stone-700 hover:border-amber-500'
                          }`}
                        >
                          {currentBrew.favourite ? '★ Saved' : '☆ Save'}
                        </button>
                      )}
                    </div>

                    {/* Dual Extraction Metrics Readout */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                            Extraction Yield
                          </span>
                          <span className="text-[10px] text-emerald-700 font-semibold">18–22% Ideal</span>
                        </div>
                        <p className="font-mono text-2xl font-bold text-emerald-800 mt-1">
                          {result.extractionYield}%
                        </p>
                      </div>

                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                            Balance Index
                          </span>
                          <span className="text-[10px] text-amber-800 font-semibold">50 Sweet Spot</span>
                        </div>
                        <p className="font-mono text-2xl font-bold text-amber-900 mt-1">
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
                            <span className="text-stone-700 font-medium">{label}</span>
                            <span className="font-mono text-stone-500">{val}/10</span>
                          </div>
                          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${val * 10}%` }}
                              className="h-full bg-amber-500 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-amber-50/80 p-3.5 rounded-2xl text-sm border border-amber-200">
                      <p className="font-bold text-amber-900">{result.verdict}</p>
                      <p className="text-stone-700 mt-1">{result.tip}</p>
                    </div>

                    {/* Empty Bag Prompt on Tasting Ticket OR Brew Another Cup */}
                    {activeBag.gramsLeft < 14 ? (
                      <div className="rounded-2xl bg-amber-100/80 border border-amber-300 p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <p className="text-xs font-bold text-amber-950">
                          You finished this bag ({activeBag.gramsLeft}g left)! Enshrine it in the Hall of Fame or bin it?
                        </p>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => retireActiveBag('hof')}
                            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
                          >
                            ★ Hall of Fame
                          </button>
                          <button
                            type="button"
                            onClick={() => retireActiveBag('bin')}
                            className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold transition"
                          >
                            Bin Bag
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPhase('configure')}
                        className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl font-semibold transition"
                      >
                        Brew Another Cup
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
