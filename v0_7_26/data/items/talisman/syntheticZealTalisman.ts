import type { TalismanItem } from '../../../types';
import icon from '../../../assets/item/talisman/syntheticZealTalisman.png';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

const zealBuffs = (barrierPerHealth: number, overheal = 0): TalismanItem['buffs'] => [
  {
    buff: {
      name: 'Synthetic Zeal',
      icon,
      stacks: 1,
      canStack: false,
      statsTooltip:
        'Barrier Resistance: {barrierDR}' +
        (overheal ? '<br/>Bulwark Overheal: {overheal}' : '') +
        '<br/><br/>In combat, your maximum health drops to <num>1</num>. Each point of maximum health lost this way grants {lifeToBarrier} maximum barrier.',
      tooltip: 'You are immune to <name>Barrier Bleed</name>.',
      stats: {
        lifeToBarrier: { value: barrierPerHealth, stat: undefined, cantUpgrade: true },
        barrierDR: { value: 10, stat: undefined, cantUpgrade: true, upgradeKey: 'barrierDR' },
        barrierBleedImmunity: { value: 1, stat: undefined, tooltipCondition: '0' },
        ...(overheal && {
          overheal: { value: overheal, stat: undefined, cantUpgrade: true, upgradeKey: 'overheal' },
        }),
      },
    },
    buffStacks: { value: 1, stat: undefined },
  },
];

export const syntheticZealTalisman: TalismanItem = {
  kind: 'talisman',
  name: 'Synthetic Zeal Talisman',
  description:
    'It is said the Azurite were the foremost researchers on the manipulation of the soul. Many of their creations operated on such principles, allowing for dangerous but powerful effects to be utilized. This talisman is one such creations, empowering its bearers natural qi flow to such a degree that they will collapse from even the slightest touch that passes through its protective embrace.',
  realm: 'coreFormation',
  minimumPotential: 5,
  dropHarmonies: ['forge', 'enhancingEcho'],
  upgradeHarmonies: {
    forge: harmonyStatStep('barrierDR', 'Barrier Resistance', 4, { percent: true }),
  },
  rarity: 'incandescent',
  stacks: 1,
  icon,
  buffs: zealBuffs(1),
};

const pillarZeal: TalismanItem = {
  ...syntheticZealTalisman,
  name: 'Synthetic Zeal Talisman (V)',
  description:
    'It is said the Azurite were the foremost researchers on the manipulation of the soul. Many of their creations operated on such principles, allowing for dangerous but powerful effects to be utilized. This talisman is one such creations, empowering its bearers natural qi flow to such a degree that they will collapse from even the slightest touch that passes through its protective embrace.',
  realm: 'pillarCreation',
  minimumPotential: 6,
  upgradeHarmonies: {
    ...syntheticZealTalisman.upgradeHarmonies,
    enhancingEcho: harmonyStatUpgrade('overheal', 'Bulwark Overheal'),
  },
  upgradedFrom: syntheticZealTalisman,
  buffs: zealBuffs(1, 20),
};

const flourishingZeal: TalismanItem = {
  ...pillarZeal,
  name: 'Synthetic Zeal Talisman (VI)',
  description:
    'It is said the Azurite were the foremost researchers on the manipulation of the soul. Many of their creations operated on such principles, allowing for dangerous but powerful effects to be utilized. This talisman is one such creations, empowering its bearers natural qi flow to such a degree that they will collapse from even the slightest touch that passes through its protective embrace.',
  realm: 'lifeFlourishing',
  minimumPotential: 7,
  upgradedFrom: pillarZeal,
  buffs: zealBuffs(2, 20),
};

export const syntheticZealTalismans = [syntheticZealTalisman, pillarZeal, flourishingZeal];
