import { Buff, MountItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { getMountSpeed } from '../../../util/getMountSpeed';
import iconAsset from '../../../assets/item/mount/Voidflash.png';

const voidflashBuff: Buff = {
  name: 'Voidflash',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip: `For the first round of combat, gain <name>Void Attunement</name> based on the technique types you use.`,
  triggeredBuffEffects: [
    {
      trigger: 'technique.use.damageSelf',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Void Attunement: Self Damage',
            icon: iconAsset,
            canStack: true,
            stats: {
              power: {
                value: 0.02,
                stat: 'power',
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'technique.use.damage',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Void Attunement: Damage',
            icon: iconAsset,
            canStack: true,
            stats: {
              damageBoost: {
                value: 2,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'technique.use.barrier',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Void Attunement: Barrier',
            icon: iconAsset,
            canStack: true,
            stats: {
              barrierBoost: {
                value: 2,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'technique.use.heal',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Void Attunement: Healing',
            icon: iconAsset,
            canStack: true,
            stats: {
              healingBoost: {
                value: 2,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'technique.use.temporaryHealth',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Void Attunement: Temporary Health',
            icon: iconAsset,
            canStack: true,
            stats: {
              temphpBoost: {
                value: 2,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
};

export const voidflash: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.7),
  charisma: getClothingCharisma('lifeFlourishing', 0.1),
  buffs: [
    {
      buff: voidflashBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Voidflash',
  description:
    'Formed of ever-shifting void matter. When qi is run through this mount it twists and adapts, wrapping its rider in a shroud that seems to echo their movements with an uncanny mimicry.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidflashPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.9),
  charisma: getClothingCharisma('lifeFlourishing', 0.2),
  buffs: [
    {
      buff: voidflashBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Voidflash+',
  description:
    'Formed of ever-shifting void matter. When qi is run through this mount it twists and adapts, wrapping its rider in a shroud that seems to echo their movements with an uncanny mimicry.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidflashS: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 1.1),
  charisma: getClothingCharisma('lifeFlourishing', 0.3),
  buffs: [
    {
      buff: voidflashBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Voidflash S',
  description:
    'Formed of ever-shifting void matter. When qi is run through this mount it twists and adapts, wrapping its rider in a shroud that seems to echo their movements with an uncanny mimicry.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_speed', 'Speed'),
    alchemical: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const voidflashes = [voidflash, voidflashPlus, voidflashS];
