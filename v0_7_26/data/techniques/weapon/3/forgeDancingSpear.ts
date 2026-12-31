import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalShard, temperedTrigger, weaponReuseTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeSpear.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const dancingSpearBoost: Buff = {
  name: 'Dancing Spear Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Dancing Spear</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const dancingSpear: Buff = {
  name: 'Dancing Spear',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  type: 'weapon',
  initialState: {
    temper: '0',
  },
  tooltip: `Before each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage.
  <br />
    This is a <name>Dancing Weapon</name>.`,
  stateTooltip: `<br />
  <name>Temper</name>: <num>+{temper}</num>
  <br />
  Each <name>Temper</name> increases the damage of the weapon by <num>10%</num>.
  `,
  condition: {
    kind: 'buff',
    buff: metalShard,
    count: 1,
    mode: 'more',
    allowTriggers: true,
  },
  beforeTechniqueEffects: [
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.72,
        stat: 'power',
        upgradeKey: 'power',
        eqn: `(${flag(dancingSpearBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
        keepEqnForTooltip: true,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: temperedTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'temper',
          value: {
            value: 1,
            stat: undefined,
          },
          mode: 'add',
        },
      ],
    },
  ],
  priority: -5,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'arc',
    bladeAngle: -Math.PI / 4,
  },
};

export const forgeDancingSpear: Technique = {
  name: 'Forge Dancing Spear',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Spear</name>. If you already have <name>Dancing Spear</name>, <num>double</num> its damage for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: dancingSpearBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: dancingSpear,
        count: 1,
        mode: 'equal',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      triggerKey: weaponReuseTrigger,
      condition: {
        kind: 'buff',
        buff: dancingSpear,
        count: 1,
        mode: 'equal',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: dancingSpear,
      condition: {
        kind: 'buff',
        buff: dancingSpear,
        count: 0,
        mode: 'equal',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
