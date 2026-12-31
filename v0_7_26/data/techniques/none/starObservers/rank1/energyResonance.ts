import { Technique } from '../../../../../types';
import { createUpgradeMapSimple, createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/energyResonance.png';
import fist from '../../../../../assets/blessing/fistAttunement.png';
import blossom from '../../../../../assets/blessing/blossomAttunement.png';
import weapon from '../../../../../assets/blessing/weaponAttunement.png';
import cloud from '../../../../../assets/blessing/cloudAttunement.png';
import blood from '../../../../../assets/blessing/bloodAttunement.png';
import celestial from '../../../../../assets/blessing/celestialAttunement.png';

export const energyResonance: Technique = {
  name: 'Energy Resonance',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'meridianOpening',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Energy Resonance',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a technique, gain a <name>matching affinity</name> resonance.`,
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Fist Qi Resonance',
                  icon: fist,
                  canStack: true,
                  stats: {
                    fistBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
            trigger: 'use.blossom',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Blossom Qi Resonance',
                  icon: blossom,
                  canStack: true,
                  stats: {
                    blossomBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
            trigger: 'use.weapon',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Weapon Qi Resonance',
                  icon: weapon,
                  canStack: true,
                  stats: {
                    weaponBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
            trigger: 'use.cloud',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Cloud Qi Resonance',
                  icon: cloud,
                  canStack: true,
                  stats: {
                    cloudBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
            trigger: 'use.blood',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Blood Qi Resonance',
                  icon: blood,
                  canStack: true,
                  stats: {
                    bloodBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
            trigger: 'use.celestial',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Celestial Qi Resonance',
                  icon: celestial,
                  canStack: true,
                  stats: {
                    celestialBoost: {
                      value: 10,
                      stat: undefined,
                      upgradeKey: `qiResonance`,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                        upgradeKey: 'stacks',
                      },
                    },
                  ],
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
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createUpgradeMapStepped(
      'stacks',
      'incandescent',
      `Boost resonance stacks are no longer removed.`,
      1,
    ),
    qiResonance: createUpgradeMapSimple(
      'qiResonance',
      'resplendent',
      'Increase <name>Resonance Boost</name> by <num>{change}%</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 3,
        transcendent: 5,
      },
      (value: number) => value,
    ),
  },
};
