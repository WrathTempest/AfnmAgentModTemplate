import { describe, it, expect } from 'vitest';
import { screenOccludesAmbientBackground } from './screenOccludesAmbientBackground';

describe('screenOccludesAmbientBackground', () => {
  it('reports the pillar grid as fully occluding the ambient background', () => {
    // The pillar grid renders a fixed, opaque overlay and never replaces the
    // persistent background, so the root must stop rendering the ambient effect
    // behind it. Otherwise the previous screen's full-screen VFX keeps eating
    // GPU fill while hidden, which is the cause of the pillar grid lag.
    expect(screenOccludesAmbientBackground('pillarGrid')).toBe(true);
  });

  it('occludes the ambient background while the full-screen battlefield is visible', () => {
    expect(screenOccludesAmbientBackground('battles')).toBe(true);
  });

  it('does not occlude for screens that show the ambient background', () => {
    expect(screenOccludesAmbientBackground('cultivation')).toBe(false);
    expect(screenOccludesAmbientBackground('location')).toBe(false);
  });
});
