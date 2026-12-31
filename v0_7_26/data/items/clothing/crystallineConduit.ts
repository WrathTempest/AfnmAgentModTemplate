import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { flag } from '../../../util/flag';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { aspectType } from '../../techniques/cloud/cloud';

import icon from '../../../assets/item/clothing/crystallineConduit.png';

export const crystallineConduit: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.3),
  },
  name: 'Crystalline Conduit',
  description:
    'Clouds. The power of the storm, the sky, the world. In sharp contrast to the celestial arts that look to the heavens, clouds draw on the power of the air that gives life itself. This suit of armour is a perfect example of that, only reaching its full potential at the center of a true raging storm.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Crystalline Conduit',
        icon,
        canStack: false,
        statsTooltip: `
        Every <num>10</num> stacks of your total <name>${aspectType}s</name>, gain the following effects:
        <ul>
        <li>{barrierMitigation} <name>Barrier Effectiveness</name> {barrierMitigation.scaling}.</li>
        <li>{critchance} <name>Critical Chance</name> {critchance.scaling}.</li>
        <li>{cloudBoost} <name>Cloud Boost</name> {cloudBoost.scaling}.</li>
        <li>{power} <name>Power</name> {power.scaling}.</li>
        </ul>`,
        stats: {
          barrierMitigation: {
            value: 1,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 10,
              stat: undefined,
            },
          },
          critchance: {
            value: 1,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 10,
              stat: undefined,
            },
          },
          cloudBoost: {
            value: 2,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 20,
              stat: undefined,
            },
          },
          power: {
            value: 0.02,
            stat: 'power',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 0.2,
              stat: 'power',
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
};

export const crystallineConduitPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.6),
  },
  name: 'Crystalline Conduit+',
  description:
    'Clouds. The power of the storm, the sky, the world. In sharp contrast to the celestial arts that look to the heavens, clouds draw on the power of the air that gives life itself. This suit of armour is a perfect example of that, only reaching its full potential at the center of a true raging storm.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Crystalline Conduit+',
        icon,
        canStack: false,
        statsTooltip: `
        Every <num>10</num> stacks of your total <name>${aspectType}s</name>, gain the following effects:
        <ul>
        <li>{barrierMitigation} <name>Barrier Effectiveness</name> {barrierMitigation.scaling}.</li>
        <li>{critchance} <name>Critical Chance</name> {critchance.scaling}.</li>
        <li>{cloudBoost} <name>Cloud Boost</name> {cloudBoost.scaling}.</li>
        <li>{power} <name>Power</name> {power.scaling}.</li>
        </ul>`,
        stats: {
          barrierMitigation: {
            value: 1,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 20,
              stat: undefined,
            },
          },
          critchance: {
            value: 1,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 20,
              stat: undefined,
            },
          },
          cloudBoost: {
            value: 2,
            stat: undefined,
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 40,
              stat: undefined,
            },
          },
          power: {
            value: 0.02,
            stat: 'power',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 0.4,
              stat: 'power',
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
};

export const crystallineConduitS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.9),
  },
  name: 'Crystalline Conduit S',
  description:
    'Clouds. The power of the storm, the sky, the world. In sharp contrast to the celestial arts that look to the heavens, clouds draw on the power of the air that gives life itself. This suit of armour is a perfect example of that, only reaching its full potential at the center of a true raging storm.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    // The four per-10-Storm-Aspect stats are the item's secondary effect; the
    // previous setup only tagged cloudBoost, so only Forge Works reached the
    // secondary effect. Now every mapped harmony targets one of the four
    // secondary-effect stats, mirroring the Bloodstorm Plate S pattern
    // (#7936).
    resonance: harmonyStatUpgrade('conduitBarrierMit', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('conduitCrit', 'Crit Chance', { percent: 10 }),
    forge: harmonyStatStep('conduitCloudScale', 'Cloud Boost', 5, { step: 1, percent: true }),
    enhancingEcho: harmonyStatUpgrade('conduitPower', 'Power', {
      tooltip:
        'Increase the <name>Power</name> gained per <name>Energised Crystal</name> by <num>{change}%</num>',
    }),
  },
  buffs: [
    {
      buff: {
        name: 'Crystalline Conduit S',
        icon,
        canStack: false,
        statsTooltip: `
        Every <num>10</num> stacks of your total <name>${aspectType}s</name>, gain the following effects:
        <ul>
        <li>{barrierMitigation} <name>Barrier Effectiveness</name> {barrierMitigation.scaling}.</li>
        <li>{critchance} <name>Critical Chance</name> {critchance.scaling}.</li>
        <li>{cloudBoost} <name>Cloud Boost</name> {cloudBoost.scaling}.</li>
        <li>{power} <name>Power</name> {power.scaling}.</li>
        </ul>`,
        stats: {
          barrierMitigation: {
            value: 1.5,
            stat: undefined,
            upgradeKey: 'conduitBarrierMit',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 30,
              stat: undefined,
            },
          },
          critchance: {
            value: 1.5,
            stat: undefined,
            upgradeKey: 'conduitCrit',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 30,
              stat: undefined,
            },
          },
          cloudBoost: {
            value: 3,
            stat: undefined,
            upgradeKey: 'conduitCloudScale',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 60,
              stat: undefined,
            },
          },
          power: {
            value: 0.03,
            stat: 'power',
            upgradeKey: 'conduitPower',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 0.6,
              stat: 'power',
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
};

export const crystallineConduitUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.9),
  },
  name: 'Crystalline Conduit U (VI)',
  description:
    'Clouds. The power of the storm, the sky, the world. In sharp contrast to the celestial arts that look to the heavens, clouds draw on the power of the air that gives life itself. This suit of armour is a perfect example of that, only reaching its full potential at the center of a true raging storm.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: crystallineConduitS,
  upgradeHarmonies: crystallineConduitS.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: 'Crystalline Conduit U (VI)',
        icon,
        canStack: false,
        statsTooltip: `
        Every <num>10</num> stacks of your total <name>${aspectType}s</name>, gain the following effects:
        <ul>
        <li>{barrierMitigation} <name>Barrier Effectiveness</name> {barrierMitigation.scaling}.</li>
        <li>{critchance} <name>Critical Chance</name> {critchance.scaling}.</li>
        <li>{cloudBoost} <name>Cloud Boost</name> {cloudBoost.scaling}.</li>
        <li>{power} <name>Power</name> {power.scaling}.</li>
        </ul>`,
        stats: {
          barrierMitigation: {
            value: 1.5,
            stat: undefined,
            upgradeKey: 'conduitBarrierMit',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 40,
              stat: undefined,
            },
          },
          critchance: {
            value: 1.5,
            stat: undefined,
            upgradeKey: 'conduitCrit',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 40,
              stat: undefined,
            },
          },
          cloudBoost: {
            value: 3,
            stat: undefined,
            upgradeKey: 'conduitCloudScale',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 80,
              stat: undefined,
            },
          },
          power: {
            value: 0.03,
            stat: 'power',
            upgradeKey: 'conduitPower',
            eqn: `${flag(aspectType)} * 0.1`,
            max: {
              value: 0.8,
              stat: 'power',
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
};

export const crystallineConduits = [
  crystallineConduit,
  crystallineConduitPlus,
  crystallineConduitS,
  crystallineConduitUVI,
];
