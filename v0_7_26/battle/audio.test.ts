import { describe, expect, it, vi } from 'vitest';
import type {
  BattleSnapshot,
  BattleVisualEvent,
} from '../types/battleSimulation';
import type { BattleArt } from '../types/battleArt';
import type { SfxSequenceEntry } from '../types/combatAudio';
import { nativeVfx } from '../data/vfx/techniques/native';
import { combatHit } from '../data/audio/combat/hit';
import { combatMix } from '../data/audio/combatMix';
import { BattleAudio } from './audio';
function fixture() {
  const art: BattleArt = {
    name: 'area strike',
    icon: '',
    type: 'special',
    school: 'fist',
    role: 'striker',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
    castTime: 1,
    cooldown: 4,
    effects: [],
    vfx: [
      {
        ...nativeVfx,
        attack: nativeVfx.attack.map((action) => ({
          ...action,
          audio: undefined,
        })),
        audio: {
          name: 'test',
          release: [],
          support: [],
          impact: [
            {
              name: 'impact',
              file: 'spell.ogg',
              volume: 1,
              tail: { file: 'decay.ogg', delay: 0.4 },
            },
          ],
        },
      },
    ],
  };
  const snapshot: BattleSnapshot = {
    version: 1,
    encounter: {
      name: 'test',
      description: '',
      background: '',
      width: 20,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
      capacity: 10,
      enemies: [],
    },
    formation: { name: '', units: [], treasures: [] },
    roster: [],
    actors: [],
    fields: [],
    effects: [],
    cohorts: [],
    visuals: [],
    tick: 0,
    remainder: 0,
    random: 42,
    sequence: 0,
    waves: [],
  };
  const battle = new BattleAudio(snapshot, 0);
  const playSfxSequence =
    vi.fn<(entries: readonly SfxSequenceEntry[]) => void>();
  const audio = { playSfx: vi.fn(), playSfxSequence };
  const impact = (target: number, caster = 1): BattleVisualEvent => ({
    id: ++snapshot.sequence,
    time: 1,
    kind: 'damage',
    caster,
    target,
    from: { x: 2, y: 2 },
    to: { x: 10 + target / 10, y: 2 },
    art,
    amount: 100,
  });
  return { art, snapshot, battle, audio, impact };
}
describe('battle audio mix', () => {
  it('plays one area spell and its decay with all contacts in a shared action sequence', () => {
    const { battle, snapshot, audio, impact } = fixture();
    snapshot.visuals = Array.from({ length: 12 }, (_, index) =>
      impact(index + 2),
    );
    battle.update(snapshot, 1, audio);
    expect(audio.playSfxSequence).toHaveBeenCalledOnce();
    const entries = audio.playSfxSequence.mock.calls.flatMap(([cue]) => cue);
    expect(
      entries.every((entry) => entry.options?.mixProfile === 'battle'),
    ).toBe(true);
    expect(entries.filter((entry) => entry.file === 'spell.ogg')).toHaveLength(
      1,
    );
    expect(entries.filter((entry) => entry.file === 'decay.ogg')).toHaveLength(
      1,
    );
    expect(
      entries.filter((entry) => entry.file === combatHit.file),
    ).toHaveLength(12);
    const spell = entries.find((entry) => entry.file === 'spell.ogg');
    const decay = entries.find((entry) => entry.file === 'decay.ogg');
    expect(decay?.volume).toBe(spell?.volume);
    expect(decay?.options?.mixGroup).toBe(spell?.options?.mixGroup);
    expect(
      entries
        .filter((entry) => entry.file === combatHit.file)
        .every((entry) => entry.options?.mixGroup !== spell?.options?.mixGroup),
    ).toBe(true);
    // Mass battles must not inherit the shared bus's foreground duel boost.
    expect(
      (spell?.volume ?? Infinity) * combatMix.duelGain,
    ).toBeLessThanOrEqual(combatMix.gain);
  });
  it('keeps independent simultaneous casters audible instead of treating them as area copies', () => {
    const { battle, snapshot, audio, impact } = fixture();
    snapshot.visuals = Array.from({ length: 20 }, (_, index) =>
      impact(30, index + 1),
    );
    battle.update(snapshot, 1, audio);
    const entries = audio.playSfxSequence.mock.calls.flatMap(([cue]) => cue);
    expect(audio.playSfxSequence).toHaveBeenCalledTimes(20);
    expect(entries.filter((entry) => entry.file === 'spell.ogg')).toHaveLength(
      20,
    );
    expect(
      entries.filter((entry) => entry.file === combatHit.file),
    ).toHaveLength(20);
    expect(
      entries.every((entry) => entry.volume > 0 && !entry.options?.limit),
    ).toBe(true);
  });
});
