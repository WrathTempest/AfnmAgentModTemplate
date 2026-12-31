import { describe, expect, it } from 'vitest';
import { advanceRoundBurst, beginRound } from '../../combat/combatActions';
import { updateEnemyStance } from '../../combat/enemyBehaviour';
import { registerTriggerEffectFunc } from '../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../combat/effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../../types/combat';
import type { EnemyEntity, PlayerEntity } from '../../types/entity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { zhiwuIncursionQuestStarted } from '../quests/zhiwuIncursionFlags';
import { moonlight, sunlight } from '../techniques/celestial/celestial';
import { zhiwu } from './zhiwu';

const makeDummyPlayer = (fighter: EnemyEntity): PlayerEntity => ({
  imageIndex: 0,
  realm: fighter.realm,
  realmProgress: fighter.realmProgress,
  qi: 0,
  hp: 10000,
  sex: 'male',
  forename: fighter.name,
  surname: '',
  physicalStats: { eyes: 0, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
  socialStats: {
    battlesense: 0,
    craftskill: 0,
    age: 0,
    lifespan: 100,
    charisma: 0,
    artefactslots: 0,
    talismanslots: 0,
    condenseEfficiency: 0,
    pillsPerRound: 1,
    pillReplication: 0,
  },
  affinities: { weapon: 0, blood: 0, fist: 0, celestial: 0, cloud: 0, blossom: 0, none: 0 },
  stances: [],
  reputation: {},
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

describe('Zhiwu Pillar Creation combat build', () => {
  it('funds its celestial attacks through setup and repeated stance cycles', () => {
    registerTriggerEffectFunc(triggerEffectsImpl);
    const definition = zhiwu.definitions.find((entry) => entry.realm === 'pillarCreation');
    const build = definition?.stats[0]?.stats;
    if (!definition || !build) throw new Error('Missing Zhiwu Pillar Creation build');

    const fighter: EnemyEntity = {
      ...build,
      name: zhiwu.name,
      image: zhiwu.image,
      imageScale: 1,
      realm: definition.realm,
      realmProgress: definition.realmProgress,
    };
    const target: EnemyEntity = {
      ...fighter,
      name: 'Training target',
      stances: [{ name: 'idle', techniques: [] }],
      stanceRotation: [{ kind: 'single', stance: 'idle' }],
      rotationOverrides: [],
      talismans: [],
    };
    const player = createEnemyCombatEntity(fighter, {});
    const enemy = createEnemyCombatEntity(target, {});
    player.entityType = 'Player';
    // Keep the target alive long enough to exercise multiple complete rotations.
    enemy.stats.hp = 1e12;
    enemy.stats.maxhp = 1e12;
    let state: CurrentCombatState = {
      player: makeDummyPlayer(fighter),
      playerState: player,
      breakthrough: undefined,
      playerStanceData: undefined,
      enemies: [target],
      foughtEnemies: [],
      enemyState: enemy,
      lastEnemyStance: undefined,
      currentPhase: 0,
      allPhases: [target],
      phaseTransitioning: false,
      roundNum: 0,
      roundState: undefined,
      consumedPills: 0,
      playerEffectTracking: {},
      enemyEffectTracking: {},
      stanceTracking: {},
      partyStanceTracking: {},
      pillTracking: {},
      autoUseRowTracking: {},
      loot: [],
      kills: [],
      qi: 0,
      combatState: undefined,
      combatLog: [],
      gameFlags: { [zhiwuIncursionQuestStarted]: 1 },
      precalculatedLoot: [],
      lootBurstTriggered: false,
      lootBurstQueue: [],
    };

    for (let round = 0; round < 5; round++) {
      if (!state.playerState || !state.enemyState) throw new Error('Combat ended unexpectedly');
      updateEnemyStance(fighter, state.playerState, state.enemyState, state);
      const stance = state.playerState.stance.name;
      state = advanceRoundBurst(beginRound(state));
      expect(state.combatLog.filter((entry) => entry.meta?.failed)).toEqual([]);
      expect(state.combatLog.filter((entry) => entry.path === 'combat.error')).toEqual([]);
      const light = state.playerState?.buffs.find(
        (buff) => buff.name === (stance === 'setup' ? moonlight.name : sunlight.name),
      );
      expect(light?.stacks).toBeGreaterThanOrEqual(5);
    }
    for (const technique of ['Sun Blast', 'Moon Blast', 'Vicious Bloom']) {
      expect(state.playerState?.effectTracking[technique]?.damage).toBeGreaterThan(0);
    }
  });
});
