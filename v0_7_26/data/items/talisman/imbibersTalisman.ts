import { TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/imbibersTalisman.png';

export const imbibersTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Imbibers Talisman',
        icon,
        canStack: false,
        stats: {
          pillsPerRound: {
            value: 1,
            stat: undefined,
          },
          itemEffectiveness: {
            value: 20,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Imbibers Talisman',
  description:
    "A talisman commonly borne by the Celadon Flame Brewers, it augments the bearer's body to quickly absorb the energies of a pill, allowing for rapid consumption in the chaos of battle.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const pillFiendsTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Pill Fiends Talisman',
        icon,
        canStack: false,
        stats: {
          pillsPerRound: {
            value: 2,
            stat: undefined,
            upgradeKey: 'pillsPerRound',
          },
          itemEffectiveness: {
            value: 40,
            stat: undefined,
            upgradeKey: 'itemEff',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Pill Fiends Talisman',
  description:
    "A talisman borne by the Essence Refiners of the Celadon Flame Brewers, it augments the bearer's body to quickly absorb the energies of a pill, allowing for rapid consumption in the chaos of battle.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('itemEff', 'Item Effectiveness', {
        tooltip: 'Increase <name>Item Effectiveness</name> by <num>{change}%</num>',
      }),
  },
};

export const pillFiendsTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Pill Fiends Talisman U (VI)',
        icon,
        canStack: false,
        stats: {
          pillsPerRound: {
            value: 2,
            stat: undefined,
            upgradeKey: 'pillsPerRound',
          },
          itemEffectiveness: {
            value: 55,
            stat: undefined,
            upgradeKey: 'itemEff',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Pill Fiends Talisman U (VI)',
  description:
    "A talisman borne by the Essence Refiners of the Celadon Flame Brewers, it augments the bearer's body to quickly absorb the energies of a pill, allowing for rapid consumption in the chaos of battle.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: pillFiendsTalisman,
  upgradeHarmonies: pillFiendsTalisman.upgradeHarmonies,
};
