import { describe, it, expect } from 'vitest';
import { evaluateCoffee } from './brewEngine';

describe('evaluateCoffee()', () => {
  it('identifies a balanced sweet-spot brew', () => {
    const res = evaluateCoffee({
      bean: 'ethiopia',
      roast: 'medium',
      weight: 18,
      grind: 'medium',
      waterTemp: 93,
    });
    expect(res.verdict).toBe('Balanced & Sweet');
    expect(res.stats.sweetness).toBeGreaterThanOrEqual(8);
  });

  it('flags fine grind + high temp as over-extracted', () => {
    const res = evaluateCoffee({
      bean: 'sumatra',
      roast: 'dark',
      weight: 14,
      grind: 'fine',
      waterTemp: 96,
    });
    expect(res.verdict).toContain('Over-extracted');
    expect(res.stats.bitterness).toBeLessThanOrEqual(10);
  });
});