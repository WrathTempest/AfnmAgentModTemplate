import { Buff, Technique } from '../../../../../types';
import { bloodCorruption } from '../../../blood/blood';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import {
  dancingWeaponFlag,
  metalShard,
  temperedTrigger,
  weaponReuseTrigger,
} from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/forgeBloodBlade.png';
import { flag } from '../../../../../util/flag';

const bloodBladeBoost: Buff = {
  name: 'Blood Blade Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Blood Blade</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const bloodBlade: Buff = {
  name: 'Blood Blade',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  type: ['weapon', 'blood'],
  initialState: {
    temper: '0',
  },
  tooltip: `After each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage per <name>Blood Corruption</name>.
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
  afterTechniqueEffects: [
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
        value: 0.1,
        stat: 'power',
        scaling: bloodCorruption.name,
        upgradeKey: 'power',
        eqn: `(${flag(bloodBladeBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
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
    bladeAngle: Math.PI / 4,
  },
};

export const forgeBloodBlade: Technique = {
  name: 'Forge Blood Blade',
  icon: icon,
  type: ['weapon', 'blood'],
  realm: 'pillarCreation',
  maxInstances: 1,
  tooltip:
    'Gain <name>Blood Blade</name>. If you already have <name>Blood Blade</name>, <num>double</num> its damage for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodBladeBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: bloodBlade,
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
        buff: bloodBlade,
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
      buff: bloodBlade,
      condition: {
        kind: 'buff',
        buff: bloodBlade,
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
