import { cloneDeep } from 'lodash';
import { Buff, EnemyEntity } from '../types';
import { tr } from './translation';
import { realmbreakerCoreMap, realmbreakerCores } from '../data/items/material/realmbreakerCore';

const realmbreakerBuff1: Buff = {
  name: 'Realmbreaker Surge',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 9,
};

const realmbreakerBuff2: Buff = {
  name: 'Realmbreaker Protection',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 5,
        stat: 'power',
      },
    },
  ],
  stacks: 1,
};

const realmbreakerBuff3: Buff = {
  name: 'Realmbreaker Fury',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const realmbreakerBuff4: Buff = {
  name: 'Realmbreaker Resilience',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const realmbreakerBuff5: Buff = {
  name: 'Realmbreaker Regeneration',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'heal',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
  stacks: 1,
};

const realmbreakerBuff6: Buff = {
  name: 'Realmbreaker Accuracy',
  icon: realmbreakerCores[0].icon,
  canStack: true,
  stats: {
    critchance: {
      value: 25,
      stat: undefined,
    },
    critmultiplier: {
      value: 150,
      stat: undefined,
    },
  },
  stacks: 1,
};

export const realmbreakerBuffs = [
  realmbreakerBuff1,
  realmbreakerBuff2,
  realmbreakerBuff3,
  realmbreakerBuff4,
  realmbreakerBuff5,
  realmbreakerBuff6,
];

export const realmbreaker = (baseMonster: EnemyEntity): EnemyEntity[] => {
  const newEnemy = cloneDeep(baseMonster);

  newEnemy.name += ' Realmbreaker';
  newEnemy.displayName = tr('{name} Realmbreaker', {
    name: baseMonster.displayName ?? baseMonster.name,
  });

  newEnemy.drops.push({
    item: realmbreakerCoreMap[newEnemy.realm],
    chance: 1,
    amount: 1,
  });

  newEnemy.statMultipliers = {
    hp: (newEnemy.statMultipliers?.hp ?? 1) + 0.4,
    power: (newEnemy.statMultipliers?.power ?? 1) + 0.4,
  };

  return realmbreakerBuffs.map((buff) => {
    const enemy = cloneDeep(newEnemy);

    if (!enemy.spawnCondition) {
      enemy.spawnCondition = {
        hpMult: 1,
        buffs: [],
      };
    }

    enemy.spawnCondition.buffs.push({
      ...buff,
    });

    if (enemy.phases) {
      enemy.phases = enemy.phases.map((phase) => {
        const newPhase = cloneDeep(phase);

        newPhase.statMultipliers = {
          hp: (newPhase.statMultipliers?.hp ?? 1) + 0.4,
          power: (newPhase.statMultipliers?.power ?? 1) + 0.4,
        };

        if (!newPhase.spawnCondition) {
          newPhase.spawnCondition = {
            hpMult: 1,
            buffs: [],
          };
        }
        newPhase.spawnCondition.buffs.push({
          ...buff,
        });
        return newPhase;
      });
    }

    return enemy;
  });
};
