import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { ClothingItem } from '../../../types/item';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getClothingDefense, getScaledStat } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/clothing/shadowShroud.png';

export const shadowShroud: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Shroud',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.075,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 2),
              stat: undefined,
            },
          },
          barrierMitigation: {
            value: 1,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 25,
              stat: undefined,
            },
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
  name: 'Shadow Shroud',
  description:
    'Beautifully woven robes laced with intricate formations that channel the corrupting energies of the Yinying mine. In their base form, they offer little protection, but as the shadows of the mine touch the robes, they are drawn through, condensed into qi, and transformed into a shroud of power that protects the wearer.',
  icon,
  stacks: 0,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const shadowShroudPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Shroud+',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.098,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.13 * 20,
              ),
              stat: undefined,
            },
          },
          barrierMitigation: {
            value: 2,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 25,
              stat: undefined,
            },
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
  name: 'Shadow Shroud+',
  description:
    'Beautifully woven robes laced with intricate formations that channel the corrupting energies of the Yinying mine. In their base form, they offer little protection, but as the shadows of the mine touch the robes, they are drawn through, condensed into qi, and transformed into a shroud of power that protects the wearer.',
  icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const shadowShroudS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.1),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Shroud S',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.12,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'flatPower',
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.16 * 20,
              ),
              stat: undefined,
              upgradeKey: 'flatPower',
            },
          },
          barrierMitigation: {
            value: 3,
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'flatBarrierMit',
            max: {
              value: 25,
              stat: undefined,
              upgradeKey: 'barrierMitMax',
            },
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
  name: 'Shadow Shroud S',
  description:
    'Beautifully woven robes laced with intricate formations that channel the corrupting energies of the Yinying mine. In their base form, they offer little protection, but as the shadows of the mine touch the robes, they are drawn through, condensed into qi, and transformed into a shroud of power that protects the wearer.',
  icon,
  stacks: 0,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('flatPower', 'Power', {
        threshold: 3,
        tooltip:
          'Increase <name>Power</name> per <name>Shadow Sickness</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('flatBarrierMit', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> per <name>Shadow Sickness</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('barrierMitMax', 'Barrier Effectiveness', {
        tooltip:
          'Increase maximum <name>Barrier Effectiveness</name> granted by <num>{change}%</num>',
      }),
  },
};

export const shadowShroudUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
  },
  buffs: [
    {
      buff: {
        name: 'Shadow Shroud U (V)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.12,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'flatPower',
            max: {
              value: Math.floor(
                getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.16 * 20,
              ),
              stat: undefined,
              upgradeKey: 'flatPower',
            },
          },
          barrierMitigation: {
            value: 3,
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'flatBarrierMit',
            max: {
              value: 35,
              stat: undefined,
              upgradeKey: 'barrierMitMax',
            },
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
  name: 'Shadow Shroud U (V)',
  description:
    'Beautifully woven robes laced with intricate formations that channel the corrupting energies of the Yinying mine. In their base form, they offer little protection, but as the shadows of the mine touch the robes, they are drawn through, condensed into qi, and transformed into a shroud of power that protects the wearer.',
  icon,
  stacks: 0,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: shadowShroudS,
  upgradeHarmonies: shadowShroudS.upgradeHarmonies,
};

export const shadowShrouds = [shadowShroud, shadowShroudPlus, shadowShroudS, shadowShroudUV];
