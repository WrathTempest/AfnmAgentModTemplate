import {
  CraftingBuff,
  CraftingTechniqueMastery,
  CraftingTechniqueMasteryKindMap,
  CraftingTechniqueMasteryRarityMap,
  rarities,
  Rarity,
} from '../../../types';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import critDamIcon from '../../../assets/techniques/mastery/critDam.png';
import controlIcon from '../../../assets/techniques/mastery/control.png';
import intensityIcon from '../../../assets/techniques/mastery/intensity.png';
import insightIcon from '../../../assets/techniques/mastery/insight.png';

export const createRarityPool = (
  buff: CraftingBuff,
  rarity: Rarity,
): CraftingTechniqueMasteryRarityMap => {
  return {
    rarity: rarity,
    mundane: {
      kind: 'effect',
      effects: [
        {
          kind: 'createBuff',
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 1,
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
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 2,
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
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 3,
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
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 4,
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
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 5,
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
          buff: {
            ...buff,
            maxStacks: 10,
            deweight: true,
          },
          stacks: {
            value: 6,
            stat: undefined,
          },
        },
      ],
    },
  };
};

const control = createRarityPool(
  {
    name: `Building Control`,
    icon: controlIcon,
    canStack: true,
    stats: {
      control: {
        value: 0.05,
        stat: 'control',
        scaling: 'stacks',
        max: {
          value: 0.5,
          stat: 'control',
        },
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
);

const intensity = createRarityPool(
  {
    name: `Building Intensity`,
    icon: intensityIcon,
    canStack: true,
    stats: {
      intensity: {
        value: 0.05,
        stat: 'intensity',
        scaling: 'stacks',
        max: {
          value: 0.5,
          stat: 'intensity',
        },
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
);

const insight = createRarityPool(
  {
    name: `Building Clarity`,
    icon: insightIcon,
    canStack: true,
    stats: {
      intensity: {
        value: 0.025,
        stat: 'intensity',
        scaling: 'stacks',
        max: {
          value: 0.25,
          stat: 'intensity',
        },
      },
      control: {
        value: 0.025,
        stat: 'control',
        scaling: 'stacks',
        max: {
          value: 0.25,
          stat: 'control',
        },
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
);

const crit = createRarityPool(
  {
    name: `Building Focus`,
    icon: cuttingIcon,
    canStack: true,
    stats: {
      critchance: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
        max: {
          value: 10,
          stat: undefined,
        },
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
);

const critDam = createRarityPool(
  {
    name: `Building Empowerment`,
    icon: critDamIcon,
    canStack: true,
    stats: {
      critmultiplier: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
        max: {
          value: 50,
          stat: undefined,
        },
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
);

export const poolCostMastery: CraftingTechniqueMasteryRarityMap = {
  rarity: 'empowered',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'poolcost',
        change: (i + 1) * 0.05,
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

export const stabilityCostMastery: CraftingTechniqueMasteryRarityMap = {
  rarity: 'resplendent',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, CraftingTechniqueMastery] => [
      e,
      {
        kind: 'stabilitycost',
        change: (i + 1) * 0.05,
      },
    ]),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

export const successChanceMastery: CraftingTechniqueMasteryRarityMap = {
  rarity: 'resplendent',
  ...(Object.fromEntries(
    rarities
      .map((e, i): [Rarity, CraftingTechniqueMastery] => [
        e,
        {
          kind: 'successchance',
          change: (i - 2) * 0.05,
        },
      ])
      .filter((_e, i) => i >= rarities.indexOf('resplendent')),
  ) as Record<Rarity, CraftingTechniqueMastery>),
};

export const coreFormationMasteryPool: CraftingTechniqueMasteryKindMap = {
  completion: {
    control,
    intensity,
    crit,
    critDam,
    insight,
  },
  perfection: {
    control,
    intensity,
    crit,
    critDam,
    insight,
  },
  stability: { control, intensity, crit, critDam, insight },
  pool: { control, intensity, crit, critDam, insight },
  createBuff: { control, intensity, crit, critDam, insight },
  consumeBuff: { control, intensity, crit, critDam, insight },
  modifyBuffGroup: { control, intensity, crit, critDam, insight },
  cleanseToxicity: { control, intensity, crit, critDam, insight },
  maxStability: { control, intensity, crit, critDam, insight },
};
