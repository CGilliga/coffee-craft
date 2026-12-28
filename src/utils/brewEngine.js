export function evaluateCoffee(config) {
  const { roast, weight, grind, waterTemp } = config;

  // 1. Calculate 0-100 Balance Index (0 = under-extracted, 50 = sweet spot, 100 = over-extracted)
  const grindScore = { coarse: 20, medium: 45, 'medium-fine': 65, fine: 85 }[grind];
  const tempFactor = (waterTemp - 85) * 2.5; // 85°C to 96°C
  const doseFactor = (20 - weight) * 1.5;    // Less coffee = higher extraction per gram

  const extraction = Math.min(100, Math.max(0, Math.round(grindScore * 0.6 + tempFactor + doseFactor)));

  // Map 0-100 balance index to realistic specialty coffee extraction yield (16.0% - 24.0%, 20.0% sweet spot)
  const extractionYield = Number((16 + (extraction / 100) * 8).toFixed(1));

  // 2. Determine Flavor Attributes (1 to 10 scale)
  const acidity = Math.max(1, Math.min(10, Math.round((100 - extraction) / 10 + (roast === 'light' ? 2 : -1))));
  const bitterness = Math.max(1, Math.min(10, Math.round(extraction / 10 + (roast === 'dark' ? 2 : -1))));
  const body = Math.max(1, Math.min(10, Math.round((weight / 22) * 7 + (roast === 'dark' ? 2 : 0))));
  const sweetness = Math.max(1, Math.min(10, 10 - Math.abs(50 - extraction) / 6));

  // 3. Map Liquid Hex Color based on Roast & Strength
  const liquidColors = {
    light: '#b45309',   // Warm amber
    medium: '#78350f',  // Rich chestnut
    dark: '#3b1706'     // Deep espresso brown
  };

  // 4. Barista Feedback (SCA Golden Cup target: 18%–22% yield / 38–65 index)
  let verdict = 'Balanced & Sweet';
  let tip = 'Spot-on 18–22% SCA extraction yield! Save this recipe.';
  if (extraction < 38) {
    verdict = 'Under-extracted (Sour/Sharp)';
    tip = 'Yield is below 18%. Try a finer grind or hotter water to unlock sweetness.';
  } else if (extraction > 65) {
    verdict = 'Over-extracted (Bitter/Dry)';
    tip = 'Yield exceeds 22%. Try grinding coarser or lowering water temp by 2–3°C.';
  }

  return {
    extraction,
    extractionYield,
    stats: { acidity, bitterness, body, sweetness: Math.round(sweetness) },
    liquidColor: liquidColors[roast],
    verdict,
    tip
  };
}
