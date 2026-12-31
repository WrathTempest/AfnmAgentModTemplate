import {
  TechniqueMastery,
  TechniqueMasteryKindMap,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';

import empoweredIcon from '../../../assets/techniques/mastery/empowered.png';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import armouredIcon from '../../../assets/techniques/mastery/armoured.png';
import weakenedIcon from '../../../assets/techniques/mastery/weakened.png';
import vulnerableIcon from '../../../assets/techniques/mastery/vulnerable.png';
import shieldedIcon from '../../../assets/techniques/mastery/shielded.png';
import { CombatStatistic, Scaling } from '../../../types';
import { createFullKindMap } from './createFullKindMap';

const createBuffEffect = (
  name: string,
  icon: string,
  stats: Partial<Record<CombatStatistic, Scaling>>,
  effectKind: 'buffSelf' | 'buffTarget',
  amount: number,
): TechniqueMastery => ({
  kind: 'effect',
  tooltip:
    effectKind === 'buffSelf'
      ? 'For this and the next technique, gain {buffSelf.buff}'
      : 'For this and the next technique, inflict {buffTarget.buff}',
  effects: [
    {
      kind: effectKind,
      buff: {
        name: name,
        icon: icon,
        canStack: true,
        allowMultipleInstances: true,
        deweight: true,
        stats: stats,
        afterTechniqueEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        maxStacks: 2,
      },
      amount: {
        value: amount,
        stat: undefined,
      },
    },
  ],
});

const createRarityMap = (
  name: (index: number) => string,
  icon: string,
  stats: (index: number) => Partial<Record<CombatStatistic, Scaling>>,
  effectKind: 'buffSelf' | 'buffTarget' = 'buffSelf',
  amount: number = 2,
): TechniqueMasteryRarityMap => {
  return {
    rarity: 'qitouched',
    mundane: createBuffEffect(name(0), icon, stats(0), effectKind, amount),
    qitouched: createBuffEffect(name(1), icon, stats(1), effectKind, amount),
    empowered: createBuffEffect(name(2), icon, stats(2), effectKind, amount),
    resplendent: createBuffEffect(name(3), icon, stats(3), effectKind, amount),
    incandescent: createBuffEffect(name(4), icon, stats(4), effectKind, amount),
    transcendent: createBuffEffect(name(5), icon, stats(5), effectKind, amount),
  };
};

const power: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Empowered (${(index + 1) * 2}%)`,
  empoweredIcon,
  (index) => ({
    power: {
      value: (index + 1) * 0.02,
      stat: 'power',
    },
  }),
  'buffSelf',
);

const crit: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Cutting (${index + 1}%)`,
  cuttingIcon,
  (index) => ({
    critchance: {
      value: index + 1,
      stat: undefined,
    },
  }),
);

const defense: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Armoured (${(index + 1) * 10})`,
  armouredIcon,
  (index) => ({
    protection: {
      value: (index + 1) * 10,
      stat: undefined,
    },
  }),
);

const barrierMit: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Shielded (${index + 1}%)`,
  shieldedIcon,
  (index) => ({
    barrierMitigation: {
      value: index + 1,
      stat: undefined,
    },
  }),
);

const weakened: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Weakened (${(index + 1) * 2}%)`,
  weakenedIcon,
  (index) => ({
    weakness: {
      value: 2 * (index + 1),
      stat: undefined,
    },
  }),
  'buffTarget',
);

const vulnerable: TechniqueMasteryRarityMap = createRarityMap(
  (index) => `Vulnerable (${2 * (index + 1)}%)`,
  vulnerableIcon,
  (index) => ({
    vulnerability: {
      value: 2 * (index + 1),
      stat: undefined,
    },
  }),
  'buffTarget',
);

const masteryMap = { power, crit, defense, weakened, vulnerable, barrierMit };

export const meridianOpeningMasteryPool: TechniqueMasteryKindMap = createFullKindMap(masteryMap);
