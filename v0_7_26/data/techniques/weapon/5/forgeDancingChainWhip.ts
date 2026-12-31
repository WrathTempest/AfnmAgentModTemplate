import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import {
  dancingWeaponFlag,
  metalFragment,
  metalShard,
  temperedTrigger,
  weaponReuseTrigger,
} from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeChainWhip.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const dancingChainWhipBoost: Buff = {
  name: 'Dancing Chain Whip Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Dancing Chain Whip</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const dancingChainWhip: Buff = {
  name: 'Dancing Chain Whip',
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
        value: 0.18,
        stat: 'power',
        upgradeKey: 'power',
        eqn: `(${flag(dancingChainWhipBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
        keepEqnForTooltip: true,
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 2,
        stat: undefined,
        eqn: `(${flag(dancingChainWhipBoost.name)} ? 2 : 1)`,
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
    bladeAngle: Math.PI / 3,
  },
};

export const forgeDancingChainWhip: Technique = {
  name: 'Forge Dancing Chain Whip',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Chain Whip</name>. If you already have <name>Dancing Chain Whip</name>, <num>double</num> its damage and fragment generation for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: dancingChainWhipBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: dancingChainWhip,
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
        buff: dancingChainWhip,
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
      buff: dancingChainWhip,
      condition: {
        kind: 'buff',
        buff: dancingChainWhip,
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
