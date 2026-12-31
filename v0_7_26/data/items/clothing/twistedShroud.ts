import { ClothingItem } from '../../../types';
import { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/clothing/TwistedShroud.png';

const buff: Buff = {
  name: 'Twisted Shroud',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip: `Gain <name>Twisted Attunement</name> based on the technique types you use.`,
  triggeredBuffEffects: [
    {
      trigger: 'technique.use.damageSelf',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Twisted Attunement: Self Damage',
            icon: iconAsset,
            canStack: true,
            stats: {
              power: {
                value: 0.05,
                stat: 'power',
                scaling: 'stacks',
              },
            },
            stacks: 1,
            onRoundEffects: [{ kind: 'negate' }],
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
            name: 'Twisted Attunement: Damage',
            icon: iconAsset,
            canStack: true,
            stats: {
              damageBoost: {
                value: 5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
            onRoundEffects: [{ kind: 'negate' }],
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
            name: 'Twisted Attunement: Barrier',
            icon: iconAsset,
            canStack: true,
            stats: {
              barrierBoost: {
                value: 5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
            onRoundEffects: [{ kind: 'negate' }],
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
            name: 'Twisted Attunement: Healing',
            icon: iconAsset,
            canStack: true,
            stats: {
              healingBoost: {
                value: 5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
            onRoundEffects: [{ kind: 'negate' }],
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
            name: 'Twisted Attunement: Temporary Health',
            icon: iconAsset,
            canStack: true,
            stats: {
              temphpBoost: {
                value: 5,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
            onRoundEffects: [{ kind: 'negate' }],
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

export const twistedShroud: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 7,
    temphpBoost: 7,
    barrierBoost: 7,
  },
  buffs: [{ buff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Twisted Shroud',
  description:
    'Formed of ever-shifting dark material, fallen from the heavens. Working such materials are difficult to the extreme, as formations and inscriptions are distorted by its natural impermanence. However, those masters of the crafting arts who can set the material to their will can produce armaments that rival those of the emperors of old.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const twistedShroudPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 9,
    temphpBoost: 9,
    barrierBoost: 9,
  },
  buffs: [{ buff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Twisted Shroud+',
  description:
    'Formed of ever-shifting dark material, fallen from the heavens. Working such materials are difficult to the extreme, as formations and inscriptions are distorted by its natural impermanence. However, those masters of the crafting arts who can set the material to their will can produce armaments that rival those of the emperors of old.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const twistedShroudS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 11,
    temphpBoost: 11,
    barrierBoost: 11,
  },
  buffs: [{ buff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Twisted Shroud S',
  description:
    'Formed of ever-shifting dark material, fallen from the heavens. Working such materials are difficult to the extreme, as formations and inscriptions are distorted by its natural impermanence. However, those masters of the crafting arts who can set the material to their will can produce armaments that rival those of the emperors of old.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    enhancingEcho: harmonyStatUpgrade('stats_barrierBoost', 'Barrier Boost'),
    resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const twistedShrouds = [twistedShroud, twistedShroudPlus, twistedShroudS];
