import {
  CraftingBuff,
  CraftingBuffDisplayLocation,
  CraftingStatistic,
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryKindMap,
  rarities,
  Rarity,
  Scaling,
} from '../../../types';
import { tr } from '../../../util/translation';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import critDamIcon from '../../../assets/techniques/mastery/critDam.png';
import controlIcon from '../../../assets/techniques/mastery/control.png';
import intensityIcon from '../../../assets/techniques/mastery/intensity.png';
import insightIcon from '../../../assets/techniques/mastery/insight.png';
import poolIcon from '../../../assets/techniques/mastery/pool.png';

const createRarityPool = (
  rarity: Rarity,
  name: string,
  icon: string,
  createStats: (i: number) => Partial<{ [key in CraftingStatistic]: Scaling }>,
  displayLocation: CraftingBuffDisplayLocation,
) => {
  return {
    rarity: rarity,
    ...(Object.fromEntries(
      rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => {
        const buff: CraftingBuff = {
          name,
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
          maxStacks: 5,
          onFusion: [],
          onRefine: [],
          displayLocation: displayLocation,
        };

        return [
          e,
          {
            kind: 'effect',
            tooltip: tr(
              "If you don't have <name>{buffName}</name>, gain <name>{buffName}</name> for <num>5</num> actions.",
              { buffName: name },
            ),
            effects: [
              {
                kind: 'createBuff',
                condition: {
                  kind: 'buff',
                  buff,
                  mode: 'equal',
                  count: 0,
                },
                buff,
                stacks: {
                  value: 5,
                  stat: undefined,
                },
              },
            ],
          },
        ];
      }),
    ) as Record<Rarity, CraftingTechniqueMastery>),
  };
};

const control = createRarityPool(
  'qitouched',
  `Surge: Controlling`,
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
  `Surge: Intensifying`,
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
  `Surge: Clarifying`,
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
  `Surge: Focusing`,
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
  `Surge: Heightening`,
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
  `Surge: Energising`,
  poolIcon,
  (i) => ({
    qiCostReduction: {
      value: (i + 1) * 2,
      stat: undefined,
    },
  }),
  'none',
);

export const pillarCreationMasteryPool: CraftingTechniqueMasteryKindMap = {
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
  stability: { control, intensity, crit, critDam, insight, pool },
  pool: { control, intensity, crit, critDam, insight, pool },
  createBuff: { control, intensity, crit, critDam, insight, pool },
  consumeBuff: { control, intensity, crit, critDam, insight, pool },
  modifyBuffGroup: { control, intensity, crit, critDam, insight, pool },
  cleanseToxicity: { control, intensity, crit, critDam, insight, pool },
  maxStability: { control, intensity, crit, critDam, insight, pool },
};
