import {
  CraftingBuffDisplayLocation,
  CraftingStatistic,
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryKindMap,
  rarities,
  Rarity,
  Scaling,
} from '../../../types';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import critDamIcon from '../../../assets/techniques/mastery/critDam.png';
import controlIcon from '../../../assets/techniques/mastery/control.png';
import intensityIcon from '../../../assets/techniques/mastery/intensity.png';
import insightIcon from '../../../assets/techniques/mastery/insight.png';
import poolIcon from '../../../assets/techniques/mastery/pool.png';

const createRarityPool = (
  rarity: Rarity,
  createName: (i: number) => string,
  icon: string,
  createStats: (i: number) => Partial<{ [key in CraftingStatistic]: Scaling }>,
  displayLocation: CraftingBuffDisplayLocation,
) => {
  return {
    rarity: rarity,
    ...(Object.fromEntries(
      rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
        e,
        {
          kind: 'effect',
          tooltip: 'For this and the next action, gain {createBuff.buff}',
          effects: [
            {
              kind: 'createBuff',
              buff: {
                name: createName(i),
                icon: icon,
                canStack: true,
                deweight: true,
                stats: createStats(i),
                effects: [
                  {
                    kind: 'addStack',
                    stacks: {
                      value: -1,
                      stat: undefined,
                    },
                  },
                ],
                stacks: 1,
                maxStacks: 2,
                onFusion: [],
                onRefine: [],
                displayLocation: displayLocation,
              },
              stacks: {
                value: 1,
                stat: undefined,
              },
            },
          ],
        },
      ]),
    ) as Record<Rarity, CraftingTechniqueMastery>),
  };
};

const control = createRarityPool(
  'qitouched',
  (i) => `Controlling (${(i + 1) * 2}%)`,
  controlIcon,
  (i) => ({
    control: {
      value: (i + 1) * 0.02,
      stat: 'control',
    },
  }),
  'perfectionRight',
);

const intensity = createRarityPool(
  'qitouched',
  (i) => `Intensifying (${(i + 1) * 2}%)`,
  intensityIcon,
  (i) => ({
    intensity: {
      value: (i + 1) * 0.02,
      stat: 'intensity',
    },
  }),
  'completionRight',
);

const insight = createRarityPool(
  'empowered',
  (i) => `Clarifying (${i + 1}%)`,
  insightIcon,
  (i) => ({
    intensity: {
      value: (i + 1) * 0.01,
      stat: 'intensity',
    },
    control: {
      value: (i + 1) * 0.01,
      stat: 'control',
    },
  }),
  'none',
);

const crit = createRarityPool(
  'qitouched',
  (i) => `Focusing (${i + 1}%)`,
  cuttingIcon,
  (i) => ({
    critchance: {
      value: i + 1,
      stat: undefined,
    },
  }),
  'none',
);

const critDam = createRarityPool(
  'qitouched',
  (i) => `Heightening (${(i + 1) * 5}%)`,
  critDamIcon,
  (i) => ({
    critmultiplier: {
      value: (i + 1) * 5,
      stat: undefined,
    },
  }),
  'none',
);

const pool = createRarityPool(
  'resplendent',
  (i) => `Energising (${(i + 1) * 2}%)`,
  poolIcon,
  (i) => ({
    qiCostReduction: {
      value: (i + 1) * 2,
      stat: undefined,
    },
  }),
  'none',
);

export const meridianOpeningMasteryPool: CraftingTechniqueMasteryKindMap = {
  completion: {
    control,
    intensity,
    crit,
    critDam,
    insight,
    pool,
  },
  perfection: {
    control,
    intensity,
    crit,
    critDam,
    insight,
    pool,
  },
  stability: { crit, critDam, pool },
  pool: { crit, critDam, pool },
  createBuff: { crit, critDam, pool },
  consumeBuff: { crit, critDam, pool },
  modifyBuffGroup: { crit, critDam, pool },
  cleanseToxicity: { crit, critDam, pool },
  maxStability: { crit, critDam, pool },
};
