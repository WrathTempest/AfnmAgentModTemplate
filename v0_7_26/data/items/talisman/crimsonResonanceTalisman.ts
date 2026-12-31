import { TalismanItem } from '../../../types';
import { bloodCorruption, bloodReinforcement } from '../../techniques/blood/blood';
import { clouds } from '../../techniques/cloud/cloud';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/crimsonResonanceTalisman.png';

export const crimsonResonanceTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Resonance Talisman',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you gain <name>${bloodCorruption.name}</name>, gain an equal amount of <name>${clouds.name}</name>.
        <br/>
        Each time you use a <name>Cloud</name> technique, gain {buffSelf.amount} of <name>${bloodReinforcement.name}</name>.`,
        interceptBuffEffects: [
          {
            buff: bloodCorruption,
            effects: [
              {
                kind: 'buffSelf',
                buff: clouds,
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
                },
              },
            ],
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.cloud',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodReinforcement,
                amount: {
                  value: 2,
                  stat: undefined,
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
  name: 'Crimson Resonance Talisman',
  description:
    'The power of blood has been known since the dawn of time, pioneered by the First Ascender Ru Gong. This talisman draws on some of those ancient teachings, using the resonance of the bearer infusing their own lifeblood with qi to stimulate an energised bank of clouds. These clouds then electrify the cultivator in turn, power that can be bent to resisting the ravages of the blood arts. A true cycle, as the world should be.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const crimsonResonanceTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Resonance Talisman+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you gain <name>${bloodCorruption.name}</name>, gain {intercept.buffSelf.amount} times as many <name>${clouds.name}</name>.
        <br/>
        Each time you use a <name>Cloud</name> technique, gain {buffSelf.amount} of <name>${bloodReinforcement.name}</name>.`,
        interceptBuffEffects: [
          {
            buff: bloodCorruption,
            effects: [
              {
                kind: 'buffSelf',
                buff: clouds,
                amount: {
                  value: 2,
                  stat: undefined,
                  eqn: 'intercepted',
                },
              },
            ],
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.cloud',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodReinforcement,
                amount: {
                  value: 2,
                  stat: undefined,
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
  name: 'Crimson Resonance Talisman+',
  description:
    'The power of blood has been known since the dawn of time, pioneered by the First Ascender Ru Gong. This talisman draws on some of those ancient teachings, using the resonance of the bearer infusing their own lifeblood with qi to stimulate an energised bank of clouds. These clouds then electrify the cultivator in turn, power that can be bent to resisting the ravages of the blood arts. A true cycle, as the world should be.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const crimsonResonanceTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Resonance Talisman S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you gain <name>${bloodCorruption.name}</name>, gain {intercept.buffSelf.amount} times as many <name>${clouds.name}</name>.
        <br/>
        Each time you use a <name>Cloud</name> technique, gain {buffSelf.amount} of <name>${bloodReinforcement.name}</name>.`,
        interceptBuffEffects: [
          {
            buff: bloodCorruption,
            effects: [
              {
                kind: 'buffSelf',
                buff: clouds,
                amount: {
                  value: 2,
                  stat: undefined,
                  eqn: 'intercepted',
                  upgradeKey: 'cloudRatio',
                },
              },
            ],
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.cloud',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodReinforcement,
                amount: {
                  value: 3,
                  stat: undefined,
                  upgradeKey: 'reinforcement',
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
  name: 'Crimson Resonance Talisman S',
  description:
    'The power of blood has been known since the dawn of time, pioneered by the First Ascender Ru Gong. This talisman draws on some of those ancient teachings, using the resonance of the bearer infusing their own lifeblood with qi to stimulate an energised bank of clouds. These clouds then electrify the cultivator in turn, power that can be bent to resisting the ravages of the blood arts. A true cycle, as the world should be.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatStep('reinforcement', 'Blood Reinforcement', 6, {
        step: 1,
        tooltip:
          'Increase <name>Blood Reinforcement</name> gained per <name>Cloud</name> technique by <num>{change}</num>',
      }),
    inscription: harmonyStatStep('cloudRatio', 'Clouds', 7, {
        step: 1,
        tooltip:
          'Increase <name>Clouds</name> gained per <name>Blood Corruption</name> by <num>{change}</num>',
      }),
  },
};

export const crimsonResonanceTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Crimson Resonance Talisman U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you gain <name>${bloodCorruption.name}</name>, gain {intercept.buffSelf.amount} times as many <name>${clouds.name}</name>.
        <br/>
        Each time you use a <name>Cloud</name> technique, gain {buffSelf.amount} of <name>${bloodReinforcement.name}</name>.`,
        interceptBuffEffects: [
          {
            buff: bloodCorruption,
            effects: [
              {
                kind: 'buffSelf',
                buff: clouds,
                amount: {
                  value: 3,
                  stat: undefined,
                  eqn: 'intercepted',
                  upgradeKey: 'cloudRatio',
                },
              },
            ],
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.cloud',
            effects: [
              {
                kind: 'buffSelf',
                buff: bloodReinforcement,
                amount: {
                  value: 4,
                  stat: undefined,
                  upgradeKey: 'reinforcement',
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
  name: 'Crimson Resonance Talisman U (VI)',
  description:
    'The power of blood has been known since the dawn of time, pioneered by the First Ascender Ru Gong. This talisman draws on some of those ancient teachings, using the resonance of the bearer infusing their own lifeblood with qi to stimulate an energised bank of clouds. These clouds then electrify the cultivator in turn, power that can be bent to resisting the ravages of the blood arts. A true cycle, as the world should be.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: crimsonResonanceTalismanS,
  upgradeHarmonies: crimsonResonanceTalismanS.upgradeHarmonies,
};

export const crimsonResonanceTalismans = [
  crimsonResonanceTalisman,
  crimsonResonanceTalismanPlus,
  crimsonResonanceTalismanS,
  crimsonResonanceTalismanUVI,
];
