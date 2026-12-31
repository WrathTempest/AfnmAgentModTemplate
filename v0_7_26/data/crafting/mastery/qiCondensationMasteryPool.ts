import {
  CraftingBuff,
  CraftingTechniqueMasteryKindMap,
  CraftingTechniqueMasteryRarityMap,
  Rarity,
} from '../../../types';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import critDamIcon from '../../../assets/techniques/mastery/critDam.png';
import controlIcon from '../../../assets/techniques/mastery/control.png';
import intensityIcon from '../../../assets/techniques/mastery/intensity.png';
import poolIcon from '../../../assets/techniques/mastery/pool.png';
import stabilityIcon from '../../../assets/techniques/mastery/stability.png';
import chanceIcon from '../../../assets/techniques/mastery/chance.png';
import insightIcon from '../../../assets/techniques/mastery/insight.png';

export const createRarityPool = (
  buff: CraftingBuff,
  rarity: Rarity,
  chanceStep: number,
  duration: number,
): CraftingTechniqueMasteryRarityMap => {
  return {
    rarity: rarity,
    mundane: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
    qitouched: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep * 2,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
    empowered: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep * 3,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
    resplendent: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep * 4,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
    incandescent: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep * 5,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
    transcendent: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          condition: {
            kind: 'chance',
            percentage: chanceStep * 6,
          },
          buff: {
            ...buff,
            maxStacks: duration,
            deweight: true,
          },
          stacks: {
            value: duration,
            stat: undefined,
          },
        },
      ],
    },
  };
};

const control = createRarityPool(
  {
    name: `Controlling Enhancement`,
    icon: controlIcon,
    canStack: true,
    stats: {
      control: {
        value: 0.1,
        stat: 'control',
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'perfectionRight',
  },
  'qitouched',
  5,
  5,
);

const intensity = createRarityPool(
  {
    name: `Intensifying Enhancement`,
    icon: intensityIcon,
    canStack: true,
    stats: {
      intensity: {
        value: 0.1,
        stat: 'intensity',
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'completionRight',
  },
  'qitouched',
  5,
  5,
);

const insight = createRarityPool(
  {
    name: `Clarifying Enhancement`,
    icon: insightIcon,
    canStack: true,
    stats: {
      intensity: {
        value: 0.05,
        stat: 'intensity',
      },
      control: {
        value: 0.05,
        stat: 'control',
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'none',
  },
  'empowered',
  5,
  5,
);

const crit = createRarityPool(
  {
    name: `Focusing Enhancement`,
    icon: cuttingIcon,
    canStack: true,
    stats: {
      critchance: {
        value: 10,
        stat: undefined,
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'none',
  },
  'qitouched',
  5,
  5,
);

const critDam = createRarityPool(
  {
    name: `Heightening Enhancement`,
    icon: critDamIcon,
    canStack: true,
    stats: {
      critmultiplier: {
        value: 25,
        stat: undefined,
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'none',
  },
  'qitouched',
  5,
  5,
);

const pool = createRarityPool(
  {
    name: `Energising Enhancement`,
    icon: poolIcon,
    canStack: true,
    stats: {
      qiCostReduction: {
        value: 10,
        stat: undefined,
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'none',
  },
  'resplendent',
  5,
  5,
);

const stability = createRarityPool(
  {
    name: `Stabilising Enhancement`,
    icon: stabilityIcon,
    canStack: true,
    stats: {
      stabilityCostReduction: {
        value: 10,
        stat: undefined,
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'stabilityRight',
  },
  'resplendent',
  5,
  5,
);

const chance = createRarityPool(
  {
    name: `Luck Enhancement`,
    icon: chanceIcon,
    canStack: true,
    stats: {
      successChanceBonus: {
        value: 0.1,
        stat: undefined,
      },
    },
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
    onFusion: [],
    onRefine: [],
    displayLocation: 'none',
  },
  'resplendent',
  5,
  5,
);

export const qiCondensationMasteryPool: CraftingTechniqueMasteryKindMap = {
  completion: {
    control,
    intensity,
    crit,
    critDam,
    pool,
    stability,
    chance,
    insight,
  },
  perfection: {
    control,
    intensity,
    crit,
    critDam,
    pool,
    stability,
    chance,
    insight,
  },
  stability: { control, intensity, crit, critDam, pool, stability, chance, insight },
  pool: { control, intensity, crit, critDam, pool, stability, chance, insight },
  createBuff: { control, intensity, crit, critDam, pool, stability, chance, insight },
  consumeBuff: { control, intensity, crit, critDam, pool, stability, chance, insight },
  modifyBuffGroup: { control, intensity, crit, critDam, pool, stability, chance, insight },
  cleanseToxicity: { control, intensity, crit, critDam, pool, stability, chance, insight },
  maxStability: { control, intensity, crit, critDam, pool, stability, chance, insight },
};
