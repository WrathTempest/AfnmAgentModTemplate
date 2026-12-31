import { Buff, BuffEffect, GroundCombatImage } from '../../../types/buff';
import { tr } from '../../../util/translation';

import fragrantBlossomImg from '../../../assets/techniques/blossom/fragrantBlossom.png';
import ironBlossomImg from '../../../assets/techniques/blossom/ironBlossom.png';
import razorBlossomImg from '../../../assets/techniques/blossom/razorBlossom.png';
import fatalFloraImg from '../../../assets/techniques/blossom/fatalFlora.png';
import radiantBlossomImg from '../../../assets/techniques/blossom/radiantBlossom.png';
import witheringBlossomImg from '../../../assets/techniques/blossom/witheringBlossom.png';
import toxicBlossomImg from '../../../assets/techniques/blossom/toxicBlossom.png';
import sovereignBlossomImg from '../../../assets/techniques/blossom/sovereignBlossom.png';

import rotImg from '../../../assets/techniques/blossom/soilDepletion.png';

import { flag } from '../../../util/flag';

export const blossomHalveFlag = 'blossomHalve';
export const blossomFlag = 'Blossom';
export const ironthornName = 'Ironthorn';
export const ironthornMultiplier = 1.25;
export const corpsebloomName = 'Corpsebloom';
export const corpsebloomBonus = 0.25;
export const secondSpringTrigger = 'secondSpring';

// Blossom technique names
const rotName = 'Rot';
const fatalFloraName = 'Fatal Flora';
const fragrantBlossomName = 'Fragrant Blossom';
const razorBlossomName = 'Razor Blossom';
const ironBlossomName = 'Iron Blossom';
const radiantBlossomName = 'Radiant Blossom';
const toxicBlossomName = 'Toxic Blossom';
const witheringBlossomName = 'Withering Blossom';
const sovereignBlossomName = 'Sovereign Blossom';
export const festeringToxicityName = 'Festering Toxicity';

// Factory function to create attuned Fatal Flora buffs
const createAttunedFatalFlora = (blossomName: string, attunedName: string): Buff => ({
  name: attunedName,
  icon: fatalFloraImg,
  type: 'blossom',
  canStack: true,
  tooltip: tr(
    'Consume a stack to prevent the next time <name>{blossomName}</name> would <name>decay</name>.',
    { blossomName: blossomName },
  ),
  stats: undefined,
  stacks: 1,
  cantUpgrade: true,
});

// Blossom types data
export const blossomTypes: { name: string; attunedName: string }[] = [
  { name: razorBlossomName, attunedName: 'Fatal Flora (Razor)' },
  { name: ironBlossomName, attunedName: 'Fatal Flora (Iron)' },
  { name: radiantBlossomName, attunedName: 'Fatal Flora (Radiant)' },
  { name: toxicBlossomName, attunedName: 'Fatal Flora (Toxic)' },
  { name: witheringBlossomName, attunedName: 'Fatal Flora (Withering)' },
  { name: sovereignBlossomName, attunedName: 'Fatal Flora (Sovereign)' },
];

export const overgrowthBonus = (flagName: string): string => {
  return `1 + (${flag(flagName)} >= 90) * 0.5`;
};

export const plantEffectMultiplier = (plant: string, bonus: number): string =>
  `(1 + ${bonus} * instances_${flag(plant)})`;

const ironthornEffect = plantEffectMultiplier(ironthornName, ironthornMultiplier - 1);

export const rot: Buff = {
  name: rotName,
  icon: rotImg,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  tooltip: 'Used to empower certain Blossom techniques.',
  stacks: 1,
  cantUpgrade: true,
};

// Create attuned Fatal Flora buffs using the factory function
export const fatalFloraRazor = createAttunedFatalFlora(
  razorBlossomName,
  blossomTypes[0].attunedName,
);
export const fatalFloraIron = createAttunedFatalFlora(ironBlossomName, blossomTypes[1].attunedName);
export const fatalFloraRadiant = createAttunedFatalFlora(
  radiantBlossomName,
  blossomTypes[2].attunedName,
);
export const fatalFloraToxic = createAttunedFatalFlora(
  toxicBlossomName,
  blossomTypes[3].attunedName,
);

export const fatalFloraWithering = createAttunedFatalFlora(
  witheringBlossomName,
  blossomTypes[4].attunedName,
);
export const fatalFloraSovereign = createAttunedFatalFlora(
  sovereignBlossomName,
  blossomTypes[5].attunedName,
);

// Helper to create trigger effects for Fatal Flora attunement
const createAttunementTrigger = (
  blossomName: string,
  attunedBuff: Buff,
): { trigger: string; effects: BuffEffect[] } => ({
  trigger: `beforeApplyBuff.${blossomName}`,
  effects: [
    {
      kind: 'buffSelf',
      buff: attunedBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
});

export const fatalFlora: Buff = {
  name: fatalFloraName,
  icon: fatalFloraImg,
  type: 'blossom',
  canStack: true,
  tooltip:
    'The next <name>Blossom</name> type you gain will consume <num>1</num> stack to prevent the next time that blossom type would <name>decay</name>.<br/><br/>This does not affect <name>Fragrant Blossom</name>.',
  stats: undefined,
  triggeredBuffEffects: [
    createAttunementTrigger(razorBlossomName, fatalFloraRazor),
    createAttunementTrigger(ironBlossomName, fatalFloraIron),
    createAttunementTrigger(radiantBlossomName, fatalFloraRadiant),
    createAttunementTrigger(toxicBlossomName, fatalFloraToxic),
    createAttunementTrigger(witheringBlossomName, fatalFloraWithering),
    createAttunementTrigger(sovereignBlossomName, fatalFloraSovereign),
  ],
  stacks: 1,
  cantUpgrade: true,
};

const createDecayEffect = (fatalFloraBuff: Buff | undefined): BuffEffect[] => {
  const fatalBuffEffect: BuffEffect[] = [];
  if (fatalFloraBuff) {
    fatalBuffEffect.push({
      kind: 'consumeSelf',
      buff: fatalFloraBuff,
      hideBuff: true,
      condition: {
        kind: 'condition',
        condition: `${flag(fatalFloraBuff.name)} > 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    });
  }

  return [
    {
      kind: 'multiply',
      condition: fatalFloraBuff
        ? {
            kind: 'condition',
            condition: `${flag(fatalFloraBuff.name)} == 0`,
          }
        : undefined,
      amount: {
        value: -0.5,
        stat: undefined,
      },
      triggerKey: blossomHalveFlag,
    },
    {
      kind: 'buffSelf',
      condition: fatalFloraBuff
        ? {
            kind: 'condition',
            condition: `${flag(fatalFloraBuff.name)} == 0`,
          }
        : undefined,
      buff: rot,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    ...fatalBuffEffect,
  ];
};

const decayTooltip =
  '<br/>At the end of each round <name>decay</name>, losing <num>half</num> the stacks and gaining <num>1</num> stack of <name>Rot</name>.';

export const fragrantBlossom: Buff = {
  name: fragrantBlossomName,
  icon: fragrantBlossomImg,
  type: 'blossom',
  canStack: true,
  maxStacks: 90,
  buffType: blossomFlag,
  statsTooltip:
    'Blossom Boost: <num>+0.5%</num> per stack up to a maximum of <num>+45%</num>. If you have <num>90</num> stacks, gain an additional <num>+22.5%</num>.',
  stats: {
    blossomBoost: {
      value: 0.5,
      stat: undefined,
      scaling: 'stacks',
      eqn: overgrowthBonus('stacks'),
      max: {
        value: 45,
        stat: undefined,
        eqn: overgrowthBonus('stacks'),
      },
    },
  },
  tooltip: decayTooltip,
  combatImage: {
    image: fragrantBlossomImg,
    position: 'scatter',
  },
  onRoundEffects: [...createDecayEffect(undefined)],
  stacks: 1,
  priority: 0,
  cantUpgrade: true,
};

export const razorBlossom: Buff = {
  name: razorBlossomName,
  icon: razorBlossomImg,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  maxStacks: 90,
  buffType: blossomFlag,
  combatImage: {
    image: razorBlossomImg,
    position: 'scatter',
  },
  tooltip: `After each technique deal {damage.amount} damage per stack. If you have <num>90</num> stacks, increase this by <num>50%</num>.
  <br/>
  ${decayTooltip}`,
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.135,
        stat: 'power',
        scaling: 'stacks',
        eqn: `(${overgrowthBonus('stacks')}) * ${ironthornEffect}`,
      },
    },
  ],
  onRoundEffects: [...createDecayEffect(fatalFloraRazor)],
  stacks: 1,
  priority: -1,
  cantUpgrade: true,
};

export const ironBlossom: Buff = {
  name: ironBlossomName,
  icon: ironBlossomImg,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  maxStacks: 90,
  buffType: blossomFlag,
  combatImage: {
    image: ironBlossomImg,
    position: 'scatter',
  },
  tooltip: `After each technique gain {barrier.amount} barrier per stack. If you have <num>90</num> stacks, increase this by <num>50%</num>.
  <br/>
  ${decayTooltip}`,
  afterTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.09,
        stat: 'power',
        scaling: 'stacks',
        eqn: `(${overgrowthBonus('stacks')}) * ${ironthornEffect}`,
      },
    },
  ],
  onRoundEffects: [...createDecayEffect(fatalFloraIron)],
  onRoundStartEffects: [],
  stacks: 1,
  priority: -1,
  cantUpgrade: true,
};

export const radiantBlossom: Buff = {
  name: radiantBlossomName,
  icon: radiantBlossomImg,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  maxStacks: 90,
  buffType: blossomFlag,
  combatImage: {
    image: radiantBlossomImg,
    position: 'scatter',
  },
  tooltip: `After each technique heal for {heal.amount} per stack. If you have <num>90</num> stacks, increase this by <num>50%</num>.
  <br/>
  ${decayTooltip}`,
  afterTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.0675,
        stat: 'power',
        scaling: 'stacks',
        eqn: overgrowthBonus('stacks'),
      },
    },
  ],
  onRoundEffects: [...createDecayEffect(fatalFloraRadiant)],
  onRoundStartEffects: [],
  stacks: 1,
  priority: -1,
  cantUpgrade: true,
};

export const toxicBlossom: Buff = {
  name: toxicBlossomName,
  icon: toxicBlossomImg,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  maxStacks: 90,
  buffType: blossomFlag,
  combatImage: {
    image: toxicBlossomImg,
    position: 'scatter',
  },
  tooltip: `After each technique inflict {buffTarget.amount} of {buffTarget.buff} per stack. If you have <num>90</num> stacks, increase the stacks inflicted by <num>50%</num>.
  <br/>
  ${decayTooltip}`,
  afterTechniqueEffects: [
    {
      kind: 'buffTarget',
      buff: {
        name: festeringToxicityName,
        icon: toxicBlossomImg,
        canStack: true,
        stats: undefined,
        type: 'blossom',
        afterTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.027,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'multiply',
            amount: {
              value: -0.5,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
        eqn: `(${overgrowthBonus('stacks')}) * ${plantEffectMultiplier(corpsebloomName, corpsebloomBonus)}`,
      },
    },
  ],
  onRoundEffects: [...createDecayEffect(fatalFloraToxic)],
  stacks: 1,
  priority: -1,
  cantUpgrade: true,
};

export const witheringBlossom: Buff = {
  name: witheringBlossomName,
  icon: witheringBlossomImg,
  type: 'blossom',
  canStack: true,
  maxStacks: 90,
  buffType: blossomFlag,
  statsTooltip:
    'Power: {power} per stack up to a maximum of <num>+180%</num>. If you have <num>90</num> stacks, gain an additional <num>+90%</num>.',
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      eqn: overgrowthBonus('stacks'),
      max: {
        value: 1.8,
        stat: 'power',
        eqn: overgrowthBonus('stacks'),
      },
    },
  },
  tooltip: decayTooltip,
  combatImage: {
    image: witheringBlossomImg,
    position: 'scatter',
  },
  onRoundEffects: [...createDecayEffect(fatalFloraWithering)],
  stacks: 1,
  priority: -3,
  cantUpgrade: true,
};

export const sovereignBlossom: Buff = {
  name: sovereignBlossomName,
  icon: sovereignBlossomImg,
  type: 'blossom',
  canStack: true,
  maxStacks: 90,
  buffType: blossomFlag,
  combatImage: {
    image: sovereignBlossomImg,
    position: 'scatter',
  },
  statsTooltip: `<name>Damage Boost</name>, <name>Barrier Boost</name>, <name>Healing Boost</name>: {damageBoost} per stack up to a maximum of <num>+30%</num>. If you have <num>90</num> stacks, gain an additional <num>+15%</num>.`,
  stats: {
    damageBoost: {
      value: 30 / 90,
      stat: undefined,
      scaling: 'stacks',
      eqn: overgrowthBonus('stacks'),
      max: {
        value: 30,
        stat: undefined,
        eqn: overgrowthBonus('stacks'),
      },
    },
    barrierBoost: {
      value: 30 / 90,
      stat: undefined,
      scaling: 'stacks',
      eqn: overgrowthBonus('stacks'),
      max: {
        value: 30,
        stat: undefined,
        eqn: overgrowthBonus('stacks'),
      },
    },
    healingBoost: {
      value: 30 / 90,
      stat: undefined,
      scaling: 'stacks',
      eqn: overgrowthBonus('stacks'),
      max: {
        value: 30,
        stat: undefined,
        eqn: overgrowthBonus('stacks'),
      },
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: [...createDecayEffect(fatalFloraSovereign)],
  stacks: 1,
  priority: -1,
  cantUpgrade: true,
};

export const fungalGrowthTrigger = 'fungalGrowthTrigger';
export const sporefloodName = 'Sporeflood';
const fungalGrowthCost = `1 + 2 * (${flag(sporefloodName)} > 0)`;
export const fungalGrowthEffects: BuffEffect[] = [
  {
    kind: 'add',
    condition: {
      kind: 'condition',
      condition: `${flag(rot.name)} >= (${fungalGrowthCost})`,
    },
    amount: {
      value: 1,
      stat: undefined,
      eqn: `1 + (${flag(sporefloodName)} > 0)`,
    },
  },
  {
    kind: 'consumeSelf',
    condition: {
      kind: 'condition',
      condition: `${flag(rot.name)} >= (${fungalGrowthCost})`,
    },
    buff: rot,
    amount: {
      value: 1,
      stat: undefined,
      eqn: fungalGrowthCost,
    },
  },
  {
    kind: 'setState',
    key: 'fungalGrowth',
    condition: {
      kind: 'condition',
      condition: 'floor(stacks / 30) != fungalGrowth',
    },
    triggerKey: fungalGrowthTrigger,
    value: {
      value: 1,
      stat: undefined,
      eqn: 'floor(stacks / 30)',
    },
  },
];

export const fungalGrowthTooltip =
  'Before each technique, consume <num>1</num> <name>Rot</name> to grow by <num>1</num> stack.';

export const fungalBuffType = 'Fungal';

export const sporeBuffType = 'Spore';
export const sporeScaling = `ceil(${flag(fungalBuffType)} / 30)`;

export const seedBuffType = 'Seed';

export const seedBloom = 'seedBloom';
export const seedBloomComplete = 'seedBloomComplete';

export const blossoms: Record<string, Buff> = {
  [razorBlossomName]: razorBlossom,
  [ironBlossomName]: ironBlossom,
  [radiantBlossomName]: radiantBlossom,
  [toxicBlossomName]: toxicBlossom,
  [witheringBlossomName]: witheringBlossom,
  [sovereignBlossomName]: sovereignBlossom,
  [fragrantBlossomName]: fragrantBlossom,
};

export interface PlantIngredient {
  blossom: Buff;
  amount: number;
}

/** Plants consume future blossom production, keeping separate growth and lifespans. */
export const createPlant = (
  definition: Omit<Buff, 'stacks' | 'canStack' | 'stats'> & Partial<Pick<Buff, 'stats'>>,
  ingredients: PlantIngredient[],
  growingImage = definition.icon,
  matureHalo?: GroundCombatImage['halo'],
): { growing: Buff; mature: Buff } => {
  const lifespan = 5;
  const mature: Buff = {
    stats: undefined,
    ...definition,
    type: 'blossom',
    buffType: 'Plant',
    canStack: true,
    allowMultipleInstances: true,
    cantUpgrade: true,
    stacks: lifespan,
    initialState: { ...definition.initialState, secondSpringUsed: '0' },
    triggeredBuffEffects: [
      ...(definition.triggeredBuffEffects ?? []),
      {
        trigger: secondSpringTrigger,
        effects: [
          {
            kind: 'add',
            condition: { kind: 'condition', condition: 'secondSpringUsed == 0' },
            amount: { value: 1, stat: undefined, eqn: 'extension' },
          },
          {
            kind: 'setState',
            key: 'secondSpringUsed',
            value: { value: 1, stat: undefined },
          },
        ],
      },
    ],
    onRoundEffects: [
      {
        kind: 'buffSelf',
        buff: rot,
        amount: { value: 1, stat: undefined },
      },
      { kind: 'add', amount: { value: -1, stat: undefined } },
      ...(definition.onRoundEffects ?? []),
    ],
    combatImage: {
      position: 'ground',
      image: definition.icon,
      scale: 0.65,
      upright: true,
      halo: matureHalo,
    },
  };
  const complete = ingredients
    .map((ingredient, index) => `growth${index} >= ${ingredient.amount}`)
    .join(' && ');
  const growing: Buff = {
    name: `Growing ${definition.name}`,
    icon: definition.icon,
    type: 'blossom',
    buffType: 'Growing Plant',
    canStack: false,
    allowMultipleInstances: true,
    cantUpgrade: false,
    stats: undefined,
    stacks: 1,
    initialState: Object.fromEntries(ingredients.map((_, index) => [`growth${index}`, '0'])),
    iconBadgeValue: {
      value: 1,
      stat: undefined,
      eqn: ingredients.map((_, index) => `growth${index}`).join(' + '),
    },
    tooltip:
      ingredients
        .map(
          (ingredient, index) =>
            `<name>${ingredient.blossom.name}</name>: <num>{growth${index}}</num> / <num>${ingredient.amount}</num>`,
        )
        .join('<br/>') +
      `<br/>Consumes these blossoms as you generate them. Once fully grown, becomes <name>${definition.name}</name> with {intercept.buffSelf.amount.value} stacks.`,
    childBuffs: ingredients.map((ingredient) => ({ condition: '1', buff: ingredient.blossom })),
    combatImage: {
      position: 'ground',
      image: growingImage,
      scale: 0.2,
      scaleExpression: `0.2 + 0.45 * min(1, (${ingredients.map((_, index) => `growth${index}`).join(' + ')}) / ${ingredients.reduce((total, ingredient) => total + ingredient.amount, 0)})`,
      upright: true,
    },
    interceptBuffEffects: ingredients.map((ingredient, index) => ({
      buff: ingredient.blossom.name,
      afterAmplifiers: true,
      blockAmount: { value: 1, stat: undefined, eqn: `${ingredient.amount} - growth${index}` },
      effects: [
        {
          kind: 'setState',
          key: `growth${index}`,
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'intercepted' },
        },
        {
          kind: 'defer',
          condition: { kind: 'condition', condition: complete },
          effects: [
            { kind: 'negate' },
            {
              kind: 'buffSelf',
              buff: mature,
              inheritGroundPosition: true,
              amount: { value: lifespan, stat: undefined, upgradeKey: 'lifespan' },
            },
          ],
        },
      ],
    })),
  };
  return { growing, mature };
};
