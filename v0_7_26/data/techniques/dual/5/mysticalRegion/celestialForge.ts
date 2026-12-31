import { Buff, Technique } from '../../../../../types';
import { moonlight, sunlight } from '../../../celestial/celestial';

import icon from '../../../../../assets/techniques/dual/celestialForge.png';
import {
  dancingWeaponFlag,
  metalShard,
  temperedTrigger,
  weaponReuseTrigger,
} from '../../../weapon/weapon';
import { createDamageUpgradeMap, createBarrierUpgradeMap } from '../../../mastery/createUpgradeMap';
import { flag } from '../../../../../util/flag';
import { celestialHexahedronVfx } from '../../../../vfx/signatures/celestial-hexahedron';

const dancingCelestialHexahedronBoost: Buff = {
  name: 'Dancing Celestial Hexahedron Boost',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage and barrier of <name>Dancing Celestial Hexahedron</name>. Removed at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const dancingCelestialHexahedron: Buff = {
  name: 'Dancing Celestial Hexahedron',
  icon: icon,
  canStack: false,
  stats: undefined,
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  type: ['weapon', 'celestial'],
  initialState: {
    temper: '0',
  },
  tooltip: `After each technique consume {consumeSelf.amount} of {consumeSelf.buff} to deal {damage.amount} damage if there is <name>Sunlight</name> and gain {barrier.amount} barrier if there is <name>Moonlight</name>.
  <br />
    This is a <name>Dancing Weapon</name>.`,
  stateTooltip: `<br />
  <name>Temper</name>: <num>+{temper}</num>
  <br />
  Each <name>Temper</name> increases the damage and barrier of the weapon by <num>10%</num>.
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
      condition: {
        kind: 'buff',
        buff: sunlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.65,
        stat: 'power',
        upgradeKey: 'damage',
        eqn: `(${flag(dancingCelestialHexahedronBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
        keepEqnForTooltip: true,
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: moonlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.65,
        stat: 'power',
        upgradeKey: 'barrier',
        eqn: `(${flag(dancingCelestialHexahedronBoost.name)} ? 2 : 1) * (1 + 0.1 * temper)`,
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
  vfx: [celestialHexahedronVfx],
  combatImage: {
    image: icon,
    position: 'floating',
    flight: 'hover',
    offset: { x: 88, y: -30 },
  },
};

export const celestialForge: Technique = {
  name: 'Forge Celestial Hexahedron',
  icon: icon,
  type: ['celestial', 'weapon'],
  realm: 'pillarCreation',
  maxInstances: 1,
  tooltip:
    'Gain <name>Dancing Celestial Hexahedron</name>. If you already have <name>Dancing Celestial Hexahedron</name>, <num>double</num> its damage and barrier for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: dancingCelestialHexahedronBoost,
      hideBuff: true,
      condition: {
        kind: 'buff',
        buff: dancingCelestialHexahedron,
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
        buff: dancingCelestialHexahedron,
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
      buff: dancingCelestialHexahedron,
      condition: {
        kind: 'buff',
        buff: dancingCelestialHexahedron,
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
    damage: createDamageUpgradeMap('damage', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
