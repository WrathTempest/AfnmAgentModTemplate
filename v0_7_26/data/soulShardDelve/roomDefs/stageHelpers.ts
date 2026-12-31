import { cloneDeep } from 'lodash';
import { Blessing } from '../../../types/mysticalRegion';
import { BlessingStage, CombatStage, CurseStage, RewardStage } from '../../../types/soulShardDelve';
import { EnemyEntity } from '../../../types/entity';
import { randomInt } from '../../../util/randomInt';

export function applyDifficulty(enemy: EnemyEntity, difficultyMult: number): EnemyEntity {
  enemy.statMultipliers = {
    hp: (enemy.statMultipliers?.hp ?? 1) * difficultyMult,
    power: (enemy.statMultipliers?.power ?? 1) * difficultyMult,
  };
  return enemy;
}

export function mobStage(): CombatStage {
  return {
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.mob[randomInt(0, monsters.mob.length - 1)]),
        difficultyMult,
      );
      return [enemy];
    },
  };
}

export function eliteStage(): CombatStage {
  return {
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.elite[randomInt(0, monsters.elite.length - 1)]),
        difficultyMult,
      );
      return [enemy];
    },
  };
}

export function bossStage(): CombatStage {
  return {
    kind: 'combat',
    buildEnemies: (monsters, difficultyMult) => {
      const enemy = applyDifficulty(
        cloneDeep(monsters.boss[randomInt(0, monsters.boss.length - 1)]),
        difficultyMult,
      );
      return [enemy];
    },
  };
}

export function rewardStage(pool: string, increasedRarity: boolean): RewardStage {
  return { kind: 'reward', rewards: [{ pool, increasedRarity }] };
}

export function blessingStage(pool: Blessing[], count: number): BlessingStage {
  return { kind: 'blessing', blessingPool: pool, count };
}

export function curseStage(pool: Blessing[], count: number): CurseStage {
  return { kind: 'curse', cursePool: pool, count };
}
