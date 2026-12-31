import { describe, expect, it } from 'vitest';
import { combatClipFiles, combatClipLayers } from './combatClipLayers';
import type { CombatSoundClip } from '../../types/combatAudio';

const clip: CombatSoundClip = {
  name: 'qi',
  file: 'qi.ogg',
  volume: 0.8,
  onset: 0.02,
  tail: { file: 'qi-tail.ogg', delay: 0.25 },
};

describe('edited combat layers', () => {
  it('hands the body over to its decay without a fixed volume drop', () => {
    const [body, tail] = combatClipLayers(clip, 0.6, { delay: 0.04 });
    expect(tail.volume).toBe(body.volume);
    expect(tail.options.delay).toBeCloseTo(0.29);
  });
  it('preloads the body and its optional decay', () => {
    expect(combatClipFiles(clip)).toEqual(['qi.ogg', 'qi-tail.ogg']);
    expect(combatClipFiles({ ...clip, tail: undefined })).toEqual(['qi.ogg']);
  });

  it('preserves the recording clock when skipping prelude at an accelerated rate', () => {
    const layers = combatClipLayers(clip, 0.6, {
      delay: 0.04,
      offset: 0.01,
      playbackRate: 1.2,
      pan: -0.4,
      importance: 0.8,
    });
    expect(layers).toHaveLength(2);
    expect(layers[0].options.layer).toBe('body');
    expect(layers[1].options.layer).toBe('tail');
    expect(layers[1].options.delay).toBeCloseTo(0.04 + 0.24 / 1.2);
    expect(layers[1].options.pan).toBe(-0.4);
    expect(layers[1].volume).toBeCloseTo(0.6);
  });

  it('continues spatial travel into the decay without jumping back to the caster', () => {
    const layers = combatClipLayers(clip, 0.6, { pan: -0.6, panTo: 0.6, panDuration: 0.5 });
    expect(layers[1].options.pan).toBeCloseTo(0);
    expect(layers[1].options.panDuration).toBeCloseTo(0.25);
  });
});
