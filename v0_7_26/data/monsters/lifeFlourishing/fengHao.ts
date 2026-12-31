import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';

import imageAsset from '../../../assets/monster/fengHao.png';
import offensiveIcon from '../../../assets/monster/fengHao-offensive.png';
import hitIcon from '../../../assets/monster/fengHao-hit.png';

import phase2Img from '../../../assets/monster/damagedFengHao.png';
import offensiveImageAsset from '../../../assets/monster/damagedFengHao-offensive.png';
import hitImageAsset from '../../../assets/monster/damagedFengHao-hit.png';

import {
  blizzardAspect,
  frostbiteDebuff,
  mistAspect,
  thunderAspect,
} from '../../techniques/cloud/cloud';

import blessingIcon from '../../../assets/techniques/cloud/StormDragonsBlessing.png';
import assaultIcon from '../../../assets/techniques/cloud/DragonsAssault.png';
import favorIcon from '../../../assets/techniques/cloud/StormsFavor.png';
import furyIcon from '../../../assets/techniques/cloud/FuriousDragonsStorm.png';
import prideIcon from '../../../assets/techniques/cloud/DragonsPride.png';
import aidIcon from '../../../assets/techniques/cloud/StormsAid.png';
import fireBreathIcon from '../../../assets/techniques/cloud/FireBreath.png';
import lightningBreathIcon from '../../../assets/techniques/cloud/LightningBreath.png';
import frostBreathIcon from '../../../assets/techniques/cloud/FrostBreath.png';
import thunderingStormIcon from '../../../assets/techniques/cloud/ThunderingStorm.png';
import submergeIcon from '../../../assets/techniques/cloud/SubmergeInTheClouds.png';
import mistySkiesIcon from '../../../assets/techniques/cloud/MistySkies.png';
import jumpingStaticIcon from '../../../assets/techniques/cloud/JumpingStatic.png';
import frostedScalesIcon from '../../../assets/techniques/cloud/FrostedScales.png';
import fusionIcon from '../../../assets/techniques/cloud/FusionStorm.png';
import condensingMistIcon from '../../../assets/techniques/cloud/CondensingMist.png';
import thunderFuryIcon from '../../../assets/techniques/cloud/ThunderDragonsFury.png';
import frostFuryIcon from '../../../assets/techniques/cloud/FrostDragonsFury.png';
import mistyRetreatIcon from '../../../assets/techniques/cloud/MistyRetreat.png';
import condensedLightningIcon from '../../../assets/techniques/cloud/CondensedLightning.png';
import frozenWastesIcon from '../../../assets/techniques/cloud/FrozenWastes.png';
import obscuringMistIcon from '../../../assets/techniques/cloud/ObscuringMist.png';
import worldsThunderIcon from '../../../assets/techniques/cloud/WorldsThunder.png';
import iconAsset from '../../../assets/techniques/cloud/WorldsMist.png';
import { dragonSinew } from '../../items/material/dragonSinew';

/** Passive Buffs */

const stormDragonBlessing: Buff = {
  name: "Storm Dragon's Blessing",
  icon: blessingIcon,
  canStack: true,
  stats: {
    dr: {
      value: 65,
      stat: undefined,
    },
  },
  tooltip: `Lose <num>1</num> stack each time health is damaged.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
  maxStacks: 3,
  type: 'cloud',
};

/** First Phase < 80% HP Buff */

const dragonsAssault: Buff = {
  name: "Dragon's Assault",
  icon: assaultIcon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 30,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  type: 'cloud',
};

const stormsFavor: Buff = {
  name: "Storm's Favor",
  icon: favorIcon,
  canStack: false,
  stats: undefined,
  tooltip: `At the start of each round gain <num>3</num> stacks of <name>${stormDragonBlessing.name}</name>.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: stormDragonBlessing,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: dragonsAssault,
      condition: {
        kind: 'condition',
        condition: `${flag(stormDragonBlessing.name)} == 0 && ${flag(`Dragon's Assault`)} == 0 && (hp < maxhp * 0.8)`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'cloud',
};

const furiousDragonsStorm: Buff = {
  name: "Furious Dragon's Storm",
  icon: furyIcon,
  canStack: true,
  stats: {
    dr: {
      value: 45,
      stat: undefined,
    },
  },
  tooltip: `Lose <num>1</num> stack each time health is damaged.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
  maxStacks: 6,
  type: 'cloud',
};

/** Second Phase < 20% HP Buff */

const dragonsPride: Buff = {
  name: "Dragon's Pride",
  icon: prideIcon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 45,
      stat: undefined,
    },
    healingBoost: {
      value: 45,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  type: 'cloud',
};

const stormsAid: Buff = {
  name: "Storm's Aid",
  icon: aidIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: furiousDragonsStorm,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: dragonsPride,
      condition: {
        kind: 'condition',
        condition: `${flag(stormDragonBlessing.name)} == 0 && ${flag(`Dragon's Pride`)} == 0 && (hp < maxhp * 0.2)`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'cloud',
};

/** First Phase 80% - 100% Techniques */

const damageTech: Technique = {
  //just damage
  name: 'Fire Breath',
  icon: fireBreathIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const thunderBuffDamageTech: Technique = {
  //damage and stack thunder
  name: 'Lightning Breath',
  icon: lightningBreathIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const frostbiteDamageTech: Technique = {
  name: 'Frost Breath',
  icon: frostBreathIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: frostbiteDebuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const thunderStackDamageTech: Technique = {
  name: 'Thundering Storm',
  icon: thunderingStormIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: thunderAspect.name,
      },
    },
  ],
};

const thunderSetupTech: Technique = {
  name: 'Submerge In The Clouds',
  icon: submergeIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

/** First Phase 50% - 80% Techniques */

const mistHealTech: Technique = {
  name: 'Misty Skies',
  icon: mistySkiesIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
  ],
};

/** First Phase 0% - 50% Buffs */

const jumpingStatic: Buff = {
  name: 'Jumping Static',
  icon: jumpingStaticIcon,
  canStack: false,
  stats: {
    cloudBoost: {
      value: 15,
      stat: undefined,
    },
  },
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: thunderAspect.name,
      },
    },
  ],
  stacks: 1,
  type: 'cloud',
};

const frostedScales: Buff = {
  name: 'Frosted Scales',
  icon: frostedScalesIcon,
  canStack: false,
  stats: {
    protection: {
      value: 25,
      stat: undefined,
    },
  },
  stacks: 1,
  type: 'cloud',
};

/** First Phase 0% - 50% Techniques */

const dualStormTech: Technique = {
  name: 'Fusion Storm',
  icon: fusionIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const staticChargeTech: Technique = {
  name: 'Static Charge',
  icon: jumpingStaticIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: jumpingStatic,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const frozenScalesTech: Technique = {
  name: 'Frozen Scales',
  icon: frostedScalesIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: frostedScales,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: frostbiteDebuff,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const mistStackTech: Technique = {
  name: 'Condensing Mist',
  icon: condensingMistIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.03,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

/** Second Phase 20% - 100% Techniques */

const thunderDragonFury: Technique = {
  name: "Thunder Dragon's Fury",
  icon: thunderFuryIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const frostDragonFury: Technique = {
  name: "Frost Dragon's Fury",
  icon: frostFuryIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.65,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const mistyRetreat: Technique = {
  name: 'Misty Retreat',
  icon: mistyRetreatIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const thunderConditionTech: Technique = {
  name: 'Condensed Lightning',
  icon: condensedLightningIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.4,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: thunderAspect,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};

const frostbiteConditionTech: Technique = {
  name: 'Frozen Wastes',
  icon: frozenWastesIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: blizzardAspect,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};

const mistConditionTech: Technique = {
  name: 'Obscuring Mist',
  icon: obscuringMistIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.25,
        stat: 'maxhp',
      },
    },
    {
      kind: 'consumeSelf',
      buff: mistAspect,
      amount: {
        value: 20,
        stat: undefined,
      },
    },
  ],
};

/** Second Phase 0% - 20% Techniques */

const worldsThunder: Technique = {
  name: "World's Thunder",
  icon: worldsThunderIcon,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.9,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};

const worldsMist: Technique = {
  name: "World's Mist",
  icon: iconAsset,
  type: 'cloud',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const fengHaoPhaseTwo: EnemyEntity = {
  name: 'Feng Hao',
  image: phase2Img,
  offensiveImage: { image: offensiveImageAsset, scale: 1 }, // this guy a DRAGON - cloud boss
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++',
  stances: [
    {
      name: 'baseline',
      techniques: [
        frostDragonFury,
        thunderDragonFury,
        thunderDragonFury,
        frostDragonFury,
        mistyRetreat,
        damageTech,
        damageTech,
        mistyRetreat,
      ],
    },
    {
      name: 'thunderCondition',
      techniques: [
        frostDragonFury,
        mistyRetreat,
        frostbiteDamageTech,
        thunderConditionTech,
        damageTech,
        damageTech,
        damageTech,
        mistyRetreat,
      ],
    },
    {
      name: 'blizzardCondition',
      techniques: [
        thunderDragonFury,
        damageTech,
        damageTech,
        mistyRetreat,
        damageTech,
        frostbiteConditionTech,
        damageTech,
        mistyRetreat,
      ],
    },
    {
      name: 'mistCondition',
      techniques: [
        frostDragonFury,
        thunderDragonFury,
        damageTech,
        damageTech,
        damageTech,
        thunderDragonFury,
        mistConditionTech,
        damageTech,
      ],
    },
    {
      name: 'lastStand',
      techniques: [
        frostDragonFury,
        worldsThunder,
        damageTech,
        damageTech,
        damageTech,
        worldsThunder,
        mistyRetreat,
        worldsMist,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'baseline',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          thunderDragonFury,
          frostDragonFury,
          mistyRetreat,
          damageTech,
          damageTech,
          frostDragonFury,
          mistyRetreat,
        ],
      },
      {
        name: 'thunderCondition',
        techniques: [
          frostDragonFury,
          mistyRetreat,
          frostbiteDamageTech,
          thunderConditionTech,
          damageTech,
          damageTech,
          damageTech,
          frostbiteDamageTech,
          mistyRetreat,
        ],
      },
      {
        name: 'blizzardCondition',
        techniques: [
          thunderDragonFury,
          damageTech,
          damageTech,
          mistyRetreat,
          damageTech,
          frostbiteConditionTech,
          damageTech,
          frostbiteConditionTech,
          mistyRetreat,
        ],
      },
      {
        name: 'mistCondition',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          damageTech,
          damageTech,
          damageTech,
          thunderDragonFury,
          mistConditionTech,
          thunderDragonFury,
          damageTech,
        ],
      },
      {
        name: 'lastStand',
        techniques: [
          frostDragonFury,
          worldsThunder,
          damageTech,
          damageTech,
          damageTech,
          worldsThunder,
          mistyRetreat,
          worldsThunder,
          worldsMist,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'baseline',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          thunderDragonFury,
          frostDragonFury,
          mistyRetreat,
          damageTech,
          damageTech,
          frostDragonFury,
          thunderDragonFury,
          mistyRetreat,
        ],
      },
      {
        name: 'thunderCondition',
        techniques: [
          frostDragonFury,
          mistyRetreat,
          frostbiteDamageTech,
          thunderConditionTech,
          damageTech,
          damageTech,
          damageTech,
          frostbiteDamageTech,
          thunderConditionTech,
          mistyRetreat,
        ],
      },
      {
        name: 'blizzardCondition',
        techniques: [
          thunderDragonFury,
          damageTech,
          damageTech,
          mistyRetreat,
          damageTech,
          frostbiteConditionTech,
          damageTech,
          frostbiteConditionTech,
          damageTech,
          mistyRetreat,
        ],
      },
      {
        name: 'mistCondition',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          damageTech,
          damageTech,
          damageTech,
          thunderDragonFury,
          mistConditionTech,
          thunderDragonFury,
          mistConditionTech,
          damageTech,
        ],
      },
      {
        name: 'lastStand',
        techniques: [
          frostDragonFury,
          worldsThunder,
          damageTech,
          damageTech,
          damageTech,
          worldsThunder,
          mistyRetreat,
          worldsThunder,
          mistyRetreat,
          worldsMist,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'baseline',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          thunderDragonFury,
          frostDragonFury,
          mistyRetreat,
          damageTech,
          damageTech,
          frostDragonFury,
          thunderDragonFury,
          mistyRetreat,
          mistyRetreat,
        ],
      },
      {
        name: 'thunderCondition',
        techniques: [
          frostDragonFury,
          mistyRetreat,
          frostbiteDamageTech,
          thunderConditionTech,
          damageTech,
          damageTech,
          damageTech,
          frostbiteDamageTech,
          thunderConditionTech,
          damageTech,
          mistyRetreat,
        ],
      },
      {
        name: 'blizzardCondition',
        techniques: [
          thunderDragonFury,
          damageTech,
          damageTech,
          mistyRetreat,
          damageTech,
          frostbiteConditionTech,
          damageTech,
          frostbiteConditionTech,
          damageTech,
          mistyRetreat,
          mistyRetreat,
        ],
      },
      {
        name: 'mistCondition',
        techniques: [
          frostDragonFury,
          thunderDragonFury,
          damageTech,
          damageTech,
          damageTech,
          thunderDragonFury,
          mistConditionTech,
          thunderDragonFury,
          mistConditionTech,
          damageTech,
          damageTech,
        ],
      },
      {
        name: 'lastStand',
        techniques: [
          frostDragonFury,
          worldsThunder,
          damageTech,
          damageTech,
          damageTech,
          worldsThunder,
          mistyRetreat,
          worldsThunder,
          mistyRetreat,
          worldsMist,
          worldsMist,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'baseline',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'thunderCondition',
      condition: `(hp > maxhp * 0.2) && (${flag(thunderAspect.name)} >= 10)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'blizzardCondition',
      condition: `(hp > maxhp * 0.2) && (${flag(blizzardAspect.name)} >= 10)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'mistCondition',
      condition: `(hp > maxhp * 0.2) && (${flag(mistAspect.name)} >= 10)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'lastStand',
      condition: `(hp < maxhp * 0.2)`,
      repeatable: true,
    },
  ],
  statMultipliers: {
    hp: 1.1,
    power: 2,
  },
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...furiousDragonsStorm, stacks: 6 }, stormsAid],
  },
  spawnRoar: 'GrowlLoud',
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};

export const fengHao: EnemyEntity = {
  name: 'Feng Hao',
  image: imageAsset,
  offensiveImage: { image: offensiveIcon, scale: 1 }, // this guy a DRAGON - cloud boss
  hitImage: { image: hitIcon, scale: 1 },
  imageScale: 2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++',
  stances: [
    {
      name: 'eightyPercentFrostDamage',
      techniques: [
        frostbiteDamageTech,
        frostbiteDamageTech,
        damageTech,
        thunderBuffDamageTech,
        damageTech,
        damageTech,
        thunderBuffDamageTech,
        damageTech,
      ],
    },
    {
      name: 'eightyPercentThunderCharge',
      techniques: [
        thunderSetupTech,
        thunderBuffDamageTech,
        damageTech,
        damageTech,
        damageTech,
        thunderBuffDamageTech,
        thunderStackDamageTech,
        thunderStackDamageTech,
      ],
    },
    {
      name: 'fiftyPercentCharge',
      techniques: [
        thunderSetupTech,
        damageTech,
        damageTech,
        damageTech,
        thunderBuffDamageTech,
        thunderStackDamageTech,
        thunderStackDamageTech,
        mistHealTech,
      ],
    },
    {
      name: 'fiftyPercentHeal',
      techniques: [
        mistHealTech,
        thunderBuffDamageTech,
        damageTech,
        damageTech,
        damageTech,
        damageTech,
        thunderStackDamageTech,
        mistHealTech,
      ],
    },
    {
      name: 'zeroPercentPhase',
      techniques: [
        dualStormTech,
        frozenScalesTech,
        staticChargeTech,
        mistStackTech,
        thunderBuffDamageTech,
        thunderStackDamageTech,
        thunderStackDamageTech,
        mistHealTech,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'eightyPercentFrostDamage',
        techniques: [
          frostbiteDamageTech,
          frostbiteDamageTech,
          damageTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderBuffDamageTech,
          damageTech,
        ],
      },
      {
        name: 'eightyPercentThunderCharge',
        techniques: [
          thunderSetupTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
        ],
      },
      {
        name: 'fiftyPercentCharge',
        techniques: [
          thunderSetupTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          mistHealTech,
        ],
      },
      {
        name: 'fiftyPercentHeal',
        techniques: [
          mistHealTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderStackDamageTech,
          mistHealTech,
          mistHealTech,
        ],
      },
      {
        name: 'zeroPercentPhase',
        techniques: [
          dualStormTech,
          frozenScalesTech,
          staticChargeTech,
          mistStackTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          mistHealTech,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'eightyPercentFrostDamage',
        techniques: [
          frostbiteDamageTech,
          frostbiteDamageTech,
          damageTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderBuffDamageTech,
          frostbiteDamageTech,
          damageTech,
        ],
      },
      {
        name: 'eightyPercentThunderCharge',
        techniques: [
          thunderSetupTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
        ],
      },
      {
        name: 'fiftyPercentCharge',
        techniques: [
          thunderSetupTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          mistHealTech,
        ],
      },
      {
        name: 'fiftyPercentHeal',
        techniques: [
          mistHealTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderStackDamageTech,
          mistHealTech,
          thunderStackDamageTech,
          mistHealTech,
        ],
      },
      {
        name: 'zeroPercentPhase',
        techniques: [
          dualStormTech,
          frozenScalesTech,
          staticChargeTech,
          mistStackTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          mistHealTech,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'eightyPercentFrostDamage',
        techniques: [
          frostbiteDamageTech,
          frostbiteDamageTech,
          damageTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderBuffDamageTech,
          frostbiteDamageTech,
          damageTech,
          damageTech,
        ],
      },
      {
        name: 'eightyPercentThunderCharge',
        techniques: [
          thunderSetupTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          damageTech,
          thunderStackDamageTech,
        ],
      },
      {
        name: 'fiftyPercentCharge',
        techniques: [
          thunderSetupTech,
          damageTech,
          damageTech,
          damageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          mistHealTech,
          mistHealTech,
        ],
      },
      {
        name: 'fiftyPercentHeal',
        techniques: [
          mistHealTech,
          thunderBuffDamageTech,
          damageTech,
          damageTech,
          damageTech,
          damageTech,
          thunderStackDamageTech,
          mistHealTech,
          thunderStackDamageTech,
          damageTech,
          mistHealTech,
        ],
      },
      {
        name: 'zeroPercentPhase',
        techniques: [
          dualStormTech,
          frozenScalesTech,
          staticChargeTech,
          mistStackTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          thunderStackDamageTech,
          thunderBuffDamageTech,
          thunderStackDamageTech,
          dualStormTech,
          mistHealTech,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'random',
      stances: ['eightyPercentFrostDamage', 'eightyPercentThunderCharge'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'fiftyPercentCharge',
      condition: `(hp < maxhp * 0.8) && (hp > maxhp * 0.65)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'fiftyPercentHeal',
      condition: `(hp < maxhp * 0.65) && (hp > maxhp * 0.5)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'zeroPercentPhase',
      condition: `hp < maxhp * 0.5`,
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1.6,
    buffs: [{ ...stormDragonBlessing, stacks: 3 }, stormsFavor],
  },
  phases: [fengHaoPhaseTwo],
  spawnRoar: 'GrowlLoud',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: dragonSinew, amount: 1, chance: 1 },
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
