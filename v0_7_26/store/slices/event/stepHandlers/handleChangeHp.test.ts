import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import type { ChangeHpStep, EventStep } from '../../../../types/event';
import type { PlayerEntity, CombatEntity } from '../../../../types/entity';

/**
 * Regression test for issue #7532 (Dirtied Blades recuperation pill).
 *
 * The event HUD (`EventPlayerComponent`) renders the HP bar's max as
 * `getVariablesFromEntity(combatState).get('maxhp')`, which folds in every
 * active buff (equipment, pillar shards, event buffs). The heal clamp must
 * match the HUD's value so the bar lands at full instead of stopping at the
 * pre-combat-buff `stats.maxhp`. Reporter's screenshots showed exactly that:
 * HP went up but the HUD still read e.g. 181,705 / 193,205.
 *
 * No mocks: the player state below is real, and `createPlayerCombatEntity` /
 * `getVariablesFromEntity` are imported directly so the Vast Health +20%
 * pillar shard buff goes through the actual stat-aggregation pipeline.
 */

import { handleChangeHp } from './handleChangeHp';
import { dirtiedBladesOfTheNobles } from '../../../../data/quests/ziLiang/dirtiedBladesOfTheNobles';
import { createPlayerCombatEntity } from '../../../../util/createPlayerCombatEntity';
import { getVariablesFromEntity } from '../../../../util/getVariablesFromEntity';

// Real Vast Health +20% maxhp pillar shard buff, same shape as
// `src/util/resetPlayerHp.test.ts`'s `vastHealthBuff`.
const vastHealthBuff = {
  name: 'Vast Health',
  flag: 'Vast Health',
  icon: '',
  canStack: false,
  stacks: 1,
  stats: { maxhp: { value: 0.2, stat: 'maxhp' as const } },
} as unknown as CombatEntity['buffs'][number];

// Minimal player entity with the flesh stat needed to derive a non-zero
// `stats.maxhp`. Real `createPlayerCombatEntity` computes
// `physicalStats.flesh * expectedHpPerFlesh * scaling`.
const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    imageIndex: 0,
    realm: 'qiCondensation',
    realmProgress: 'Late',
    qi: 0,
    hp: 100,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: {
      eyes: 5,
      meridians: 5,
      dantian: 5,
      muscles: 5,
      digestion: 5,
      flesh: 50,
    },
    socialStats: {
      age: 20,
      lifespan: 1000,
      battlesense: 0,
      pillsPerRound: 1,
      charisma: 0,
    },
    affinities: {
      fist: 0,
      blossom: 0,
      weapon: 0,
      cloud: 0,
      blood: 0,
      celestial: 0,
      none: 0,
    },
    reputation: {},
    stances: [],
    knownTechniques: [],
    clothing: undefined,
    talismans: [],
    artefacts: [],
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: [],
    background: [],
    ...overrides,
  }) as unknown as PlayerEntity;

const makeState = (player: PlayerEntity): RootState =>
  ({
    player: { player },
    breakthrough: {},
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

// Locate the recuperation pill choice's changeHp step in the actual quest tree.
// The quest ships a vitality-multiplier-scaled heal; the clamp tests below use
// it as the input to handleChangeHp so the assertion lands on the resulting HP,
// not on the authored literal.
const findRecuperationChangeHp = (): ChangeHpStep => {
  let found: ChangeHpStep | undefined;
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (!node || typeof node !== 'object') return;
    const rec = node as Record<string, unknown>;
    if (rec.text === 'Use a recuperation pill' && Array.isArray(rec.children)) {
      const step = (rec.children as EventStep[]).find(
        (s): s is ChangeHpStep => s.kind === 'changeHp',
      );
      if (step) found = step;
    }
    Object.values(rec).forEach(walk);
  };
  walk(dirtiedBladesOfTheNobles.steps);
  if (!found) throw new Error('Could not locate the recuperation pill changeHp step');
  return found;
};

describe('handleChangeHp - clamp at the HUD max (issue #7532)', () => {
  const step = findRecuperationChangeHp();

  it('clamps the heal up to the HUD max when a +X% maxhp buff is active', () => {
    const player = makePlayer({
      hp: 4_000_000,
      monthBuffs: [vastHealthBuff] as PlayerEntity['monthBuffs'],
    });
    const state = makeState(player);

    handleChangeHp(state, step, {});

    const combatState = createPlayerCombatEntity(state.player.player, state.breakthrough);
    const hudMax = getVariablesFromEntity(combatState).get('maxhp') ?? combatState.stats.maxhp;

    // With Vast Health (+20%), combat max is strictly larger than OOC max.
    expect(hudMax).toBeGreaterThan(combatState.stats.maxhp);
    expect(state.player.player.hp).toBe(hudMax);
  });

  it('clamps at the HUD max, not the OOC base, when a maxhp buff is active', () => {
    const player = makePlayer({
      hp: 10_000_000,
      monthBuffs: [vastHealthBuff] as PlayerEntity['monthBuffs'],
    });
    const state = makeState(player);

    handleChangeHp(state, step, {});

    const combatState = createPlayerCombatEntity(state.player.player, state.breakthrough);
    const hudMax = getVariablesFromEntity(combatState).get('maxhp') ?? combatState.stats.maxhp;

    expect(hudMax).toBeGreaterThan(combatState.stats.maxhp);
    expect(state.player.player.hp).toBe(hudMax);
  });
});

describe('event damage reporting', () => {
  it('reports the positive amount actually lost when damage reaches the one-HP floor', () => {
    const state = makeState(makePlayer({ hp: 100 }));
    handleChangeHp(state, { kind: 'changeHp', amount: '-200' }, {});
    expect(state.player.player.hp).toBe(1);
    expect(state.gameEvent.textHistory.at(-1)?.text).toBe('You take <num>99</num> damage.');
  });

  it('reports ordinary damage without a negative sign', () => {
    const state = makeState(makePlayer({ hp: 100 }));
    handleChangeHp(state, { kind: 'changeHp', amount: '-20' }, {});
    expect(state.player.player.hp).toBe(80);
    expect(state.gameEvent.textHistory.at(-1)?.text).toBe('You take <num>20</num> damage.');
  });
});
