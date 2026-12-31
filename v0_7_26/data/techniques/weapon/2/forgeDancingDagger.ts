import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import {
  dancingWeaponFlag,
  metalFragment,
  metalShard,
  temperedTrigger,
  weaponReuseTrigger,
} from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeDagger.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const dancingDaggerBoost: Buff = {
  name: 'Dancing Dagger Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Dancing Dagger</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const dancingDagger: Buff = {
  name: 'Dancing Dagger',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  type: 'weapon',
  initialState: {
    temper: '0',
  },
  tooltip: `Before each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage and create {buffSelf.amount} of {buffSelf.buff}.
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
        value: 0.27,
        stat: 'power',
        upgradeKey: 'power',
        eqn: `(${flag(dancingDaggerBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
        keepEqnForTooltip: true,
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `(${flag(dancingDaggerBoost.name)} ? 2 : 1)`,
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
  priority: -4,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'arc',
    bladeAngle: Math.PI * 0.75,
  },
};

export const forgeDancingDagger: Technique = {
  name: 'Forge Dancing Dagger',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Dagger</name>. If you already have <name>Dancing Dagger</name>, <num>double</num> its damage and fragment generation for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: dancingDaggerBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: dancingDagger,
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
        buff: dancingDagger,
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
      buff: dancingDagger,
      condition: {
        kind: 'buff',
        buff: dancingDagger,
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
