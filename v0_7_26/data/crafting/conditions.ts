import { RecipeConditionEffect } from '../../types/crafting';
import { Realm } from '../../types/realm';
import { tr } from '../../util/translation';

export const neutralCondition: RecipeConditionEffect = {
  name: 'Inert',
  colour: 'white',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    negative: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    veryPositive: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    veryNegative: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
  },
};

export const controlCondition: RecipeConditionEffect = {
  name: 'Perfectable',
  colour: 'cyan',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Increase <b>Qi Control</b> by <num>50%</num>',
      effects: [{ kind: 'control', multiplier: 0.5 }],
    },
    negative: {
      tooltip: 'Decrease <b>Qi Control</b> by <num>50%</num>',
      effects: [{ kind: 'control', multiplier: -0.5 }],
    },
    veryPositive: {
      tooltip: 'Increase <b>Qi Control</b> by <num>100%</num>',
      effects: [{ kind: 'control', multiplier: 1 }],
    },
    veryNegative: {
      tooltip: 'Decrease <b>Qi Control</b> by <num>100%</num>',
      effects: [{ kind: 'control', multiplier: -1 }],
    },
  },
};

export const intensityCondition: RecipeConditionEffect = {
  name: 'Fuseable',
  colour: 'lime',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Increase <b>Qi Intensity</b> by <num>50%</num>',
      effects: [{ kind: 'intensity', multiplier: 0.5 }],
    },
    negative: {
      tooltip: 'Decrease <b>Qi Intensity</b> by <num>50%</num>',
      effects: [{ kind: 'intensity', multiplier: -0.5 }],
    },
    veryPositive: {
      tooltip: 'Increase <b>Qi Intensity</b> by <num>100%</num>',
      effects: [{ kind: 'intensity', multiplier: 1 }],
    },
    veryNegative: {
      tooltip: 'Decrease <b>Qi Intensity</b> by <num>100%</num>',
      effects: [{ kind: 'intensity', multiplier: -1 }],
    },
  },
};

export const insightCondition: RecipeConditionEffect = {
  name: 'Flowing',
  displayName: tr('Flowing', {}, 'recipe'),
  colour: 'linear-gradient(0.25turn, cyan, lime)',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Increase <b>Qi Intensity</b> and <b>Qi Control</b> by <num>25%</num>',
      effects: [
        { kind: 'intensity', multiplier: 0.25 },
        { kind: 'control', multiplier: 0.25 },
      ],
    },
    negative: {
      tooltip: 'Decrease <b>Qi Intensity</b> and <b>Qi Control</b> by <num>25%</num>',
      effects: [
        { kind: 'intensity', multiplier: -0.25 },
        { kind: 'control', multiplier: -0.25 },
      ],
    },
    veryPositive: {
      tooltip: 'Increase <b>Qi Intensity</b> and <b>Qi Control</b> by <num>50%</num>',
      effects: [
        { kind: 'intensity', multiplier: 0.5 },
        { kind: 'control', multiplier: 0.5 },
      ],
    },
    veryNegative: {
      tooltip: 'Decrease <b>Qi Intensity</b> and <b>Qi Control</b> by <num>50%</num>',
      effects: [
        { kind: 'intensity', multiplier: -0.5 },
        { kind: 'control', multiplier: -0.5 },
      ],
    },
  },
};

export const poolCondition: RecipeConditionEffect = {
  name: 'Energised',
  colour: 'purple',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Decrease <b>Qi Pool Cost</b> by <num>30%</num>',
      effects: [{ kind: 'pool', multiplier: 0.7 }],
    },
    negative: {
      tooltip: 'Increase <b>Qi Pool Cost</b> by <num>30%</num>',
      effects: [{ kind: 'pool', multiplier: 1.3 }],
    },
    veryPositive: {
      tooltip: 'Decrease <b>Qi Pool Cost</b> by <num>60%</num>',
      effects: [{ kind: 'pool', multiplier: 0.4 }],
    },
    veryNegative: {
      tooltip: 'Increase <b>Qi Pool Cost</b> by <num>60%</num>',
      effects: [{ kind: 'pool', multiplier: 1.6 }],
    },
  },
};

export const stabilityCondition: RecipeConditionEffect = {
  name: 'Stable',
  colour: 'gold',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Decrease <b>Stability cost</b> by <num>30%</num>',
      effects: [{ kind: 'stability', multiplier: 0.7 }],
    },
    negative: {
      tooltip: 'Increase <b>Stability cost</b> by <num>30%</num>',
      effects: [{ kind: 'stability', multiplier: 1.3 }],
    },
    veryPositive: {
      tooltip: 'Decrease <b>Stability cost</b> by <num>60%</num>',
      effects: [{ kind: 'stability', multiplier: 0.4 }],
    },
    veryNegative: {
      tooltip: 'Increase <b>Stability cost</b> by <num>60%</num>',
      effects: [{ kind: 'stability', multiplier: 1.6 }],
    },
  },
};

export const chanceCondition: RecipeConditionEffect = {
  name: 'Fortuitous',
  colour: '#ff004c',
  conditionEffects: {
    neutral: {
      tooltip: '<i>No special effects</i>',
      effects: [],
    },
    positive: {
      tooltip: 'Increase technique <b>Success Chance</b> by <num>25%</num>',
      effects: [{ kind: 'chance', bonus: 0.25 }],
    },
    negative: {
      tooltip: 'Decrease technique <b>Success Chance</b> by <num>25%</num>',
      effects: [{ kind: 'chance', bonus: -0.25 }],
    },
    veryPositive: {
      tooltip: 'Increase technique <b>Success Chance</b> by <num>50%</num>',
      effects: [{ kind: 'chance', bonus: 0.5 }],
    },
    veryNegative: {
      tooltip: 'Decrease technique <b>Success Chance</b> by <num>50%</num>',
      effects: [{ kind: 'chance', bonus: -0.5 }],
    },
  },
};

export const craftingConditions = [
  neutralCondition,
  controlCondition,
  intensityCondition,
  insightCondition,
  poolCondition,
  stabilityCondition,
  chanceCondition,
];

export const conditionRealmMap: Record<Realm, RecipeConditionEffect[]> = {
  mundane: [controlCondition],
  bodyForging: [controlCondition],
  meridianOpening: [controlCondition, intensityCondition, insightCondition],
  qiCondensation: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  coreFormation: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  pillarCreation: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  lifeFlourishing: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  worldShaping: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  innerGenesis: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
  soulAscension: [
    controlCondition,
    intensityCondition,
    insightCondition,
    poolCondition,
    stabilityCondition,
  ],
};
