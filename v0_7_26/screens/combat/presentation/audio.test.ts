import { describe, expect, it, vi } from 'vitest';
import type { SfxManagerContextProps } from '../../../components/audio/AudioManagerContext';
import type { CombatSoundEvent } from '../vfx/combatAudio';
import type { ArenaEvent, ArenaFrame } from './playback';
import { CombatArenaAudio } from './audio';

vi.mock('../vfx/combatAudio', () => ({
  createCombatSoundPlan: vi.fn(
    () =>
      [
        {
          phase: 'release',
          clip: { name: 'spell', file: 'spell.ogg', volume: 1 },
          volume: 1,
          options: {
            bus: 'combat',
            delay: 0.05,
            pan: -1,
            panTo: 1,
            layer: 'body',
          },
        },
        {
          phase: 'hit',
          clip: { name: 'hit', file: 'hit.ogg', volume: 1 },
          volume: 1,
          options: { bus: 'combat', delay: 0.25, pan: 1, layer: 'body' },
        },
        {
          phase: 'impact',
          clip: { name: 'tail', file: 'tail.ogg', volume: 1 },
          volume: 1,
          options: { bus: 'combat', delay: 0.35, pan: 1, layer: 'tail' },
        },
      ] satisfies CombatSoundEvent[],
  ),
}));

const event = (): ArenaEvent => ({
  priority: 2,
  id: 1,
  revision: 1,
  source: 'player',
  target: 'enemy',
  pose: 'offensive',
  attack: true,
  dodged: false,
  scene: { actors: [], round: 1 },
  cue: {
    attack: true,
    technique: { name: 'Test attack', type: 'weapon', icon: '', effects: [] },
  },
  selections: [],
  contact: 0.25,
  duration: 0.6,
  deaths: [],
  important: false,
  commit: true,
});
const frame = (
  event: ArenaEvent,
  elapsed: number,
  started = false,
  completed = false,
): ArenaFrame => ({
  scene: event.scene,
  layers: completed ? [] : [{ event, elapsed, impacted: elapsed >= event.contact, rate: 2 }],
  started: started ? [event] : [],
  impacts: [],
  completed: completed ? [event] : [],
  clock: elapsed,
  rate: 2,
  pending: completed ? 0 : 1,
  compressed: 0,
});

describe('arena sound lifecycle', () => {
  it('holds a release until its selected body, impact and decay recordings are decoded', async () => {
    const sounds = new CombatArenaAudio(),
      release = event();
    let decoded: (() => void) | undefined;
    const prepareSfx = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          decoded = resolve;
        }),
    );
    const audio: SfxManagerContextProps = { playSfx: vi.fn(), prepareSfx };
    expect(sounds.prepare(release, audio)).toBe(false);
    expect(sounds.prepare(release, audio)).toBe(false);
    expect(prepareSfx).toHaveBeenCalledExactlyOnceWith(['spell.ogg', 'hit.ogg', 'tail.ogg']);
    decoded?.();
    for (let i = 0; i < 4; i++) await Promise.resolve();
    expect(sounds.prepare(release, audio)).toBe(true);
  });

  it('plays each phase on the visual clock with the actual source and target pan', () => {
    const sounds = new CombatArenaAudio(),
      release = event();
    const playSfxSequence = vi.fn();
    const audio: SfxManagerContextProps = { playSfx: vi.fn(), playSfxSequence };
    sounds.prepare(release, audio);
    const pan = (id: string) => (id === 'player' ? -0.3 : 0.4);
    sounds.update(frame(release, 0, true), audio, pan);
    expect(playSfxSequence).not.toHaveBeenCalled();
    sounds.update(frame(release, 0.1), audio, pan);
    expect(playSfxSequence).toHaveBeenLastCalledWith([
      expect.objectContaining({
        file: 'spell.ogg',
        options: expect.objectContaining({
          pan: -0.3,
          panTo: expect.closeTo(0.4),
          delay: -0.025,
        }),
      }),
    ]);
    sounds.update(frame(release, 0.1), audio, pan);
    expect(playSfxSequence).toHaveBeenCalledTimes(1);
    sounds.update(frame(release, 0.3), audio, pan);
    expect(playSfxSequence).toHaveBeenLastCalledWith([
      expect.objectContaining({ file: 'hit.ogg' }),
    ]);
    sounds.update(frame(release, 0.4), audio, pan);
    expect(playSfxSequence).toHaveBeenLastCalledWith([
      expect.objectContaining({ file: 'tail.ogg' }),
    ]);
  });

  it('cancels pending requests at completion and active requests when leaving combat', () => {
    const sounds = new CombatArenaAudio(),
      release = event();
    const cancel = vi.fn();
    const audio: SfxManagerContextProps = { playSfx: vi.fn(() => cancel) };
    sounds.prepare(release, audio);
    sounds.update(frame(release, 0.1, true), audio, () => 0);
    sounds.update(frame(release, 0.6, false, true), audio, () => 0);
    expect(cancel).toHaveBeenCalledWith(true);
    const second = { ...release, id: 2 };
    sounds.prepare(second, audio);
    sounds.update(frame(second, 0.1, true), audio, () => 0);
    sounds.dispose();
    expect(cancel).toHaveBeenLastCalledWith();
  });
});
