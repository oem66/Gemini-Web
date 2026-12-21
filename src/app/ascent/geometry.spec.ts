import { cameraFrames, earth, last, sceneProgress, stops, strideFor } from './geometry';

describe('Ascent geometry', () => {
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [768, 1024],
    [390, 844],
    [360, 667],
    [844, 390]
  ]) {
    it(`keeps stops registered within the crop at ${width} × ${height}`, () => {
      const frames = cameraFrames(width, height);
      expect(frames.length).toBe(earth);
      frames.forEach(({ x, y, z, sy }, i) => {
        const center = x + stops[i].x * z;
        const top = y + stops[i].y * sy;
        expect(center).toBeGreaterThan(width * 0.45);
        expect(center).toBeLessThan(width * 0.8);
        expect(top).toBeGreaterThan(height * 0.1);
        expect(top).toBeLessThan(height * 0.9);
        expect(x + 1672 * z).toBeGreaterThanOrEqual(width - 0.01);
        expect(y + 941 * sy).toBeGreaterThanOrEqual(height - 0.01);
      });
    });
  }

  it('settles near each stop and moves directly with reduced motion', () => {
    expect(strideFor(900)).toBe(711);
    for (let i = 0; i < last; i++) {
      expect(sceneProgress(i + 0.1, false)).toBe(i);
      expect(sceneProgress(i + 0.9, false)).toBe(i + 1);
      expect(sceneProgress(i + 0.5, false)).toBeCloseTo(i + 0.5);
      expect(sceneProgress(i + 0.4, true)).toBe(i);
      expect(sceneProgress(i + 0.6, true)).toBe(i + 1);
    }
  });
});
