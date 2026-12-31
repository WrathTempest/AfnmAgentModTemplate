import { describe, expect, it } from 'vitest';
import {
  maddenedScavengerCelestial,
  maddenedScavengerWeapon,
} from '../data/monsters/qiCondensation/maddenedScavenger';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { advanceRound, beginRound, initCombat } from './combatActions';
import type { CurrentCombatState } from '../types/combat';
import type { CombatState } from '../types/reduxState';
import type { PlayerEntity } from '../types/entity';

const makePlayer = (): PlayerEntity => ({
  realm: 'qiCondensation',
  realmProgress: 'Early',
  qi: 0,
  hp: 100000,
  sex: 'male',
  forename: 'Test',
  surname: 'Player',
  physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
  socialStats: {
    pillsPerRound: 1,
    lifespan: 100,
    age: 20,
    charisma: 0,
    battlesense: 0,
    craftskill: 0,
    artefactslots: 0,
    talismanslots: 0,
    condenseEfficiency: 0,
    pillReplication: 0,
  },
  affinities: { weapon: 0, blood: 0, fist: 0, celestial: 0, cloud: 0, blossom: 0, none: 0 },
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
});

const drainRound = (state: CurrentCombatState): CurrentCombatState => {
  while (state.roundState) {
    state = advanceRound(state);
  }
  return state;
};

describe('scavenger equipment after an enemy transition (issue #12689)', () => {
  it('loads the Celestial scavenger talisman before its first stance', () => {
    const player = makePlayer();
    const firstEnemy = maddenedScavengerWeapon;
    const nextEnemy = maddenedScavengerCelestial;
    const breakthrough = { previous: {} };
    const payload: CombatState = {
      player,
      playerState: createPlayerCombatEntity(player, breakthrough),
      breakthrough,
      enemies: [firstEnemy, nextEnemy],
      enemyState: createEnemyCombatEntity(firstEnemy, {}),
      background: '',
      screenEffect: 'rain',
    };

    let state = initCombat(payload, {}, []);
    state.enemyState!.stats.hp = 0;
    state = drainRound(beginRound(state));

    expect(state.enemyState?.name).toBe(nextEnemy.name);
    expect(state.enemyState?.buffs.some((buff) => buff.name === 'Moonlight')).toBe(true);

    state = drainRound(beginRound(state));
    expect(
      state.combatLog.some(
        (entry) =>
          entry.meta?.failed &&
          (entry.meta.failedResource === 'Moonlight' || entry.meta.failedResource === 'Sunlight'),
      ),
    ).toBe(false);
  });
});
