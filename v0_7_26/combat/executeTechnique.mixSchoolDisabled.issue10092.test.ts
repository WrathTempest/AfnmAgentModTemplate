/**
 * Issue #10092: a mix-school technique should fire as long as at least one
 * of its declared schools is enabled.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { executeTechnique, executeArtefactTechnique } from './executeTechnique';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { formationCelestialSigil } from '../data/techniques/none/formations/sigil/celestialSigil';
import type { CombatEntity, CombatArtefact } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics, type CombatStatsMap } from '../types/stat';
import type { Technique } from '../types/technique';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000, ...overrideStats },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({ techniques: [], used: [], doneUltimate: false });

const makeMixSchoolTechnique = (types: ('fist' | 'weapon')[]): Technique => ({
  name: `Mix ${types.join('+')}`,
  icon: '',
  type: types,
  effects: [{ kind: 'damage', amount: { value: 0, stat: 'power' } }],
});

const hasElementFailureLog = (state: CurrentCombatState): boolean =>
  state.combatLog.some(
    (entry) =>
      entry.meta?.failed === true &&
      typeof entry.meta.failedResource === 'string' &&
      entry.meta.failedResource.startsWith('element:'),
  );

describe('Issue #10092: mix school tech should trigger when at least one school is enabled', () => {
  it('triggers a [fist, weapon] technique when only fist is disabled', () => {
    const player = makeEntity({ fistDisabled: 1, weaponDisabled: 0 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      makeMixSchoolTechnique(['fist', 'weapon']),
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1',
    );

    expect(hasElementFailureLog(combatState)).toBe(false);
    expect(player.animations).not.toContain('failedTechnique');
    expect(player.vfxCues?.[0]?.technique.type).toEqual(['fist', 'weapon']);
  });

  it('still blocks a [fist, weapon] technique when both schools are disabled', () => {
    const player = makeEntity({ fistDisabled: 1, weaponDisabled: 1 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      makeMixSchoolTechnique(['fist', 'weapon']),
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1',
    );

    expect(hasElementFailureLog(combatState)).toBe(true);
    expect(player.animations).toContain('failedTechnique');
    expect(player.vfxCues).toBeUndefined();
  });

  it('still blocks a single-school fist technique when fist is disabled (regression)', () => {
    const player = makeEntity({ fistDisabled: 1, weaponDisabled: 0 });
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    const fistOnly: Technique = {
      name: 'Fist Only',
      icon: '',
      type: 'fist',
      effects: [{ kind: 'damage', amount: { value: 0, stat: 'power' } }],
    };

    executeTechnique(fistOnly, player, enemy, makeRoundState(), combatState, 'combat.round.1');

    expect(hasElementFailureLog(combatState)).toBe(true);
    expect(player.animations).toContain('failedTechnique');
  });

  it.each([
    { school: 'Celestial', stats: { celestialDisabled: 0, noneDisabled: 1 } },
    { school: 'Neutral', stats: { celestialDisabled: 1, noneDisabled: 0 } },
  ])('allows Formation: Celestial Sigil under a $school vow', ({ stats }) => {
    const player = makeEntity(stats);
    const enemy = makeEntity();
    const combatState = makeCombatState(player, enemy);

    executeTechnique(
      formationCelestialSigil,
      player,
      enemy,
      makeRoundState(),
      combatState,
      'combat.round.1',
    );

    expect(hasElementFailureLog(combatState)).toBe(false);
    expect(player.animations).not.toContain('failedTechnique');
  });
});

describe('autonomous VFX conditions', () => {
  it('projects only ordinary technique effects that passed their conditions', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const state = makeCombatState(player, enemy);
    const technique: Technique = {
      name: 'Conditional release',
      icon: '',
      type: 'fist',
      effects: [
        {
          kind: 'damage',
          condition: { kind: 'chance', percentage: 0 },
          amount: { value: 1, stat: 'power' },
        },
        { kind: 'barrier', amount: { value: 0.5, stat: 'power' } },
      ],
    };
    executeTechnique(technique, player, enemy, makeRoundState(), state, 'combat.round.1');
    expect(
      player.vfxCues?.map((cue) => cue.technique.effects.map((effect) => effect.kind)),
    ).toEqual([['barrier']]);
    expect(enemy.stats.hp).toBe(100000);
    expect(technique.effects).toHaveLength(2);
  });

  it('does not queue an ordinary release when every effect is skipped', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const state = makeCombatState(player, enemy);
    executeTechnique(
      {
        name: 'Skipped release',
        icon: '',
        type: 'fist',
        effects: [
          {
            kind: 'damage',
            condition: { kind: 'chance', percentage: 0 },
            amount: { value: 1, stat: 'power' },
          },
        ],
      },
      player,
      enemy,
      makeRoundState(),
      state,
      'combat.round.1',
    );
    expect(player.vfxCues).toBeUndefined();
  });

  it('does not roll a chance condition again to decide whether to show an effect', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    const state = makeCombatState(player, enemy);
    const artefact: CombatArtefact = {
      kind: 'artefact',
      name: 'Chance Mirror',
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: 'mundane',
      techniques: [],
      animations: [],
    };
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      executeArtefactTechnique(
        {
          icon: '',
          effects: [
            {
              kind: 'damage',
              condition: { kind: 'chance', percentage: 0 },
              amount: { value: 1, stat: 'artefactpower' },
            },
          ],
        },
        artefact,
        player,
        enemy,
        state,
      );
      expect(random).toHaveBeenCalledTimes(1);
      expect(player.vfxCues).toBeUndefined();
    } finally {
      random.mockRestore();
    }
  });
});
