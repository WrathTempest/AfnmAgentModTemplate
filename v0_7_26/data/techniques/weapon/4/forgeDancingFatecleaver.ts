import { fatecleaverVfx } from '../../../vfx/signatures/fatecleaver';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalShard, temperedTrigger, weaponReuseTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeFatecleaver.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

const fatecleaverSharpenTrigger = 'FatecleaverSharpen';

const dancingFatecleaver: Buff = {
  vfx: [fatecleaverVfx],
  name: 'Dancing Fatecleaver',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  isDroplet: true,
  type: 'weapon',
  initialState: {
    temper: '0',
    bladeActive: '0',
  },
  tooltip: `Before each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage.
  <br />
    This is a <name>Dancing Weapon</name>.`,
  stateTooltip: `<br />
  <name>Temper</name>: <num>+{temper}</num>
  <br />
  Each <name>Temper</name> increases the damage of the weapon by <num>10%</num>.
  `,
  beforeTechniqueEffects: [
    {
      kind: 'setState',
      key: 'bladeActive',
      value: { value: 0, stat: undefined },
      mode: 'set',
    },
    {
      kind: 'setState',
      key: 'bladeActive',
      value: { value: 1, stat: undefined },
      mode: 'set',
      condition: {
        kind: 'buff',
        buff: metalShard,
        mode: 'more',
        count: 3,
      },
    },
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: {
        value: 3,
        stat: undefined,
      },
      condition: {
        kind: 'buff',
        buff: metalShard,
        mode: 'more',
        count: 3,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: 'bladeActive > 0',
      },
      amount: {
        value: 2.5,
        stat: 'power',
        upgradeKey: 'power',
        eqn: `(1 + 0.1 * temper)`,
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
    {
      trigger: fatecleaverSharpenTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'temper',
          value: {
            value: 10,
            stat: undefined,
          },
          mode: 'add',
        },
      ],
    },
  ],
  priority: -6,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'arc',
    bladeAngle: Math.PI * 0.75,
  },
};

export const forgeDancingFatecleaver: Technique = {
  name: 'Forge Dancing Fatecleaver',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Fatecleaver</name>. If you already have <name>Dancing Fatecleaver</name>, temper it <num>10</num> times instead.',
  effects: [
    {
      kind: 'trigger',
      triggerKey: fatecleaverSharpenTrigger,
      condition: {
        kind: 'buff',
        buff: dancingFatecleaver,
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
        buff: dancingFatecleaver,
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
      buff: dancingFatecleaver,
      condition: {
        kind: 'buff',
        buff: dancingFatecleaver,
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
