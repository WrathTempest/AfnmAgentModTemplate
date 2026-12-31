import { fragmentCannonVfx } from '../../../vfx/signatures/fragmentCannon';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import {
  dancingWeaponFlag,
  metalFragment,
  metalShard,
  temperedTrigger,
  weaponReuseTrigger,
} from '../weapon';

import { flag } from '../../../../util/flag';
import { splinterBoreBuff } from '../manual/6/splinterBore';
import icon from '../../../../assets/techniques/weapon/shardCannon.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

const cannonBoost: Buff = {
  name: 'Fragment Cannon Boost',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    '<num>Doubles</num> the damage of <name>Fragment Cannon</name>. Removed at the end of the round.',
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const shardCost = `(${flag(splinterBoreBuff.name)} > 0 ? 2 : 1)`;

const shardCannon: Buff = {
  name: 'Fragment Cannon',
  vfx: [fragmentCannonVfx],
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  flag: dancingWeaponFlag,
  buffType: dancingWeaponFlag,
  tooltip: `Whenever a <name>Metal Fragment</name> is created consume it to charge the cannon. After each technique, expend the charges to deal {damage.amount} damage per charge. Additionally, before each technique consume {consumeSelf.amount} of {consumeSelf.buff}. If there is not enough {consumeSelf.buff} to consume, the cannon breaks.
  <br />
    This is a <name>Dancing Weapon</name>.`,
  initialState: {
    fragmentShots: '0',
    temper: '0',
  },
  stateTooltip: `<br />
  Charges: <num>{fragmentShots}</num>
  <br />
  <name>Temper</name>: <num>+{temper}</num>
  <br />
  Each <name>Temper</name> increases the damage of the weapon by <num>10%</num>.
  `,
  beforeTechniqueEffects: [
    {
      kind: 'negate',
      condition: { kind: 'condition', condition: `${flag(metalShard.name)} < ${shardCost}` },
    },
    {
      kind: 'consumeSelf',
      buff: metalShard,
      condition: { kind: 'condition', condition: `${flag(metalShard.name)} >= ${shardCost}` },
      amount: { value: 1, stat: undefined, eqn: shardCost, keepEqnForTooltip: true },
    },
  ],
  interceptBuffEffects: [
    {
      buff: metalFragment,
      blockAmount: { value: 1, stat: undefined, eqn: 'incoming' },
      effects: [
        {
          kind: 'setState',
          key: 'fragmentShots',
          mode: 'add',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'intercepted',
          },
        },
      ],
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: temperedTrigger,
      effects: [
        { kind: 'setState', key: 'temper', mode: 'add', value: { value: 1, stat: undefined } },
      ],
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: 'fragmentShots > 0',
      },
      amount: {
        value: 0.31,
        stat: 'power',
        scaling: 'fragmentShots',
        eqn: `(${flag(cannonBoost.name)} ? 2 : 1) * (${flag(splinterBoreBuff.name)} > 0 ? 1 + 0.05 * fragmentShots : 1)`,
        customScaling: { multiplier: 0.1, scaling: 'temper' },
        upgradeKey: 'power',
      },
    },
    {
      kind: 'setState',
      key: 'fragmentShots',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  priority: -5,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'arc',
  },
};

export const forgeShardCannon: Technique = {
  name: 'Forge Shard Cannon',
  displayName: 'Forge Fragment Cannon',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  maxInstances: 1,
  tooltip:
    'Gain {[2].buff}. If you already have one, <num>double</num> its damage for the rest of the round instead.',
  effects: [
    {
      kind: 'buffSelf',
      buff: cannonBoost,
      hideBuff: true,
      condition: { kind: 'buff', buff: shardCannon, count: 1, mode: 'equal' },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'trigger',
      triggerKey: weaponReuseTrigger,
      condition: { kind: 'buff', buff: shardCannon, count: 1, mode: 'equal' },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: shardCannon,
      condition: { kind: 'buff', buff: shardCannon, count: 0, mode: 'equal' },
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
