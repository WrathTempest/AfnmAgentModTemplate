import type { SfxManagerContextProps } from '../../../components/audio/AudioManagerContext';
import type { CancelSound, SfxSequenceEntry } from '../../../types/combatAudio';
import { soundEffectMap } from '../../../data/audio/soundEffects';
import { createCombatSoundPlan, type CombatSoundEvent } from '../vfx/combatAudio';
import type { ArenaEvent, ArenaFrame } from './playback';

interface PreparedSound {
  events: CombatSoundEvent[];
  ready: boolean;
}

/** Warm recordings without blocking visuals. Keep their clock on the
 * presentation timeline and cancel cold requests when that release ends.
 */
export class CombatArenaAudio {
  private prepared = new WeakMap<ArenaEvent, PreparedSound>();
  private playing = new Map<number, CombatSoundEvent[]>();
  private handles = new Map<number, CancelSound[]>();

  prepare(event: ArenaEvent, audio: SfxManagerContextProps): boolean {
    let prepared = this.prepared.get(event);
    if (prepared) return prepared.ready;
    const events = event.cue
      ? createCombatSoundPlan(event.cue, `arena:${event.id}`, 1, {
          sourcePan: -1,
          targetPan: 1,
          emitterScale: event.cue.emitter ? 0.65 : 1,
        })
      : [];
    prepared = { events, ready: false };
    this.prepared.set(event, prepared);
    const files = [
      ...new Set([
        ...events.map((sound) => sound.clip.file),
        ...(event.deaths.length ? [soundEffectMap.Death.file] : []),
      ]),
    ];
    if (!files.length || !audio.prepareSfx) {
      audio.preloadSfx?.(files);
      prepared.ready = true;
    } else {
      const loading = prepared;
      void audio
        .prepareSfx(files)
        .catch((error: unknown) => console.warn('Combat sound preparation failed', error))
        .finally(() => {
          loading.ready = true;
        });
    }
    return prepared.ready;
  }

  update(frame: ArenaFrame, audio: SfxManagerContextProps, pan: (id: string) => number): void {
    for (const event of frame.started) {
      const from = pan(event.source),
        to = pan(event.target);
      const remap = (value: number) => from + ((to - from) * (value + 1)) / 2;
      this.playing.set(
        event.id,
        (this.prepared.get(event)?.events ?? []).map((sound) => ({
          ...sound,
          options: {
            ...sound.options,
            pan: remap(sound.options.pan ?? -1),
            panTo: sound.options.panTo === undefined ? undefined : remap(sound.options.panTo),
          },
        })),
      );
    }
    for (const layer of frame.layers) {
      const plan = this.playing.get(layer.event.id);
      if (!plan) continue;
      // Audio decoding cannot hold up the battlefield. A phase whose deadline
      // passed while its recording was cold must not play late after the hit.
      if (!this.prepared.get(layer.event)?.ready) {
        while (plan.length && (plan[0].options.delay ?? 0) <= layer.elapsed) plan.shift();
        continue;
      }
      const due: SfxSequenceEntry[] = [];
      while (plan.length && (plan[0].options.delay ?? 0) <= layer.elapsed) {
        const sound = plan.shift();
        if (!sound) break;
        due.push({
          file: sound.clip.file,
          volume: sound.volume,
          options: {
            ...sound.options,
            delay: ((sound.options.delay ?? 0) - layer.elapsed) / Math.max(0.05, layer.rate),
          },
        });
      }
      if (!due.length) continue;
      const stops = this.handles.get(layer.event.id) ?? [];
      if (audio.playSfxSequence) {
        const stop = audio.playSfxSequence(due);
        if (typeof stop === 'function') stops.push(stop);
      } else
        for (const sound of due) {
          const stop = audio.playSfx(sound.file, false, sound.volume, sound.options);
          if (typeof stop === 'function') stops.push(stop);
        }
      this.handles.set(layer.event.id, stops);
    }
    for (const event of frame.completed) {
      for (const stop of this.handles.get(event.id) ?? []) stop(true);
      this.handles.delete(event.id);
      this.playing.delete(event.id);
    }
  }

  dispose(): void {
    for (const stops of this.handles.values()) for (const stop of stops) stop();
    this.handles.clear();
    this.playing.clear();
  }
}
