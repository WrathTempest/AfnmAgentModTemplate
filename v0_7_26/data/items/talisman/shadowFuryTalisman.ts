import { TalismanItem } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/talisman/shadowFuryTalisman.png';

export const shadowFuryTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Shadow Fury',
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
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.1 * 20,
              ),
              stat: undefined,
            },
          },
          critmultiplier: {
            value: 8,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 10 * 20,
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
  name: 'Shadow Fury Talisman',
  description:
    'A talisman tuned to empower itself in the presence of the shadows of the Yinying mine. As the corrupting energies of those shadows touch the talisman, they are drawn through, condensed into qi, and transformed into a surge of power that rampages through the wearer.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const shadowFuryTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Shadow Fury+',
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
          critmultiplier: {
            value: 11,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 15 * 20,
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
  name: 'Shadow Fury Talisman+',
  description:
    'A talisman tuned to empower itself in the presence of the shadows of the Yinying mine. As the corrupting energies of those shadows touch the talisman, they are drawn through, condensed into qi, and transformed into a surge of power that rampages through the wearer.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const shadowFuryTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Shadow Fury S',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.12,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'power',
            max: {
              value: Math.floor(
                getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.16 * 20,
              ),
              stat: undefined,
              upgradeKey: 'powerMax',
            },
          },
          critmultiplier: {
            value: 15,
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'critmult',
            max: {
              value: 20 * 20,
              stat: undefined,
              upgradeKey: 'critMax',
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
  name: 'Shadow Fury Talisman S',
  description:
    'A talisman tuned to empower itself in the presence of the shadows of the Yinying mine. As the corrupting energies of those shadows touch the talisman, they are drawn through, condensed into qi, and transformed into a surge of power that rampages through the wearer.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('powerMax', 'Power', {
        threshold: 4,
        tooltip: 'Increase maximum <name>Power</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('critMax', 'Crit Multiplier', {
        tooltip: 'Increase maximum <name>Crit Multiplier</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('critmult', 'Crit Multiplier', {
        tooltip:
          'Increase <name>Crit Multiplier</name> per <name>Shadow Sickness</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('power', 'Power', {
        threshold: 4,
        tooltip:
          'Increase <name>Power</name> per <name>Shadow Sickness</name> by <num>{change}%</num>',
      }),
  },
};

export const shadowFuryTalismanUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Shadow Fury U (V)',
        icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.12,
            ),
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'power',
            max: {
              value: Math.floor(
                getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.16 * 20,
              ),
              stat: undefined,
              upgradeKey: 'powerMax',
            },
          },
          critmultiplier: {
            value: 19,
            stat: undefined,
            scaling: shadowSickness.name,
            upgradeKey: 'critmult',
            max: {
              value: 25 * 20,
              stat: undefined,
              upgradeKey: 'critMax',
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
  name: 'Shadow Fury Talisman U (V)',
  description:
    'A talisman tuned to empower itself in the presence of the shadows of the Yinying mine. As the corrupting energies of those shadows touch the talisman, they are drawn through, condensed into qi, and transformed into a surge of power that rampages through the wearer.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: shadowFuryTalismanS,
  upgradeHarmonies: shadowFuryTalismanS.upgradeHarmonies,
};

export const shadowFuryTalismans = [
  shadowFuryTalisman,
  shadowFuryTalismanPlus,
  shadowFuryTalismanS,
  shadowFuryTalismanUV,
];
