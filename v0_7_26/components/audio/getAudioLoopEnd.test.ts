import { describe, expect, it } from 'vitest';
import { getAudioLoopEnd } from './getAudioLoopEnd';

describe('loop endpoints (issues #9931, #9932, #9952)', () => {
  it('avoids the end-of-buffer rounding error in Crypt.ogg decoded at 48 kHz', () => {
    const buffer = { length: 864269, sampleRate: 48000 };
    expect((buffer.length / buffer.sampleRate) * buffer.sampleRate).toBeGreaterThan(buffer.length);

    const end = getAudioLoopEnd(buffer);
    expect(end * buffer.sampleRate).toBe(864268);
  });

  it.each([
    { length: 794048, sampleRate: 44100 },
    { length: 1728539, sampleRate: 96000 },
    { length: 2880000, sampleRate: 48000 },
  ])('preserves an already exact endpoint: $length frames at $sampleRate Hz', (buffer) => {
    expect(getAudioLoopEnd(buffer)).toBe(buffer.length / buffer.sampleRate);
  });

  it.each([7, 65201])('handles the upstream regression cases: %i frames at 48 kHz', (length) => {
    const endFrames = getAudioLoopEnd({ length, sampleRate: 48000 }) * 48000;
    expect(Number.isInteger(endFrames)).toBe(true);
    expect(endFrames).toBeGreaterThan(0);
    expect(endFrames).toBeLessThanOrEqual(length);
  });
});
