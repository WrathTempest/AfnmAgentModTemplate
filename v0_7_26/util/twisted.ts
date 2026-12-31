import { shuffle, cloneDeep } from 'lodash';
import { Buff, EnemyEntity } from '../types';
import { tr } from './translation';
import icon from '../assets/blessing/twistedBuff.png';
import { randomInt } from 'mathjs';
import { twistedRemnant } from '../data/items/tokens/twistedRemnant';

const twistedBuff1: Buff = {
  name: 'Twisted Fury',
  icon: icon,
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
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 13,
};

const twistedBuff2: Buff = {
  name: 'Twisted Resurgence',
  icon: icon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: `power`,
      },
    },
  ],
  stacks: 1,
};

const twistedBuff3: Buff = {
  name: 'Twisted War Resistance',
  icon: icon,
  canStack: false,
  stats: {
    weaponResistance: {
      value: 10,
      stat: undefined,
    },
    fistResistance: {
      value: 10,
      stat: undefined,
    },
    bloodResistance: {
      value: 10,
      stat: undefined,
    },
  },
  stacks: 1,
};

const twistedBuff4: Buff = {
  name: 'Twisted Nature Resistance',
  icon: icon,
  canStack: false,
  stats: {
    celestialResistance: {
      value: 10,
      stat: undefined,
    },
    blossomResistance: {
      value: 10,
      stat: undefined,
    },
    cloudResistance: {
      value: 10,
      stat: undefined,
    },
  },
  stacks: 1,
};

const twistedBuff5: Buff = {
  name: 'Twisted Resistance',
  icon: icon,
  canStack: false,
  stats: {
    dr: {
      value: 5,
      stat: undefined,
    },
  },
  stacks: 1,
};

const twistedBuff6: Buff = {
  name: 'Twisted Revival',
  icon: icon,
  canStack: false,
  tooltip: `This creature endures a fatal round, restoring HP to <num>25%</num> and gaining <num>100%</num> damage resistance until the end of the round.`,
  stats: undefined,
  endurePercent: 0.25,
  stacks: 1,
};

export const twistedBuffs = [
  twistedBuff1,
  twistedBuff2,
  twistedBuff3,
  twistedBuff4,
  twistedBuff5,
  twistedBuff6,
];

export const twisted = (baseMonster: EnemyEntity): EnemyEntity => {
  const newEnemy = cloneDeep(baseMonster);

  newEnemy.name = 'Twisted ' + newEnemy.name;
  newEnemy.displayName = tr('Twisted {name}', {
    name: baseMonster.displayName ?? baseMonster.name,
  });

  newEnemy.drops.push({
    item: twistedRemnant,
    chance: 1,
    amount: 1,
  });

  newEnemy.imageScale *= 1.2;

  newEnemy.statMultipliers = {
    hp: (newEnemy.statMultipliers?.hp ?? 1) + 0.7,
    power: (newEnemy.statMultipliers?.power ?? 1) + 0.3,
  };

  const buffs = shuffle(twistedBuffs);
  const rng = randomInt(1, 5);
  const finalBuffs = buffs.slice(0, rng);

  const enemy = cloneDeep(newEnemy);

  if (!enemy.spawnCondition) {
    enemy.spawnCondition = {
      hpMult: 1,
      buffs: [],
    };
  }

  enemy.spawnCondition.buffs.push(...finalBuffs);

  if (enemy.phases) {
    enemy.phases = enemy.phases.map((phase) => {
      const newPhase = cloneDeep(phase);

      newPhase.statMultipliers = {
        hp: (newEnemy.statMultipliers?.hp ?? 1) + 0.7,
        power: (newEnemy.statMultipliers?.power ?? 1) + 0.3,
      };

      if (!newPhase.spawnCondition) {
        newPhase.spawnCondition = {
          hpMult: 1,
          buffs: [],
        };
      }
      newPhase.spawnCondition.buffs.push(...finalBuffs);
      return newPhase;
    });
  }

  return enemy;
};
