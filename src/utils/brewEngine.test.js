import { describe, it, expect } from 'vitest';
import { evaluateCoffee } from './brewEngine';

describe('evaluateCoffee', () => {
  it('flags coarse grind + low temp as under-extracted below 18% yield', () => {
    const res = evaluateCoffee({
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

  it('produces balanced 18-22% yield and high sweetness for medium-fine at 91°C', () => {
    const res = evaluateCoffee({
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
});
