import type { CombatSoundClip, SfxPlaybackOptions } from '../../types/combatAudio';

export interface CombatClipLayer {
  clip: CombatSoundClip;
  volume: number;
  options: SfxPlaybackOptions;
}

/** Body and decay share the original recording's clock, including skipped lead-in. */
export function combatClipLayers(
  clip: CombatSoundClip,
  volume: number,
  options: SfxPlaybackOptions,
): CombatClipLayer[] {
  const layers: CombatClipLayer[] = [{ clip, volume, options: { ...options, layer: 'body' } }];
  if (!clip.tail) return layers;
  const relative = clip.tail.delay - (options.offset ?? 0);
  const elapsed = Math.max(0, relative) / (options.playbackRate ?? 1);
  const panProgress = Math.min(1, elapsed / Math.max(0.001, options.panDuration ?? 0));
  layers.push({
    clip: { ...clip, name: clip.name + ':tail', file: clip.tail.file, onset: 0, tail: undefined },
    volume,
    options: {
      ...options,
      layer: 'tail',
      delay: (options.delay ?? 0) + elapsed,
      offset: Math.max(0, -relative),
      pan:
        options.panTo === undefined
          ? options.pan
          : (options.pan ?? 0) + (options.panTo - (options.pan ?? 0)) * panProgress,
      panDuration: Math.max(0, (options.panDuration ?? 0) - elapsed),
      fadeIn: 0.002,
      fadeOut: 0.012,
    },
  });
  return layers;
}

export function combatClipFiles(clip: CombatSoundClip): string[] {
  return clip.tail ? [clip.file, clip.tail.file] : [clip.file];
}
