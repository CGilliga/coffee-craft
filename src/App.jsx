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

const GRINDS = [
  { value: 'coarse', label: 'Coarse' },
  { value: 'medium', label: 'Medium' },
  { value: 'medium-fine', label: 'Med-Fine' },
  { value: 'fine', label: 'Fine' }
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

function BrassShelfBag({ bag, onSelect }) {
  const fillPct = Math.max(0, Math.min(100, Math.round((bag.gramsLeft / BAG_CAPACITY) * 100)));
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group w-20 sm:w-24 text-left rounded-t-sm rounded-b-lg border bg-gradient-to-b ${bag.bagColor} p-1.5 shadow-md hover:-translate-y-1 transition-transform focus:outline-none`}
    >
      <div className="flex items-center justify-between text-[8px] font-mono text-white/95 border-b border-dashed border-white/40 pb-0.5 mb-1">
        <span className="truncate">{bag.countryName.split(' ')[0]}</span>
        <span>{bag.gramsLeft}g</span>
      </div>
      <div className="h-1 w-full bg-black/25 rounded-full overflow-hidden mb-1">
        <div className="h-full bg-white" style={{ width: `${fillPct}%` }} />
      </div>
      <div className="rounded-[4px] bg-white/95 text-stone-900 px-1 py-1">
        <p className="text-[9px] font-bold leading-tight line-clamp-2">{bag.name}</p>
      </div>
    </button>
  );
}

function CounterBag({ bag, active }) {
  const fillPct = Math.max(0, Math.min(100, Math.round((bag.gramsLeft / BAG_CAPACITY) * 100)));
  return (
    <div
      className={`w-24 rounded-t-md rounded-b-lg border bg-gradient-to-b ${bag.bagColor} p-1.5 shadow-xl ${
        active ? 'ring-2 ring-amber-300/90' : ''
      }`}
    >
      <div className="flex items-center justify-between text-[9px] font-mono text-white/95 border-b border-dashed border-white/40 pb-1 mb-1">
        <span className="truncate">{bag.lotTag}</span>
        <span>{bag.gramsLeft}g</span>
      </div>
      <div className="h-1 w-full bg-black/25 rounded-full overflow-hidden mb-1.5">
        <div className="h-full bg-white" style={{ width: `${fillPct}%` }} />
      </div>
      <div className="rounded bg-white/95 text-stone-900 p-1.5">
        <p className="text-[11px] font-bold leading-tight">{bag.name}</p>
        <p className="text-[9px] text-stone-500 mt-0.5">{bag.process}</p>
      </div>
    </div>
  );
}

function V60Graphic({ isSelected, isBrewing, activeStage, liquidColor }) {
  const pouring = isBrewing && isSelected && activeStage >= 1;
  const extracted = isBrewing && isSelected && activeStage === 2;
  return (
    <svg viewBox="0 0 64 80" className="w-11 h-14 drop-shadow">
      {pouring && (
        <motion.rect
          x="31"
          y="4"
          width="2"
          fill="#38bdf8"
          initial={{ height: 0 }}
          animate={{ height: 48 }}
          transition={{ duration: 0.35 }}
        />
      )}
      <polygon points="12,14 52,14 40,36 24,36" fill="#fafaf9" stroke="#d6d3d1" strokeWidth="2" />
      <rect x="14" y="40" width="36" height="32" rx="6" fill="none" stroke="#d6d3d1" strokeWidth="2" />
      <motion.rect
        x="16"
        width="32"
        rx="4"
        fill={liquidColor}
        initial={{ y: 70, height: 0 }}
        animate={extracted ? { y: 52, height: 18 } : { y: 63, height: 7 }}
        transition={{ duration: 1.2 }}
      />
    </svg>
  );
}

function FrenchPressGraphic({ isSelected, isBrewing, activeStage, liquidColor }) {
  const steeped = isBrewing && isSelected && activeStage >= 1;
  const pressed = isBrewing && isSelected && activeStage === 2;
  return (
    <svg viewBox="0 0 64 80" className="w-11 h-14 drop-shadow">
      <rect x="14" y="20" width="34" height="52" rx="5" fill="none" stroke="#d6d3d1" strokeWidth="2" />
      <path d="M48 30 H55 Q58 30 58 34 V60 Q58 64 55 64 H48" fill="none" stroke="#d6d3d1" strokeWidth="2" />
      <motion.rect
        x="16"
        width="30"
        rx="4"
        fill={liquidColor}
        initial={{ y: 70, height: 0 }}
        animate={steeped ? { y: 36, height: 34 } : { y: 58, height: 12 }}
        transition={{ duration: 1.2 }}
      />
      <motion.g
        animate={pressed ? { y: 22 } : { y: 0 }}
        transition={{ duration: 1.2 }}
      >
        <circle cx="31" cy="8" r="3.5" fill="#d97706" />
        <line x1="31" y1="11.5" x2="31" y2="32" stroke="#e7e5e4" strokeWidth="2" />
        <line x1="17" y1="32" x2="45" y2="32" stroke="#e7e5e4" strokeWidth="2.5" />
      </motion.g>
    </svg>
  );
}

function CoffeeScoopGraphic({ weight }) {
  const beanDots = Math.max(2, Math.min(6, Math.round((weight - 12) / 2)));
  return (
    <svg viewBox="0 0 64 28" className="w-12 h-5 shrink-0" aria-hidden="true">
      <rect x="2" y="11" width="22" height="5" rx="2.5" fill="#d6c7b2" stroke="#57534e" strokeWidth="1.5" />
      <ellipse cx="42" cy="14" rx="18" ry="9" fill="#44403c" stroke="#a8a29e" strokeWidth="1.5" />
      {Array.from({ length: beanDots }).map((_, i) => (
        <ellipse
          key={i}
          cx={34 + i * 3.2}
          cy={13 + (i % 2 === 0 ? -1.5 : 1.5)}
          rx="2.3"
          ry="1.5"
          fill="#78350f"
          transform={`rotate(${i * 25} ${34 + i * 3.2} 13)`}
        />
      ))}
    </svg>
  );
}

function WhiteMugGraphic({ isBrewing, activeStage, liquidColor }) {
  const filled = isBrewing && activeStage === 2;
  return (
    <div className="shrink-0 flex flex-col items-center pb-1">
      <svg viewBox="0 0 64 64" className="w-12 h-12 drop-shadow" aria-label="Plain white mug">
        <path d="M46 22 H54 Q59 22 59 28 V42 Q59 48 54 48 H46" fill="none" stroke="#e7e5e4" strokeWidth="4" />
        <rect x="10" y="16" width="36" height="38" rx="6" fill="#fafaf9" stroke="#d6d3d1" strokeWidth="2" />
        <motion.rect
          x="13"
          width="30"
          rx="4"
          fill={liquidColor}
          initial={{ y: 51, height: 0 }}
          animate={filled ? { y: 27, height: 24 } : { y: 47, height: 4 }}
          transition={{ duration: 1.1 }}
        />
      </svg>
      <span className="text-[9px] text-stone-400 mt-0.5">Mug</span>
    </div>
  );
}

function EspressoHeroMachine({ grind, isBrewing, activeStage, isSelected, onCycleGrind, onSelect }) {
  const idx = GRINDS.findIndex((g) => g.value === grind);
  const safeIdx = idx >= 0 ? idx : 0;
  const dialAngle = -45 + safeIdx * 30;
  const grinding = isBrewing && activeStage === 0;
  const extracting = isBrewing && isSelected && activeStage >= 1;

  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative transition ${isSelected ? 'drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]' : 'opacity-90 hover:opacity-100'}`}
      >
        <motion.svg
          viewBox="0 0 170 185"
          className="w-28 h-32 drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)]"
          animate={grinding ? { x: [-1.5, 1.5, -1.5, 0] } : { x: 0 }}
          transition={grinding ? { repeat: Infinity, duration: 0.18 } : { duration: 0.2 }}
        >
          {/* Hopper */}
          <path d="M46 10 H104 L94 36 H56 Z" fill="#2c2927" stroke="#9ca3af" strokeWidth="2" />
          {/* Brushed steel chassis (click to select espresso) */}
          <rect
            x="24"
            y="36"
            width="122"
            height="114"
            rx="14"
            fill="#b8bcc0"
            stroke="#52525b"
            strokeWidth="2.5"
            onClick={onSelect}
            className="cursor-pointer"
          />
          <rect
            x="34"
            y="46"
            width="102"
            height="36"
            rx="6"
            fill="#1c1917"
            onClick={onSelect}
            className="cursor-pointer"
          />
          <text
            x="85"
            y="69"
            textAnchor="middle"
            fill="#e7e5e4"
            fontSize="11"
            fontFamily="monospace"
            onClick={onSelect}
            className="cursor-pointer select-none"
          >
            {GRINDS[safeIdx]?.label.toUpperCase()}
          </text>

          {/* Grind toggle dial directly on the machine graphic */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Grind toggle, current ${grind}. Click to change.`}
            onClick={(e) => {
              e.stopPropagation();
              onCycleGrind();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onCycleGrind();
              }
            }}
            className="cursor-pointer group"
          >
            <title>{`Grind: ${GRINDS[safeIdx]?.label} (click to toggle)`}</title>
            <circle
              cx="45"
              cy="124"
              r="15"
              fill="#1c1917"
              stroke="#fbbf24"
              strokeWidth="2"
            />
            <line
              x1="45"
              y1="124"
              x2="45"
              y2="113"
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${dialAngle} 45 124)`}
            />
            <circle cx="45" cy="124" r="2.5" fill="#fef3c7" />
          </g>

          {/* Steam wand */}
          <path d="M136 96 L152 138" stroke="#d4d4d8" strokeWidth="5" strokeLinecap="round" />
          {/* Grouphead & portafilter */}
          <rect x="58" y="92" width="54" height="14" rx="3" fill="#27272a" />
          <rect x="92" y="97" width="38" height="6" rx="2" fill="#18181b" />
          {extracting && (
            <motion.rect
              x="83"
              y="106"
              width="4"
              fill="#d97706"
              initial={{ height: 0 }}
              animate={{ height: 34 }}
            />
          )}
          {/* Drip tray */}
          <rect x="18" y="150" width="134" height="22" rx="4" fill="#9ca3af" stroke="#3f3f46" strokeWidth="2" />
        </motion.svg>
      </div>
    </div>
  );
}











export default function App() {
  const [phase, setPhase] = useState('configure');
  const [brewStage, setBrewStage] = useState(0);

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
  const [drawer, setDrawer] = useState('worktop');
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const [stockRegion, setStockRegion] = useState('east-africa');
  const [stockCountry, setStockCountry] = useState('ethiopia');
  const [lastStockedBag, setLastStockedBag] = useState(null);

  const activeBag = pantry.find((b) => b.id === selectedBagId) || pantry[0] || null;
  const shelfBags = pantry.filter((b) => b.id !== activeBag?.id);

  const [config, setConfig] = useState({
    method: 'espresso',
    roast: 'light',
    weight: 18,
    grind: 'medium-fine',
    waterTemp: 93
  });
  const [currentBrewId, setCurrentBrewId] = useState(null);

  const result = evaluateCoffee({ ...config, bean: activeBag?.countryKey || 'ethiopia' });
  const activeMethod = METHODS[config.method] || METHODS.espresso;
  const hasEnoughBeans = Boolean(activeBag && activeBag.gramsLeft >= config.weight);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch {}
  }, [history]);
  useEffect(() => {
    try { localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry)); } catch {}
  }, [pantry]);
  useEffect(() => {
    try { localStorage.setItem(HOF_KEY, JSON.stringify(hallOfFame)); } catch {}
  }, [hallOfFame]);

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

  const cycleGrind = () => {
    const idx = GRINDS.findIndex((g) => g.value === config.grind);
    setConfig((prev) => ({ ...prev, grind: GRINDS[(idx + 1) % GRINDS.length].value }));
  };

  const stepWeight = (delta) => {
    setConfig((prev) => ({ ...prev, weight: Math.max(14, Math.min(22, prev.weight + delta)) }));
  };

  const retireActiveBag = (destination) => {
    if (!activeBag) return;
    if (destination === 'hof') {
      const avgYield =
        activeBag.yieldHistory.length > 0
          ? (activeBag.yieldHistory.reduce((s, y) => s + y, 0) / activeBag.yieldHistory.length).toFixed(1)
          : '20.0';
      setHallOfFame((prev) => [{ ...activeBag, retiredAt: new Date().toLocaleDateString(), avgYield }, ...prev]);
    }
    const remaining = pantry.filter((b) => b.id !== activeBag.id);
    setPantry(remaining);
    setSelectedBagId(remaining[0]?.id || null);
    setPhase('configure');
  };

  const handleGenerateBagToShelf = () => {
    if (pantry.length >= MAX_SHELF_BAGS + 1) return;
    const newBag = generateRegionalBag(stockRegion, stockCountry);
    setPantry((prev) => [...prev, newBag]);
    setLastStockedBag(newBag);
  };

  const currentBrew = history.find((h) => h.id === currentBrewId);
  const visibleHistory = onlyFavourites ? history.filter((h) => h.favourite) : history;

  return (
    <div
  className="min-h-screen flex flex-col justify-between text-stone-900 overflow-x-hidden px-6 sm:px-16 lg:px-28 pt-5 pb-0"
  style={{
    backgroundImage:
      'linear-gradient(to bottom, #f4f1eb 0%, #eae5dc 68%, #d6cfc3 68%, #c7bfb1 100%)'
  }}
>
  {/* Freestanding coffee cabinet unit framed inside the room */}
  <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-end">
      {/* WALL + BRASS SHELF + TRAILING VINES */}
      <section className="relative bg-gradient-to-b from-[#f8f6f1] to-[#ebe6dc] px-4 sm:px-6 pt-4 pb-5 rounded-t-md border-x border-stone-300/70">
        {/* Trailing ivy/pothos accent on right wall */}
        <svg viewBox="0 0 120 260" className="hidden md:block absolute right-4 top-0 w-24 h-60 pointer-events-none opacity-90">
          <path d="M90 0 Q70 70 95 140 T80 250" fill="none" stroke="#3f6212" strokeWidth="2.5" />
          <ellipse cx="82" cy="45" rx="10" ry="6" fill="#4d7c0f" transform="rotate(-25 82 45)" />
          <ellipse cx="100" cy="85" rx="11" ry="6" fill="#3f6212" transform="rotate(30 100 85)" />
          <ellipse cx="76" cy="130" rx="10" ry="6" fill="#65a30d" transform="rotate(-20 76 130)" />
          <ellipse cx="92" cy="185" rx="11" ry="6" fill="#365314" transform="rotate(20 92 185)" />
        </svg>

        {/* Minimal floating bar header */}
        <header className="relative z-10 max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 mb-5">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">Brew Lab</h1>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setDrawer(drawer === 'stock' ? 'worktop' : 'stock')} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/85 border border-stone-300">
              + Stock ({pantry.length}/{MAX_SHELF_BAGS + 1})
            </button>
            <button type="button" onClick={() => setDrawer(drawer === 'hof' ? 'worktop' : 'hof')} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/85 border border-stone-300">
              Hall of Fame ({hallOfFame.length})
            </button>
            <button type="button" onClick={() => setDrawer(drawer === 'history' ? 'worktop' : 'history')} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-stone-900 text-white">
              {drawer === 'history' ? 'Back to Bar' : `History (${history.length})`}
            </button>
          </div>
        </header>

        {/* BRASS WALL SHELF WITH UNSELECTED BAGS & CERAMICS */}
        <div className="relative z-10 max-w-5xl mx-auto mt-2">
          <div className="flex items-end justify-between gap-2 px-3 min-h-[108px]">
            <div className="flex flex-wrap items-end gap-2">
              {shelfBags.map((bag) => (
                <BrassShelfBag
                  key={bag.id}
                  bag={bag}
                  onSelect={() => {
                    setSelectedBagId(bag.id);
                    setDrawer('worktop');
                    setPhase('configure');
                  }}
                />
              ))}
            </div>
            {/* Ceramic vessels on right end of brass shelf */}
            <div className="hidden sm:flex items-end gap-2 pb-0.5 shrink-0">
              <div className="w-9 h-9 rounded-full bg-stone-300 border border-stone-400 shadow-inner" />
              <div className="w-6 h-10 rounded-t-sm bg-white/90 border border-stone-300" />
              <div className="w-6 h-10 rounded-t-sm bg-white/90 border border-stone-300" />
            </div>
          </div>
          {/* Brushed brass shelf bar */}
          <div className="h-3.5 rounded-xs bg-gradient-to-b from-[#e6cf8b] via-[#c5a04d] to-[#8c6b26] shadow-[0_8px_16px_rgba(0,0,0,0.2)] border-t border-[#fff0bd]" />
        </div>
      </section>

      {/* DARK SOAPSTONE COUNTERTOP + BRASS TAPS + APPLIANCES */}
      <main className="relative bg-gradient-to-b from-[#1f2327] via-[#171a1d] to-[#111315] text-stone-100 px-4 py-3.5 border-t-[8px] border-[#2c3136] shadow-[0_-8px_24px_rgba(0,0,0,0.3)]">
        <div className="max-w-4xl mx-auto">
          {drawer === 'stock' && (
            <div className="space-y-3 bg-stone-900/90 p-5 rounded-2xl border border-stone-700">
              <div className="flex flex-wrap gap-2">
                {Object.entries(REGIONS).map(([rKey, reg]) => (
                  <button
                    key={rKey}
                    type="button"
                    onClick={() => {
                      setStockRegion(rKey);
                      setStockCountry(Object.keys(reg.countries)[0]);
                      setLastStockedBag(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${stockRegion === rKey ? 'bg-amber-400 text-stone-950' : 'bg-stone-800 text-stone-200'}`}
                  >
                    {reg.name}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(REGIONS[stockRegion].countries).map(([cKey, c]) => (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => setStockCountry(cKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${stockCountry === cKey ? 'bg-white text-stone-950' : 'bg-stone-800 text-stone-300'}`}
                  >
                    {c.countryName}
                  </button>
                ))}
                <button type="button" onClick={handleGenerateBagToShelf} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-stone-950">
                  Roast & Add Bag to Shelf (250g)
                </button>
              </div>
              {lastStockedBag && (
                <div className="flex items-center justify-between text-xs bg-emerald-950/70 border border-emerald-700 px-3 py-2 rounded-lg">
                  <span>Added to Shelf: <strong>{lastStockedBag.name}</strong></span>
                  <button type="button" onClick={() => { setSelectedBagId(lastStockedBag.id); setDrawer('worktop'); }} className="px-2.5 py-1 rounded bg-emerald-500 text-stone-950 font-bold">
                    Bring to Counter
                  </button>
                </div>
              )}
            </div>
          )}

          {drawer === 'hof' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-stone-900/90 p-5 rounded-2xl border border-stone-700">
              {hallOfFame.length === 0 ? (
                <p className="col-span-full text-sm text-stone-400 text-center py-6">No finished bags enshrined yet.</p>
              ) : (
                hallOfFame.map((bag, i) => <CounterBag key={`${bag.id}-${i}`} bag={bag} />)
              )}
            </div>
          )}

          {drawer === 'history' && (
            <div className="space-y-2.5 bg-stone-900/90 p-5 rounded-2xl border border-stone-700">
              <div className="flex gap-2">
                <button type="button" onClick={() => setOnlyFavourites(false)} className={`text-xs px-3 py-1 rounded-full ${!onlyFavourites ? 'bg-amber-400 text-stone-950 font-bold' : 'bg-stone-800'}`}>
                  All ({history.length})
                </button>
                <button type="button" onClick={() => setOnlyFavourites(true)} className={`text-xs px-3 py-1 rounded-full ${onlyFavourites ? 'bg-amber-400 text-stone-950 font-bold' : 'bg-stone-800'}`}>
                  Favourites ({history.filter((h) => h.favourite).length})
                </button>
              </div>
              {visibleHistory.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-stone-800 flex items-center justify-between text-xs">
                  <span><strong>{item.config.roast} {item.bagName}</strong> • {item.config.weight}g • {item.extractionYield}%</span>
                  <button type="button" onClick={() => setHistory((prev) => prev.map((h) => (h.id === item.id ? { ...h, favourite: !h.favourite } : h)))} className="px-2.5 py-1 rounded bg-stone-700">
                    {item.favourite ? '★ Saved' : '☆ Save'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {drawer === 'worktop' && (
            <AnimatePresence mode="wait">
              {phase === 'summary' && activeBag ? (
                <motion.div key="summary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-stone-900/85 border border-stone-700 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-amber-300">Tasting Notes • {activeBag.gramsLeft}g left in bag</p>
                    <h2 className="font-serif text-2xl font-bold capitalize">{config.roast} {activeBag.name}</h2>
                    <p className="text-xs text-stone-300 mt-1">Yield {result.extractionYield}% • Index {result.extraction}/100 • {result.verdict}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentBrew && (
                      <button type="button" onClick={() => setHistory((prev) => prev.map((h) => (h.id === currentBrew.id ? { ...h, favourite: !h.favourite } : h)))} className="px-3 py-2 rounded-xl bg-stone-800 border border-amber-400/50 text-xs font-bold text-amber-200">
                        {currentBrew.favourite ? 'Saved' : 'Save'}
                      </button>
                    )}
                    {activeBag.gramsLeft < 14 ? (
                      <>
                        <button type="button" onClick={() => retireActiveBag('hof')} className="px-4 py-2 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold">Hall of Fame</button>
                        <button type="button" onClick={() => retireActiveBag('bin')} className="px-4 py-2 rounded-xl bg-stone-700 text-white text-xs font-bold">Bin Bag</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setPhase('configure')} className="px-4 py-2 rounded-xl bg-white text-stone-950 text-xs font-bold">Brew Another Cup</button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="counter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="flex flex-nowrap items-end justify-center gap-2.5 sm:gap-3 overflow-x-auto pb-0.5">
                    {/* 1. Beans */}
                    {activeBag && (
                      <div className="shrink-0 flex flex-col items-center pb-1">
                        <CounterBag bag={activeBag} active />
                        {activeBag.gramsLeft < config.weight && (
                          <div className="flex gap-1 mt-1.5">
                            <button type="button" onClick={() => retireActiveBag('hof')} className="px-2 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px] font-bold">HOF</button>
                            <button type="button" onClick={() => retireActiveBag('bin')} className="px-2 py-0.5 rounded bg-stone-700 text-white text-[10px] font-bold">Bin</button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. Grind */}
                    <div className="shrink-0">
                      <EspressoHeroMachine
                        grind={config.grind}
                        isBrewing={phase === 'brew'}
                        activeStage={brewStage}
                        isSelected={config.method === 'espresso'}
                        onCycleGrind={cycleGrind}
                        onSelect={() => setConfig((prev) => ({ ...prev, method: 'espresso' }))}
                      />
                    </div>

                    {/* 3. Scale + Coffee Scoop */}
                    <div className="shrink-0 flex flex-col items-center pb-1">
                      <CoffeeScoopGraphic weight={config.weight} />
                      <div className="flex items-center gap-1 bg-stone-900 border border-stone-700 rounded-lg px-1.5 py-1 shadow mt-0.5">
                        <button type="button" aria-label="Decrease dose weight" disabled={config.weight <= 14} onClick={() => stepWeight(-1)} className="w-6 h-6 rounded bg-stone-800 text-amber-300 font-mono text-xs font-bold disabled:opacity-40">-</button>
                        <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums px-0.5">{config.weight}g</span>
                        <button type="button" aria-label="Increase dose weight" disabled={config.weight >= 22} onClick={() => stepWeight(1)} className="w-6 h-6 rounded bg-stone-800 text-amber-300 font-mono text-xs font-bold disabled:opacity-40">+</button>
                      </div>
                      <span className="text-[9px] text-stone-400 mt-0.5">Scale</span>
                    </div>

                    {/* 4. Brew Method */}
                    <div className="shrink-0 flex items-end gap-1.5 pb-1">
                      <button
                        type="button"
                        aria-label="Select V60 pour-over"
                        onClick={() => setConfig((prev) => ({ ...prev, method: 'v60' }))}
                        className={`flex flex-col items-center px-1.5 py-1 rounded-lg border transition ${config.method === 'v60' ? 'border-amber-300 bg-stone-800/90' : 'border-transparent hover:border-stone-700'}`}
                      >
                        <V60Graphic
                          isSelected={config.method === 'v60'}
                          isBrewing={phase === 'brew'}
                          activeStage={brewStage}
                          liquidColor={result.liquidColor}
                        />
                        <span className="text-[9px] font-semibold text-stone-300">V60</span>
                      </button>

                      <div className="flex flex-col items-center gap-1">
                        <div className="w-14 h-16 rounded-t-2xl rounded-b-md bg-gradient-to-b from-stone-300 to-stone-500 border border-stone-600 relative shadow-md flex items-end justify-center pb-1">
                          <span className="text-[8px] font-mono text-stone-900 font-bold">{config.waterTemp}°C</span>
                          <div className="absolute -left-3.5 top-6 w-4 h-2 rounded-l-full border-t-[3px] border-stone-300 -rotate-12" />
                        </div>
                        <div className="w-20 h-2 rounded-xs bg-[#6b442a] shadow" />
                      </div>

                      <button
                        type="button"
                        aria-label="Select French press"
                        onClick={() => setConfig((prev) => ({ ...prev, method: 'french-press' }))}
                        className={`flex flex-col items-center px-1.5 py-1 rounded-lg border transition ${config.method === 'french-press' ? 'border-amber-300 bg-stone-800/90' : 'border-transparent hover:border-stone-700'}`}
                      >
                        <FrenchPressGraphic
                          isSelected={config.method === 'french-press'}
                          isBrewing={phase === 'brew'}
                          activeStage={brewStage}
                          liquidColor={result.liquidColor}
                        />
                        <span className="text-[9px] font-semibold text-stone-300">Press</span>
                      </button>
                    </div>

                    {/* 5. Plain White Mug */}
                    <WhiteMugGraphic
                      isBrewing={phase === 'brew'}
                      activeStage={brewStage}
                      liquidColor={result.liquidColor}
                    />
                  </div>

                                    {/* Bottom bar: roast & brew trigger */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-800">
                    <div className="flex items-center gap-2 text-xs text-stone-300">
                      <span>{phase === 'brew' ? activeMethod.stages(config.weight, config.grind, config.waterTemp)[brewStage] : `${activeMethod.name} • ${config.grind}`}</span>
                      {['light', 'medium', 'dark'].map((r) => (
                        <button key={r} type="button" onClick={() => setConfig((prev) => ({ ...prev, roast: r }))} className={`px-2.5 py-1 rounded-full capitalize ${config.roast === r ? 'bg-amber-400 text-stone-950 font-bold' : 'bg-stone-800 text-stone-300'}`}>
                          {r}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={!hasEnoughBeans || phase === 'brew'}
                      onClick={() => { setBrewStage(0); setPhase('brew'); }}
                      className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 font-bold text-sm"
                    >
                      {phase === 'brew' ? 'Brewing...' : 'Start Brewing'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* CURVED FLUTED CHARCOAL CABINETRY WITH LIGHT OAK PULLS */}
      <footer className="relative bg-[#3a3d3b] border-t border-stone-600 rounded-b-sm px-6 sm:px-14 pt-7 pb-9 overflow-hidden shadow-[0_24px_36px_rgba(28,25,23,0.35)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage: 'repeating-linear-gradient(to right, rgba(20,22,20,0.55) 0px, rgba(20,22,20,0.55) 4px, rgba(92,96,93,0.45) 4px, rgba(92,96,93,0.45) 10px)'
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-6">
          <div className="w-28 h-3.5 rounded-xs bg-[#d8be9a] shadow-md border border-[#b89a72]" />
          <div className="w-28 h-3.5 rounded-xs bg-[#d8be9a] shadow-md border border-[#b89a72]" />
        </div>
      </footer>
    </div>

    {/* Baseboard trim along the room floor */}
    <div className="w-full max-w-5xl mx-auto h-3 bg-[#f7f5f0] border-t border-stone-300/80 rounded-t-xs mt-2 opacity-80" />
  </div>
  );
}











