import Prando from 'prando';
import { initCombat, beginRound, advanceRoundBurst } from '../../combat/combatActions';
import { dropRenderOutput } from '../../combat/dropRenderOutput';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { setExpressionRandomSource } from '../../util/evalExpNoFloor';
import type { CombatEntity } from '../../types/entity';

import { advancingFist } from '../../data/techniques/fist/1/advancingFist';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { getExpectedBonusHp, getFlatHealth } from '../../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../../util/getExpectedPlayerPower';
import { getScaledStat, getExpectedPhysicalStat } from '../../util/entityUtils';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { realms, realmProgress } from '../../types/realm';
import { expectedDefensePerSkin } from '../../types/stat';
import type { EnemyEntity, PlayerEntity, Stance } from '../../types/entity';
import type { CombatState, BreakthroughSliceState } from '../../types/reduxState';
import type { Technique } from '../../types/technique';
import { invalidateEntityHash } from '../../util/combatEntityHash';

const FLAGS: Record<string, number> = {};
const EMPTY_BREAKTHROUGH: BreakthroughSliceState = { previous: {} };

export function setupCombatState(enemy: EnemyEntity): CombatState {
  const stance: string[] = [];
  for (let i = 0; i < getTechniqueSlots(enemy.realm); i++) {
    stance.push(advancingFist.name);
  }

  const playerEntity: PlayerEntity = {
    imageIndex: 0,
    realm: enemy.realm,
    realmProgress: enemy.realmProgress,
    qi: 0,
    hp: getFlatHealth(enemy.realm, enemy.realmProgress),
    sex: 'male',
    forename: '',
    surname: '',
    physicalStats: {
      eyes: 0,
      meridians: getExpectedPhysicalStat(enemy.realm),
      dantian: getExpectedPhysicalStat(enemy.realm),
      muscles: getExpectedPhysicalStat(enemy.realm),
      digestion: getExpectedPhysicalStat(enemy.realm),
      flesh: getExpectedPhysicalStat(enemy.realm),
    },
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
    affinities: {
      weapon: 0,
      blood: 0,
      fist: (realms.indexOf(enemy.realm) - 1 + realmProgress.indexOf(enemy.realmProgress) / 3) * 20,
      celestial: 0,
      cloud: 0,
      blossom: 0,
      none: 0,
    },
    stances: [{ name: 'attack', techniques: stance }],
    reputation: {},
    knownTechniques: [{ name: advancingFist.name }],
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
  };

  const playerCombatEntity = createPlayerCombatEntity(playerEntity, EMPTY_BREAKTHROUGH);
  playerCombatEntity.stats.power = getExpectedPlayerPower(enemy.realm, enemy.realmProgress);
  playerCombatEntity.stats.maxhp =
    getFlatHealth(enemy.realm, enemy.realmProgress) *
    getExpectedBonusHp(enemy.realm, enemy.realmProgress);
  playerCombatEntity.stats.hp = playerCombatEntity.stats.maxhp;
  playerCombatEntity.stats.defense = getScaledStat(
    enemy.realm,
    enemy.realmProgress,
    expectedDefensePerSkin,
  );
  invalidateEntityHash(playerCombatEntity);

  const testTechnique: Technique = {
    name: 'Test Attack',
    icon: 'none',
    type: 'none',
    effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
  };
  const pureDamageSlot: Stance = {
    name: 'attack',
    techniques: Array.from({ length: getTechniqueSlots(enemy.realm) }, () => testTechnique),
  };
  playerCombatEntity.stance = pureDamageSlot;
  playerCombatEntity.stances = [pureDamageSlot];

  const enemyCombatState = createEnemyCombatEntity(enemy, FLAGS);

  return {
    player: playerEntity,
    playerState: playerCombatEntity,
    breakthrough: EMPTY_BREAKTHROUGH,
    enemies: [enemy],
    enemyState: enemyCombatState,
    background: '',
    screenEffect: 'rain',
  };
}

export interface GuidanceRating {
  rounds: number;
  censored: boolean;
  damagePerRound: number;
  earlyDamagePerRound: number;
  totalDamage: number;
  hpDamagePerRound: number;
  referenceHp: number;
  power: number;
  hp: number;
  failedTechniques: string[];
  failedCasts: number;
  successfulCasts: number;
  referenceKnockouts: number;
}

// A winning trial can rely on bonuses that the NPC does not inherit.
export function hasUsableRotation(
  rating: Pick<GuidanceRating, 'successfulCasts' | 'failedCasts'>,
): boolean {
  return rating.successfulCasts > 0 && rating.failedCasts === 0;
}

function sum(entity: CombatEntity, key: 'damage' | 'damageToHealth'): number {
  return Object.values(entity.effectTracking ?? {}).reduce((s, t) => s + t[key], 0);
}
export function benchmarkGuidance(enemy: EnemyEntity, seed: string): GuidanceRating {
  const rng = new Prando(seed),
    originalRandom = Math.random,
    random = () => rng.next(),
    restore = setExpressionRandomSource(random);
  Math.random = random;
  try {
    let combat = initCombat(setupCombatState(enemy), {}, []);
    dropRenderOutput(combat);
    if (!combat.playerState || !combat.enemyState) throw new Error('Missing combat entities');
    const power = combat.enemyState.stats.power,
      hp = combat.enemyState.stats.maxhp,
      referenceHp = combat.playerState.stats.maxhp,
      basePower = combat.playerState.stats.power;
    let rounds = 0,
      earlyDamage = 0,
      referenceKnockouts = 0;
    const failed = new Set<string>();
    let failedCasts = 0;
    let successfulCasts = 0;
    for (let round = 1; round <= 50; round++) {
      combat = beginRound(combat);
      if (!combat.playerState) throw new Error('Missing reference');
      mutateCombatEntity(combat.playerState, (e) => {
        e.stats.hp = e.stats.maxhp;
      });
      mutateCombatEntity(combat.playerState, (e) => {
        e.stats.power = basePower * (round <= 10 ? 1 : Math.pow(1.25, round - 10));
      });
      combat = advanceRoundBurst(combat, (step) => {
        if (step.playerState) {
          if (step.playerState.stats.hp <= 0) referenceKnockouts++;
          mutateCombatEntity(step.playerState, (e) => {
            e.stats.hp = e.stats.maxhp;
          });
        }
      });
      if (!combat.playerState || !combat.enemyState) throw new Error('Missing combat entities');
      for (const entry of combat.combatLog) {
        if (entry.path === 'combat.error') throw new Error(JSON.stringify(entry));
        if (entry.entity !== 'Enemy') continue;
        if (entry.meta?.executedTechnique) successfulCasts++;
        if (entry.meta?.failed) {
          failedCasts++;
          failed.add(
            `${entry.path.split('.technique.').pop()}:${entry.meta.failedResource ?? 'condition'}`,
          );
        }
      }
      rounds = round;
      if (round <= 10) earlyDamage = sum(combat.enemyState, 'damage');

      // Keep the reference alive between steps and at round boundaries. Retain all buffs and barrier.
      mutateCombatEntity(combat.playerState, (e) => {
        e.stats.hp = e.stats.maxhp;
      });
      dropRenderOutput(combat);
      if (combat.enemyState.stats.hp <= 0) break;
    }
    if (!combat.enemyState) throw new Error('Missing final enemy');
    const damage = sum(combat.enemyState, 'damage');
    const result = {
      rounds,
      censored: combat.enemyState.stats.hp > 0,
      damagePerRound: (damage / referenceHp / rounds) * 100,
      earlyDamagePerRound: (earlyDamage / referenceHp / Math.min(rounds, 10)) * 100,
      totalDamage: (damage / referenceHp) * 100,
      hpDamagePerRound: (sum(combat.enemyState, 'damageToHealth') / referenceHp / rounds) * 100,
      referenceHp,
      power,
      hp,
      failedTechniques: [...failed],
      failedCasts,
      successfulCasts,
      referenceKnockouts,
    };
    if (
      !Object.values(result)
        .filter((v) => typeof v === 'number')
        .every(Number.isFinite)
    )
      throw new Error('Non-finite metric');
    return result;
  } finally {
    Math.random = originalRandom;
    restore();
  }
}
