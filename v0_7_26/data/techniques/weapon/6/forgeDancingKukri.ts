import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalShard, temperedTrigger, weaponReuseTrigger } from '../weapon';

import icon from '../../../../assets/techniques/weapon/DancingKukri.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

// A single stacking buff represents the whole set of Dancing Kukris: each stack
// is one kukri. Before each technique every stack consumes 2 Metal Shards to
// deal one kukri's worth of damage. `metalConsumable` is the number of kukris
// the current shard pool can afford (2 shards each), capped at the stack count;
// this drives the consume amount and the combined damage. Any kukri the pool
// cannot afford breaks (loses its stack); the rest survive.
const metalConsumable = 'min(stacks, floor(Metal_Shard / 2))';

const dancingKukri: Buff = {
  name: 'Dancing Kukri',
  icon: icon,
  canStack: true,
  stats: undefined,
  flag: dancingWeaponFlag,
  type: 'weapon',
  buffType: dancingWeaponFlag,
  initialState: {
    temper: '0',
  },
  tooltip: `Before each technique each <name>Dancing Kukri</name> consumes {consumeSelf.amount.value} {consumeSelf.buff} to deal {damage.amount} damage. Any <name>Dancing Kukri</name> without enough {consumeSelf.buff} to consume breaks.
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
  removeOnConditionFailed: true,
  beforeTechniqueEffects: [
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: {
        value: 2,
        stat: undefined,
        eqn: metalConsumable,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'power',
        eqn: metalConsumable,
        customScaling: { multiplier: 0.1, scaling: 'temper' },
      },
    },
    {
      // Break only the kukris the shard pool could not afford; the rest survive.
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
        eqn: `-(stacks - ${metalConsumable})`,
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
    bladeAngle: -Math.PI / 3,
  },
};

export const forgeDancingKukri: Technique = {
  name: 'Forge Dancing Kukri',
  icon: icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  tooltip:
    'Gain a <name>Dancing Kukri</name>. There is no limit to the number of <name>Dancing Kukris</name> you can have active at once.',
  effects: [
    {
      kind: 'trigger',
      triggerKey: weaponReuseTrigger,
      condition: {
        kind: 'buff',
        buff: dancingKukri,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: dancingKukri,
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
