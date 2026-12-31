import { TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/SkinofGoldTalismanIII.png';

const sublimeHarmonies: TalismanItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('temphpBoost', 'Temporary Health Boost'),
  forge: harmonyStatUpgrade('barrierConversion', 'Barrier to Temporary Health'),
};

export const skinOfGoldTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Skin of Gold Talisman (III)',
        icon: iconAsset,
        canStack: false,
        stats: {},
        tooltip:
          'You no longer gain barrier. Instead, gain temporary health equal to <num>10%</num> of the barrier you would have gained.',
        techniqueAmplifierEffects: [
          {
            appliesTo: ['barrier'],
            amplifier: {
              value: 0,
              stat: undefined,
            },
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.1,
                  stat: undefined,
                  eqn: 'originalAmount',
                },
              },
            ],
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
  name: 'Skin of Gold Talisman (III)',
  description:
    'The golden skin is the defining feature of any fist cultivator, a shimmering shell that denotes the power and arts they are channelling. Shifting ones natural barrier to such a style is exceedingly difficult, and as such talismans such as these were developed by the sect to aid this to happen almost automatically. Much strength is lost through the process, but what remains still gives a sheen that makes those of the nine mountains stand far above the lesser masses.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const skinOfGoldTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Skin of Gold Talisman (V)',
        icon: iconAsset,
        canStack: false,
        stats: {
          temphpBoost: {
            value: 10,
            stat: undefined,
            upgradeKey: 'temphpBoost',
          },
        },
        tooltip:
          'You no longer gain barrier. Instead, gain temporary health equal to {amplifier.[0].amount.percent} of the barrier you would have gained.',
        techniqueAmplifierEffects: [
          {
            appliesTo: ['barrier'],
            amplifier: {
              value: 0,
              stat: undefined,
            },
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.1,
                  stat: undefined,
                  eqn: 'originalAmount',
                  upgradeKey: 'barrierConversion',
                },
              },
            ],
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
  name: 'Skin of Gold Talisman (V)',
  description:
    'The golden skin is the defining feature of any fist cultivator, a shimmering shell that denotes the power and arts they are channelling. Shifting ones natural barrier to such a style is exceedingly difficult, and as such talismans such as these were developed by the sect to aid this to happen almost automatically. Much strength is lost through the process, but what remains still gives a sheen that makes those of the nine mountains stand far above the lesser masses.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: sublimeHarmonies,
};

export const skinOfGoldTalismans = [skinOfGoldTalismanIII, skinOfGoldTalismanV];
