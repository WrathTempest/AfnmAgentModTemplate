import icon from '../../../assets/item/talisman/CeladonBloom.png';
import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const celadonBloom: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Celadon Bloom',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'After each technique, for each unique active <name>Pill</name> buff, heal {afterTechnique.[0].amount}, gain {afterTechnique.[1].amount} barrier, and cleanse {afterTechnique.[2].amount} <name>Toxicity</name>.',
        afterTechniqueEffects: [
          {
            kind: 'heal',
            amount: {
              value: 0.05,
              stat: 'power',
              scaling: 'unique_Pill',
              upgradeKey: 'bloomHealing',
            },
          },
          {
            kind: 'barrier',
            amount: {
              value: 0.05,
              stat: 'power',
              scaling: 'unique_Pill',
              upgradeKey: 'bloomBarrier',
            },
          },
          {
            kind: 'cleanseToxicity',
            amount: {
              value: 0.01,
              stat: 'maxtoxicity',
              scaling: 'unique_Pill',
              upgradeKey: 'bloomCleanse',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Celadon Bloom',
  description:
    'A dark jade disc engraved with six closed petals. Each distinct pill qi flowing through your meridians lights another petal, and the talisman rests warm against your skin.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('bloomCleanse', 'Toxicity Cleansing', {
        tooltip:
          'Increase the <name>Toxicity</name> cleansed by <name>Celadon Bloom</name> per unique active <name>Pill</name> buff by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('bloomBarrier', 'Barrier', {
        tooltip:
          'Increase the barrier gained from <name>Celadon Bloom</name> per unique active <name>Pill</name> buff by <num>{change}%</num>',
      }),
    enhancingEcho: harmonyStatUpgrade('bloomHealing', 'Healing', {
        tooltip:
          'Increase the healing from <name>Celadon Bloom</name> per unique active <name>Pill</name> buff by <num>{change}%</num>',
      }),
  },
};
