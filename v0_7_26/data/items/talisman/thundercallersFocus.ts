import { TalismanItem } from '../../../types/item';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/thundercallersFocus.png';
import { thunderAspect } from '../../techniques/cloud/cloud';
import { thunderlordsFocus, thunderlordsFocusPlus, thunderlordsFocusS } from './thunderlordsFocus';

export const thundercallersFocus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Thundercaller's Focus",
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          "For each <name>Thunder</name> you gain, gain <num>1</num> <name>Thundercaller's Fury</name>.",
        interceptBuffEffects: [
          {
            buff: thunderAspect,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: "Thundercaller's Fury",
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.05,
                      stat: 'power',
                      scaling: 'stacks',
                      max: {
                        value: 0.05 * 15,
                        stat: 'power',
                      },
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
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
  name: "Thundercaller's Focus",
  description:
    'This talisman is so attuned with the power of the storm that even the slightest surge of cloud sends it sparking with power. In the presence of a true cultivator of cloud that power is amplified into devastating bolts of lightning that shred even the toughest foes.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const thundercallersFocusPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Thundercaller's Focus+",
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          "For each <name>Thunder</name> you gain, gain <num>1</num> <name>Thundercaller's Fury+</name>.",
        interceptBuffEffects: [
          {
            buff: thunderAspect,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: "Thundercaller's Fury+",
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.075,
                      stat: 'power',
                      scaling: 'stacks',
                      max: {
                        value: 0.075 * 15,
                        stat: 'power',
                      },
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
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
  name: "Thundercaller's Focus+",
  description:
    'This talisman is so attuned with the power of the storm that even the slightest surge of cloud sends it sparking with power. In the presence of a true cultivator of cloud that power is amplified into devastating bolts of lightning that shred even the toughest foes.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const thundercallersFocusS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Thundercaller's Focus S",
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          "For each <name>Thunder</name> you gain, gain {buffSelf.amount} <name>Thundercaller's Fury S</name>.",
        interceptBuffEffects: [
          {
            buff: thunderAspect,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: "Thundercaller's Fury S",
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.1,
                      stat: 'power',
                      scaling: 'stacks',
                      upgradeKey: 'power',
                      max: {
                        value: 0.1 * 15,
                        stat: 'power',
                        upgradeKey: 'powerMax',
                      },
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
                  upgradeKey: 'stacks',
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
  name: "Thundercaller's Focus S",
  description:
    'This talisman is so attuned with the power of the storm that even the slightest surge of cloud sends it sparking with power. In the presence of a true cultivator of cloud that power is amplified into devastating bolts of lightning that shred even the toughest foes.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('power', 'Power', {
        tooltip:
          "Increase the <name>Power</name> each <name>Thundercaller's Fury</name> grants by <num>{change}%</num>",
      }),
    // A whole extra stack per Thunder doubles the build rate, so it sits at the
    // far end of the scale rather than the standard four-tier step.
    alchemical: harmonyStatStep('stacks', "Thundercaller's Fury", 13, {
        step: 1,
        tooltip:
          "Increase the <name>Thundercaller's Fury</name> gained per <name>Thunder</name> by <num>{change}</num>",
      }),
    inscription: harmonyStatUpgrade('powerMax', 'Power', {
        tooltip:
          "Increase the <name>Power</name> cap on <name>Thundercaller's Fury</name> by <num>{change}%</num>",
      }),
  },
};

export const thundercallersFocusUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: "Thundercaller's Focus U (V)",
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          "For each <name>Thunder</name> you gain, gain <num>1</num> <name>Thundercaller's Fury S (V)</name>.",
        interceptBuffEffects: [
          {
            buff: thunderAspect,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: "Thundercaller's Fury U (V)",
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.125,
                      stat: 'power',
                      scaling: 'stacks',
                      upgradeKey: 'power',
                      max: {
                        value: 0.125 * 15,
                        stat: 'power',
                        upgradeKey: 'powerMax',
                      },
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
                  upgradeKey: 'stacks',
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
  name: "Thundercaller's Focus U (V)",
  description:
    'This talisman is so attuned with the power of the storm that even the slightest surge of cloud sends it sparking with power. In the presence of a true cultivator of cloud that power is amplified into devastating bolts of lightning that shred even the toughest foes.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: thundercallersFocusS,
  upgradeHarmonies: thundercallersFocusS.upgradeHarmonies,
};

export const thundercallersFocuss = [
  thundercallersFocus,
  thundercallersFocusPlus,
  thundercallersFocusS,
  thundercallersFocusUV,
  thunderlordsFocus,
  thunderlordsFocusPlus,
  thunderlordsFocusS,
];
