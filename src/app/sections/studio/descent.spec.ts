import { descent } from './descent';
import { destinations, planetSlug, studioPages } from './worlds';

describe('Studio flight', () => {
  it('keeps the six existing anchors mapped to distinct illustrations', () => {
    expect(studioPages).toEqual(['studio', 'services', 'approach', 'difference', 'shift', 'faq']);
    const slugs = destinations.map((world) => planetSlug(world.name));
    expect(slugs).toContain('trappist-1-e');
    expect(slugs).toContain('proxima-centauri-b');
    expect(new Set(slugs).size).toEqual(destinations.length);
  });

  it('zooms before the habitat appears and never leaves a gap between views', () => {
    expect(descent(0, false)).toEqual({ scale: 1, planet: 1, life: 0 });
    expect(descent(0.25, false).scale).toBeGreaterThan(1);
    expect(descent(0.25, false).life).toBe(0);
    let previous = descent(0, false);
    for (let frame = 1; frame <= 120; frame++) {
      const next = descent(frame / 120, false);
      expect(next.scale).toBeGreaterThanOrEqual(previous.scale);
      expect(next.planet).toBeLessThanOrEqual(previous.planet);
      expect(next.life).toBeGreaterThanOrEqual(previous.life);
      expect(next.planet + next.life).toBeGreaterThanOrEqual(1);
      previous = next;
    }
    expect(previous.life).toBe(1);
    expect(previous.planet).toBe(0);
  });

  it('switches images without magnification or blending for reduced motion', () => {
    expect(descent(0.49, true)).toEqual({ scale: 1, planet: 1, life: 0 });
    expect(descent(0.5, true)).toEqual({ scale: 1, planet: 0, life: 1 });
  });
});
