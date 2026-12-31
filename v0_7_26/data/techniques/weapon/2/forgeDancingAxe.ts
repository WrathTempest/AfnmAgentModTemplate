import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalShard, temperedTrigger, weaponReuseTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeAxe.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const dancingAxeBoost: Buff = {
  name: 'Dancing Axe Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Dancing Axe</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const dancingAxe: Buff = {
  name: 'Dancing Axe',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  type: 'weapon',
  buffType: dancingWeaponFlag,
  initialState: {
    temper: '0',
  },
  tooltip: `Before each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage. This damage has <num>+50%</num> <name>Critical Multiplier</name>.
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
    count: 2,
    mode: 'more',
    allowTriggers: true,
  },
  beforeTechniqueEffects: [
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.25,
        stat: 'power',
        upgradeKey: 'power',
        eqn: `(${flag(dancingAxeBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
        keepEqnForTooltip: true,
      },
      statChanges: {
        critmultiplier: {
          value: 50,
          stat: undefined,
          eqn: `${flag(dancingAxeBoost.name)} ? 2 : 1`,
        },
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

export const forgeDancingAxe: Technique = {
  name: 'Forge Dancing Axe',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Axe</name>. If you already have <name>Dancing Axe</name>, <num>double</num> its damage and <name>Critical Multiplier</name> for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: dancingAxeBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: dancingAxe,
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
        buff: dancingAxe,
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
      buff: dancingAxe,
      condition: {
        kind: 'buff',
        buff: dancingAxe,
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
