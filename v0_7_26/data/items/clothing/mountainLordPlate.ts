import { ClothingItem, expectedPowerPerMuscle } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { metalFragment } from '../../techniques/weapon/weapon';

import icon from '../../../assets/item/clothing/mountainLordPlate.png';

export const mountainLordPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.6),
  stats: {
    defense: getClothingDefense('pillarCreation', 2),
    artefactpower: Math.floor(
      getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.075,
    ),
    weaponBoost: 10,
  },
  name: 'Mountain Lord Plate',
  description:
    'The metal that forms this plate is primed to shatter away to absorb the damage of any blows that impact it. These flying metal pieces can then be utilised by weapon cultivators into deadly contraptions. Once they have served that purpose, the shards fly back and reassemble into the plate, ready to absorb the next blow.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Mountain Lord Plate',
        icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, gain {buffSelf.amount} of <name>Metal Fragments</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 3,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const mountainLordPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.7),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.5),
    artefactpower: Math.floor(
      getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.1,
    ),
    weaponBoost: 20,
  },
  name: 'Mountain Lord Plate+',
  description:
    'The metal that forms this plate is primed to shatter away to absorb the damage of any blows that impact it. These flying metal pieces can then be utilised by weapon cultivators into deadly contraptions. Once they have served that purpose, the shards fly back and reassemble into the plate, ready to absorb the next blow.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Mountain Lord Plate+',
        icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, gain {buffSelf.amount} of <name>Metal Fragments</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 4,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const mountainLordPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 3),
    artefactpower: Math.floor(
      getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.125,
    ),
    weaponBoost: 30,
  },
  name: 'Mountain Lord Plate S',
  description:
    'The metal that forms this plate is primed to shatter away to absorb the damage of any blows that impact it. These flying metal pieces can then be utilised by weapon cultivators into deadly contraptions. Once they have served that purpose, the shards fly back and reassemble into the plate, ready to absorb the next blow.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Mountain Lord Plate S',
        icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, gain {buffSelf.amount} of <name>Metal Fragments</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 5,
                  stat: undefined,
                  upgradeKey: 'fragmentStacks',
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_weaponBoost', 'Weapon Boost'),
    resonance: harmonyStacksStep('fragmentStacks', metalFragment.name, 5),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const mountainLordPlateUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 3),
    artefactpower: Math.floor(
      getScaledStat('lifeFlourishing', 'Late', expectedPowerPerMuscle) * 0.125,
    ),
    weaponBoost: 40,
  },
  name: 'Mountain Lord Plate U (VI)',
  description:
    'The metal that forms this plate is primed to shatter away to absorb the damage of any blows that impact it. These flying metal pieces can then be utilised by weapon cultivators into deadly contraptions. Once they have served that purpose, the shards fly back and reassemble into the plate, ready to absorb the next blow.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: mountainLordPlateS,
  upgradeHarmonies: mountainLordPlateS.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: 'Mountain Lord Plate U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, gain {buffSelf.amount} of <name>Metal Fragments</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: metalFragment,
                amount: {
                  value: 7,
                  stat: undefined,
                  upgradeKey: 'fragmentStacks',
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const mountainLordPlates = [
  mountainLordPlate,
  mountainLordPlatePlus,
  mountainLordPlateS,
  mountainLordPlateUVI,
];
