import { TalismanItem } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flag } from '../../../util/flag';
import { lunarAttunement, solarAttunement } from '../../techniques/celestial/celestial';
import { flow } from '../../techniques/fist/flow';

import icon from '../../../assets/item/talisman/celestialAscensionTalisman.png';

export const celestialAscensionTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Celestial Ascension Talisman',
        icon,
        canStack: false,
        statsTooltip: `Fist Boost: {fistBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.`,
        tooltip:
          'Each time you use a <name>Celestial</name> technique, consume {consumeSelf.amount} of <name>Flow</name> to deal {damage.amount} damage.',
        stats: {
          fistBoost: {
            value: 4,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
          },
        },
        type: 'fist',
        triggeredBuffEffects: [
          {
            trigger: 'use.celestial',
            effects: [
              {
                kind: 'damage',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                },
                amount: {
                  value: 1.5,
                  stat: 'power',
                },
              },
              {
                kind: 'consumeSelf',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                },
                buff: flow,
                amount: {
                  value: 3,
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
  name: 'Celestial Ascension Talisman',
  description:
    'The golden power of the fist arts and the dualistic cycle of the celestial complement each other so closely that many scholars have wondered if they are merely an extension of one another. Though little evidence for this exists, many still strive to find the perfect balance that would allow the two to merge into a perfect whole.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const celestialAscensionTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Celestial Ascension Talisman+',
        icon,
        canStack: false,
        statsTooltip: `Fist Boost: {fistBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.`,
        tooltip:
          'Each time you use a <name>Celestial</name> technique, consume {consumeSelf.amount} of <name>Flow</name> to deal {damage.amount} damage.',
        stats: {
          fistBoost: {
            value: 5,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
          },
        },
        type: 'fist',
        triggeredBuffEffects: [
          {
            trigger: 'use.celestial',
            effects: [
              {
                kind: 'damage',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                },
                amount: {
                  value: 1.8,
                  stat: 'power',
                },
              },
              {
                kind: 'consumeSelf',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                },
                buff: flow,
                amount: {
                  value: 3,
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
  name: 'Celestial Ascension Talisman+',
  description:
    'The golden power of the fist arts and the dualistic cycle of the celestial complement each other so closely that many scholars have wondered if they are merely an extension of one another. Though little evidence for this exists, many still strive to find the perfect balance that would allow the two to merge into a perfect whole.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const celestialAscensionTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Celestial Ascension Talisman S',
        icon,
        canStack: false,
        statsTooltip: `Fist Boost: {fistBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.`,
        tooltip:
          'Each time you use a <name>Celestial</name> technique, consume {consumeSelf.amount} of <name>Flow</name> to deal {damage.amount} damage.',
        stats: {
          fistBoost: {
            value: 6,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
            upgradeKey: 'fistBoost',
          },
        },
        type: 'fist',
        triggeredBuffEffects: [
          {
            trigger: 'use.celestial',
            effects: [
              {
                kind: 'damage',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                  upgradeKey: 'flow',
                },
                amount: {
                  value: 2.1,
                  stat: 'power',
                  upgradeKey: 'power',
                },
              },
              {
                kind: 'consumeSelf',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                  upgradeKey: 'flow',
                },
                buff: flow,
                amount: {
                  value: 3,
                  stat: undefined,
                  upgradeKey: 'flow',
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
  name: 'Celestial Ascension Talisman S',
  description:
    'The golden power of the fist arts and the dualistic cycle of the celestial complement each other so closely that many scholars have wondered if they are merely an extension of one another. Though little evidence for this exists, many still strive to find the perfect balance that would allow the two to merge into a perfect whole.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('power', 'Power', {
        threshold: 3,
        percent: 10,
        tooltip: 'Increase damage by <num>{change}%</num>',
      }),
    alchemical: harmonyStatStep('flow', 'Flow', 6, {
        step: -1,
        tooltip: 'Reduce <name>Flow</name> cost by <num>1</num>',
      }),
    inscription: harmonyStatUpgrade('fistBoost', 'Fist Boost'),
  },
};

export const celestialAscensionTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Celestial Ascension Talisman U (VI)',
        icon,
        canStack: false,
        statsTooltip: `Fist Boost: {fistBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.`,
        tooltip:
          'Each time you use a <name>Celestial</name> technique, consume {consumeSelf.amount} of <name>Flow</name> to deal {damage.amount} damage.',
        stats: {
          fistBoost: {
            value: 8,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
          },
        },
        type: 'fist',
        triggeredBuffEffects: [
          {
            trigger: 'use.celestial',
            effects: [
              {
                kind: 'damage',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                  upgradeKey: 'flow',
                },
                amount: {
                  value: 2.7,
                  stat: 'power',
                  upgradeKey: 'power',
                },
              },
              {
                kind: 'consumeSelf',
                condition: {
                  kind: 'buff',
                  buff: flow,
                  mode: 'more',
                  count: 3,
                  upgradeKey: 'flow',
                },
                buff: flow,
                amount: {
                  value: 3,
                  stat: undefined,
                  upgradeKey: 'flow',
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
  name: 'Celestial Ascension Talisman U (VI)',
  description:
    'The golden power of the fist arts and the dualistic cycle of the celestial complement each other so closely that many scholars have wondered if they are merely an extension of one another. Though little evidence for this exists, many still strive to find the perfect balance that would allow the two to merge into a perfect whole.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: celestialAscensionTalismanS,
  upgradeHarmonies: celestialAscensionTalismanS.upgradeHarmonies,
};

export const celestialAscensionTalismans = [
  celestialAscensionTalisman,
  celestialAscensionTalismanPlus,
  celestialAscensionTalismanS,
  celestialAscensionTalismanUVI,
];
