import { describe, expect, it } from 'vitest';
import { PoruthamCalculator } from './porutham-calculator.js';

describe('PoruthamCalculator (South Indian 10-Porutham Matching)', () => {
  it('should calculate match between compatible South Indian nakshatras', () => {
    // Rohini (Vrishabha) and Mrigashira (Mithuna)
    const result = PoruthamCalculator.calculate(
      'Rohini',
      'Mrigashira',
      'Vrishabha',
      'Mithuna',
    );

    expect(result).toBeDefined();
    expect(result.poruthams.length).toBe(10);
    expect(result.totalScore).toBeGreaterThanOrEqual(5);
    expect(result.isRajjuMatching).toBe(true);
    expect(result.disclaimer).toContain('informational and cultural matchmaking');
  });

  it('should correctly flag Rajju Porutham mismatch when stars share the same Rajju', () => {
    // Mrigashira and Ardra share Shiro Rajju
    const result = PoruthamCalculator.calculate(
      'Mrigashira',
      'Ardra',
      'Mithuna',
      'Mithuna',
    );

    expect(result.isRajjuMatching).toBe(false);
    expect(result.verdict).toBe('Not Recommended');
    expect(result.rajjuWarning).toBeDefined();
  });

  it('should detect Vedha affliction for prohibited pairs like Ashwini and Jyeshtha', () => {
    const result = PoruthamCalculator.calculate(
      'Ashwini',
      'Jyeshtha',
      'Mesha',
      'Vrischika',
    );

    const vedha = result.poruthams.find((p) => p.name === 'Vedha Porutham');
    expect(vedha?.status).toBe('Fail');
    expect(vedha?.score).toBe(0);
  });
});
