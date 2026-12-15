import { describe, expect, it } from 'vitest';
import { nextSun, SUN_OFF_LUX, SUN_ON_LUX } from './sun';

describe('sun mode follows the light without flickering', () => {
  it('turns on in bright light and off in room light', () => {
    expect(nextSun(false, SUN_ON_LUX)).toBe(true);
    expect(nextSun(true, SUN_OFF_LUX)).toBe(false);
  });
  it('keeps its state between the two thresholds', () => {
    const mid = (SUN_ON_LUX + SUN_OFF_LUX) / 2;
    expect(nextSun(true, mid)).toBe(true);
    expect(nextSun(false, mid)).toBe(false);
  });
});
