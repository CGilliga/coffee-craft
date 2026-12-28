import { describe, it, expect } from 'vitest';
import { evaluateCoffee } from './brewEngine';

describe('evaluateCoffee', () => {
  it('flags coarse grind + low temp as under-extracted below 18% yield', () => {
    const res = evaluateCoffee({
      method: 'v60',
      bean: 'ethiopia',
      roast: 'light',
      weight: 20,
      grind: 'coarse',
      waterTemp: 86
    });
    expect(res.extraction).toBeLessThan(38);
    expect(res.extractionYield).toBeGreaterThanOrEqual(16);
    expect(res.extractionYield).toBeLessThan(19);
    expect(res.verdict).toMatch(/Under-extracted/i);
  });

  it('produces balanced 18-22% yield and high sweetness for V60 medium-fine at 91°C', () => {
    const res = evaluateCoffee({
      method: 'v60',
      bean: 'colombia',
      roast: 'medium',
      weight: 19,
      grind: 'medium-fine',
      waterTemp: 91
    });
    expect(res.extraction).toBeGreaterThanOrEqual(38);
    expect(res.extraction).toBeLessThanOrEqual(65);
    expect(res.extractionYield).toBeGreaterThanOrEqual(18);
    expect(res.extractionYield).toBeLessThanOrEqual(22);
    expect(res.stats.sweetness).toBeGreaterThanOrEqual(8);
  });

  it('boosts extraction and body for Espresso compared to French Press', () => {
    const base = { bean: 'sumatra', roast: 'dark', weight: 18, grind: 'medium', waterTemp: 92 };
    const espresso = evaluateCoffee({ ...base, method: 'espresso' });
    const frenchPress = evaluateCoffee({ ...base, method: 'french-press' });

    expect(espresso.extraction).toBeGreaterThan(frenchPress.extraction);
    expect(espresso.stats.body).toBeGreaterThanOrEqual(frenchPress.stats.body);
  });

  it('never claims yield exceeds 22% when extractionYield is 22.0% or below', () => {
    const res = evaluateCoffee({
      method: 'v60',
      bean: 'ethiopia',
      roast: 'light',
      weight: 18,
      grind: 'medium-fine',
      waterTemp: 93
    });
    if (res.extractionYield <= 22) {
      expect(res.verdict).not.toMatch(/Over-extracted/i);
      expect(res.tip).not.toMatch(/exceeds 22/i);
    }
  });
});
