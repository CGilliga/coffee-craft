export function evaluateCoffee(config) {
  const { method = 'v60', roast, weight, grind, waterTemp } = config;

  // 1. Method-specific extraction & body modifiers
  const methodProfiles = {
    v60: { extractionOffset: 0, bodyBoost: 0, label: 'V60 Pour-Over' },
    espresso: { extractionOffset: 12, bodyBoost: 3, label: 'Espresso' },
    'french-press': { extractionOffset: -10, bodyBoost: 2, label: 'French Press' }
  };
  const profile = methodProfiles[method] || methodProfiles.v60;

  // 2. Calculate 0-100 Balance Index (0 = under-extracted, 50 = sweet spot, 100 = over-extracted)
  const grindScores = { coarse: 20, medium: 45, 'medium-fine': 65, fine: 85 };
  const grindScore = grindScores[grind] ?? 65;
  const tempFactor = (waterTemp - 85) * 2.5; // 85°C to 96°C
  const doseFactor = (20 - weight) * 1.5;    // Less coffee = higher extraction per gram

  const extraction = Math.min(
    100,
    Math.max(0, Math.round(grindScore * 0.6 + tempFactor + doseFactor + profile.extractionOffset))
  );

  // Map 0-100 balance index to realistic specialty coffee extraction yield (16.0% - 24.0%, 20.0% sweet spot)
  const extractionYield = Number((16 + (extraction / 100) * 8).toFixed(1));

  // 3. Determine Flavor Attributes (1 to 10 scale)
  const acidity = Math.max(1, Math.min(10, Math.round((100 - extraction) / 10 + (roast === 'light' ? 2 : -1))));
  const bitterness = Math.max(1, Math.min(10, Math.round(extraction / 10 + (roast === 'dark' ? 2 : -1))));
  const body = Math.max(
    1,
    Math.min(10, Math.round((weight / 22) * 7 + (roast === 'dark' ? 2 : 0) + profile.bodyBoost))
  );
  const sweetness = Math.max(1, Math.min(10, 10 - Math.abs(50 - extraction) / 6));

  // 4. Map Liquid Hex Color based on Roast & Strength
  const liquidColors = {
    light: '#b45309',   // Warm amber
    medium: '#78350f',  // Rich chestnut
    dark: '#3b1706'     // Deep espresso brown
  };

  // 5. Single-source-of-truth Barista Feedback (aligned strictly to extractionYield 18.0%–22.0%)
  const drivers = [];
  if (grind === 'fine' || grind === 'medium-fine') drivers.push(`${grind} grind`);
  if (grind === 'coarse' || grind === 'medium') drivers.push(`${grind} grind`);
  if (waterTemp >= 94) drivers.push(`${waterTemp}°C water`);
  if (waterTemp <= 89) drivers.push(`${waterTemp}°C water`);
  if (weight <= 16) drivers.push(`${weight}g low dose`);
  if (weight >= 21) drivers.push(`${weight}g high dose`);
  if (method === 'espresso') drivers.push('espresso pressure');
  if (method === 'french-press') drivers.push('immersion steep');

  let verdict = 'Balanced & Sweet';
  let status = 'optimal';
  let tip = `Yield is ${extractionYield}% (inside the 18.0–22.0% target; balance index ${extraction}/100).`;

  if (extractionYield < 18) {
    status = 'under';
    verdict = `Under-extracted (${extractionYield}% < 18.0% target)`;
    const cause = drivers.length ? `Driven by ${drivers.slice(0, 2).join(' + ')}.` : 'Extraction stayed low.';
    tip =
      method === 'french-press'
        ? `${cause} Try medium grind or 94–96°C water (index ${extraction}/100).`
        : `${cause} Try a finer grind or +2–3°C water (index ${extraction}/100).`;
  } else if (extractionYield > 22) {
    status = 'over';
    verdict = `Over-extracted (${extractionYield}% > 22.0% target)`;
    const cause = drivers.length ? `Driven by ${drivers.slice(0, 2).join(' + ')}.` : 'Extraction ran high.';
    tip =
      method === 'espresso'
        ? `${cause} Try +1–2g dose, coarser grind, or -2°C water (index ${extraction}/100).`
        : `${cause} Try a coarser grind or -2–3°C water (index ${extraction}/100).`;
  }

  return {
    extraction,
    extractionYield,
    status,
    stats: { acidity, bitterness, body, sweetness: Math.round(sweetness) },
    liquidColor: liquidColors[roast],
    verdict,
    tip
  };
}
