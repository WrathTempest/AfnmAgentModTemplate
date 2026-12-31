import { lifeFragment } from '../../items/treasure/lifeFragment';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { Buff, EnemyEntity, Technique } from '../../../types';

import icon from '../../../assets/monster/huiren.png';
import phase1offensiveImageAsset from '../../../assets/monster/huiren-offensive.png';
import phase1hitIcon from '../../../assets/monster/huiren-hit.png';
import phase2Icon from '../../../assets/monster/huirenPhaseTwo.png';
import offensiveImageAsset from '../../../assets/monster/huirenPhaseTwo-offensive.png';
import hitImageAsset from '../../../assets/monster/huirenPhaseTwo-hit.png';
import {
  celestialRotation,
  eternalSunlight,
  moonlight,
  sunlight,
} from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';
import { moonStrike } from '../../techniques/celestial/1/moonStrike';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';

import evasionIcon from '../../../assets/techniques/celestial/SkyhighEvasion.png';
import agentIcon from '../../../assets/techniques/celestial/HeavensAgent.png';
import tacticsIcon from '../../../assets/techniques/celestial/LiveTactics.png';
import callIcon from '../../../assets/techniques/celestial/CalloftheHeavens.png';
import refusalIcon from '../../../assets/techniques/celestial/RefusaltoFall.png';
import exhaustIcon from '../../../assets/techniques/celestial/Exhaustion.png';
import reignIcon from '../../../assets/techniques/celestial/LunarReigns.png';
import darknessIcon from '../../../assets/techniques/celestial/EncroachingDarkness.png';
import nightFreezeIcon from '../../../assets/techniques/celestial/NightsFreeze.png';
import clawIcon from '../../../assets/techniques/celestial/ClawStrike.png';
import reprieveIcon from '../../../assets/techniques/celestial/LunarReprieve.png';
import infusionIcon from '../../../assets/techniques/celestial/SolarInfusion.png';
import meteorShowerIcon from '../../../assets/techniques/celestial/MeteorShower.png';
import soothingIcon from '../../../assets/techniques/celestial/soothingMoonlight.png';
import blastIcon from '../../../assets/techniques/celestial/LunarBlast.png';
import iconAsset from '../../../assets/techniques/celestial/MoonBathe.png';
import { lunarFeather } from '../../items/material/lunarFeather';

/** Phase 1 buffs */

const setupBuff: Buff = {
  name: 'Skyhigh Evasion',
  icon: evasionIcon,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip: `Reduce taken damage and inflicted effects (<i><name>Damage, Barrier, Healing</name></i>) by <num>40%</num>.`,
  setupPercent: 0.4,
  type: 'celestial',
};

const damageBoostBuff: Buff = {
  name: "Heaven's Agent",
  icon: agentIcon,
  canStack: false,
  stats: {
    damageBoost: {
      value: 50,
      stat: undefined,
    },
  },
  stacks: 1,
};

const alternatingSurvival: Buff = {
  name: 'Live Tactics',
  icon: tacticsIcon,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip: `At the end of each round, convert between <name>Heaven's Agent</name> and <name>Skyhigh Evasion</name>.`,
  onRoundStartEffects: [
    {
      condition: {
        kind: 'condition',
        condition: `${flag(damageBoostBuff.name)} < 1 && ${flag(setupBuff.name)} < 1`,
      },
      kind: 'buffSelf',
      buff: damageBoostBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [
    {
      condition: {
        kind: 'condition',
        condition: `${flag(damageBoostBuff.name)} > 0`,
      },
      kind: 'convertSelf',
      source: damageBoostBuff,
      target: setupBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: damageBoostBuff.name,
      },
    },
    {
      condition: {
        kind: 'condition',
        condition: `${flag(setupBuff.name)} > 0`,
      },
      kind: 'convertSelf',
      source: setupBuff,
      target: damageBoostBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: setupBuff.name,
      },
    },
  ],
  type: 'celestial',
};

const callOfTheHeavens: Buff = {
  name: 'Call of the Heavens',
  icon: callIcon,
  canStack: false,
  stats: undefined,
  tooltip:
    'On each conversion between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> stack of {buffSelf.buff}.',
  triggeredBuffEffects: [
    {
      trigger: celestialRotation,
      effects: [
        {
          kind: 'buffSelf',
          buff: eternalSunlight,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: alternatingSurvival,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'celestial',
};

/** Phase 2 buffs */

const endureBuff: Buff = {
  name: 'Refusal to Fall',
  icon: refusalIcon,
  canStack: true,
  stats: undefined,
  stacks: 1,
  endurePercent: 0.75,
  tooltip: `After each technique lose <num>1</num> stack. If defeated while this buff is active, restore hp to <num>75%</num> and resist all damage except true damage until the end of the round.`,
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  type: 'celestial',
};

const endured: Buff = {
  name: 'Exhaustion',
  icon: exhaustIcon,
  canStack: false,
  stats: {
    power: {
      value: -0.1,
      stat: 'power',
    },
  },
  stacks: 1,
  tooltip: `Endured defeat and cannot do so again.`,
  type: 'celestial',
};

const lunarReigns: Buff = {
  name: 'Lunar Reigns',
  icon: reignIcon,
  canStack: false,
  stats: {
    celestialBoost: {
      value: 1,
      stat: undefined,
      scaling: moonlight.name,
    },
  },
  stacks: 1,
  tooltip: `Convert <name>Sunlight</name> and <name>Eternal Sunlight</name> into <name>Moonlight</name>.<br>If hp falls below <num>25%</num> gain <num>4</num> stacks of <name>Refusal to Fall</name>.`,
  beforeTechniqueEffects: [
    {
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} > 0`,
      },
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
    },
    {
      condition: {
        kind: 'condition',
        condition: `${flag(eternalSunlight.name)} > 0`,
      },
      kind: 'convertSelf',
      source: eternalSunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: eternalSunlight.name,
      },
    },
    {
      condition: {
        kind: 'condition',
        condition: `${flag(endured.name)} < 1 && (hp < maxhp * 0.25)`,
      },
      kind: 'buffSelf',
      buff: endureBuff,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
    {
      condition: {
        kind: 'condition',
        condition: `${flag(endureBuff.name)} > 0`,
      },
      kind: 'buffSelf',
      buff: endured,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  type: 'celestial',
};

const encroachingDarkness: Buff = {
  name: 'Encroaching Darkness',
  icon: darknessIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  type: 'celestial',
};

const nightsFreeze: Buff = {
  name: "Night's Freeze",
  icon: nightFreezeIcon,
  canStack: false,
  stats: {
    weakness: {
      value: 15,
      stat: undefined,
    },
    vulnerability: {
      value: 15,
      stat: undefined,
    },
    pillsDisabled: {
      value: 1,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  type: 'celestial',
};

/** Phase 1 techniques */

const damageTech: Technique = {
  name: 'Claw Strike',
  icon: clawIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.6,
        stat: 'power',
      },
    },
  ],
};

const barrierTech: Technique = {
  name: 'Lunar Reprieve',
  icon: reprieveIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const healTech: Technique = {
  name: 'Solar Infusion',
  icon: infusionIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const meteorShower: Technique = {
  name: 'Star Shower',
  icon: meteorShowerIcon,
  type: 'celestial',
  tooltip: `Deal {damage.amount} damage per <name>Eternal Sunlight</name>. Then, remove all <name>Eternal Sunlight</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.55,
        stat: 'power',
        scaling: eternalSunlight.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: eternalSunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: eternalSunlight.name,
      },
    },
  ],
};

/** Phase 2 techniques */

const lunarHeal: Technique = {
  name: 'Soothing Moonlight',
  icon: soothingIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const lunarDamage: Technique = {
  name: 'Lunar Blast',
  icon: blastIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const lunarStacks: Technique = {
  name: 'Moon Bathe',
  icon: iconAsset,
  type: 'celestial',
  effects: [
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const lunar75PercentDebuff: Technique = {
  name: 'Encroaching Darkness',
  icon: darknessIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffTarget',
      buff: encroachingDarkness,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const lunar50PercentDebuff: Technique = {
  name: "Night's Freeze",
  icon: nightFreezeIcon,
  type: 'celestial',
  effects: [
    {
      kind: 'buffTarget',
      buff: nightsFreeze,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const huirenPhaseTwo: EnemyEntity = {
  name: 'Huiren',
  image: phase2Icon,
  offensiveImage: { image: offensiveImageAsset, scale: 1 }, // this guy an OWL - celestial boss
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong+++',
  stances: [
    {
      name: 'setup',
      techniques: [
        lunarStacks,
        lunar75PercentDebuff,
        lunarDamage,
        damageTech,
        damageTech,
        lunarDamage,
        damageTech,
        damageTech,
      ],
    },
    {
      name: 'standard',
      techniques: [
        lunarDamage,
        damageTech,
        damageTech,
        damageTech,
        lunarHeal,
        lunarDamage,
        damageTech,
        damageTech,
      ],
    },
    {
      name: '50percent',
      techniques: [
        lunar50PercentDebuff,
        lunarHeal,
        lunarDamage,
        damageTech,
        damageTech,
        damageTech,
        lunarHeal,
        lunarHeal,
      ],
    },
    {
      name: '25percent',
      techniques: [
        damageTech,
        lunarHeal,
        lunarHeal,
        damageTech,
        lunarDamage,
        damageTech,
        lunarDamage,
        lunarHeal,
      ],
    },
    {
      name: '0percent',
      techniques: [
        lunarHeal,
        lunarDamage,
        lunarDamage,
        lunarDamage,
        lunarDamage,
        lunarHeal,
        lunarHeal,
        lunarDamage,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'setup',
        techniques: [
          lunarStacks,
          lunar75PercentDebuff,
          lunarDamage,
          damageTech,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          damageTech,
        ],
      },
      {
        name: 'standard',
        techniques: [
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          damageTech,
          lunarHeal,
          damageTech,
        ],
      },
      {
        name: '50percent',
        techniques: [
          lunar50PercentDebuff,
          lunarHeal,
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          lunarHeal,
        ],
      },
      {
        name: '25percent',
        techniques: [
          damageTech,
          lunarHeal,
          lunarHeal,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          lunarHeal,
          lunarHeal,
        ],
      },
      {
        name: '0percent',
        techniques: [
          lunarHeal,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarHeal,
          lunarHeal,
          lunarDamage,
          lunarDamage,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'setup',
        techniques: [
          lunarStacks,
          lunar75PercentDebuff,
          lunarDamage,
          damageTech,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          lunarHeal,
          damageTech,
        ],
      },
      {
        name: 'standard',
        techniques: [
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          damageTech,
          lunarHeal,
          lunarDamage,
          damageTech,
        ],
      },
      {
        name: '50percent',
        techniques: [
          lunar50PercentDebuff,
          lunarHeal,
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          lunarHeal,
          lunarHeal,
        ],
      },
      {
        name: '25percent',
        techniques: [
          damageTech,
          lunarHeal,
          lunarHeal,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          lunarHeal,
          lunarDamage,
          lunarHeal,
        ],
      },
      {
        name: '0percent',
        techniques: [
          lunarHeal,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarHeal,
          lunarHeal,
          lunarDamage,
          lunarHeal,
          lunarDamage,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'setup',
        techniques: [
          lunarStacks,
          lunar75PercentDebuff,
          lunarDamage,
          damageTech,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          lunarHeal,
          damageTech,
          damageTech,
        ],
      },
      {
        name: 'standard',
        techniques: [
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          damageTech,
          lunarHeal,
          lunarDamage,
          damageTech,
          damageTech,
        ],
      },
      {
        name: '50percent',
        techniques: [
          lunar50PercentDebuff,
          lunarHeal,
          lunarDamage,
          damageTech,
          damageTech,
          damageTech,
          lunarHeal,
          lunarDamage,
          lunarHeal,
          damageTech,
          lunarHeal,
        ],
      },
      {
        name: '25percent',
        techniques: [
          damageTech,
          lunarHeal,
          lunarHeal,
          damageTech,
          lunarDamage,
          damageTech,
          lunarDamage,
          lunarHeal,
          lunarDamage,
          lunarHeal,
          lunarHeal,
        ],
      },
      {
        name: '0percent',
        techniques: [
          lunarHeal,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarDamage,
          lunarHeal,
          lunarHeal,
          lunarDamage,
          lunarHeal,
          lunarDamage,
          lunarDamage,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'standard',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup',
      condition: `1`,
    },
    {
      kind: 'single',
      stance: '50percent',
      condition: `(hp > maxhp * 0.5) && (hp < maxhp * 0.75)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: '25percent',
      condition: `(hp > maxhp * 0.25) && (hp < maxhp * 0.5)`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: '0percent',
      condition: `(hp < maxhp * 0.25)`,
      repeatable: true,
    },
  ],
  statMultipliers: {
    hp: 1.8,
    power: 1.3,
  },
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...lunarReigns, stacks: 1 }],
  },
  spawnRoar: 'GrowlScreech',
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};

export const huiren: EnemyEntity = {
  name: 'Huiren',
  image: icon,
  offensiveImage: { image: phase1offensiveImageAsset, scale: 1 }, // this guy an OWL - celestial boss
  hitImage: { image: phase1hitIcon, scale: 1 },
  imageScale: 2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'standard',
      techniques: [
        damageTech,
        barrierTech,
        moonStrike,
        damageTech,
        sunStrike,
        healTech,
        damageTech,
        damageTech,
      ],
    },
    {
      name: 'rain',
      techniques: [
        barrierTech,
        barrierTech,
        healTech,
        healTech,
        damageTech,
        moonStrike,
        sunStrike,
        meteorShower,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'standard',
        techniques: [
          damageTech,
          barrierTech,
          moonStrike,
          damageTech,
          sunStrike,
          healTech,
          damageTech,
          moonStrike,
          damageTech,
        ],
      },
      {
        name: 'rain',
        techniques: [
          barrierTech,
          barrierTech,
          healTech,
          healTech,
          damageTech,
          moonStrike,
          sunStrike,
          moonStrike,
          meteorShower,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'standard',
        techniques: [
          damageTech,
          barrierTech,
          moonStrike,
          damageTech,
          sunStrike,
          healTech,
          damageTech,
          moonStrike,
          sunStrike,
          damageTech,
        ],
      },
      {
        name: 'rain',
        techniques: [
          barrierTech,
          barrierTech,
          healTech,
          healTech,
          damageTech,
          moonStrike,
          sunStrike,
          moonStrike,
          sunStrike,
          meteorShower,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'standard',
        techniques: [
          damageTech,
          barrierTech,
          moonStrike,
          damageTech,
          sunStrike,
          healTech,
          damageTech,
          moonStrike,
          sunStrike,
          healTech,
          damageTech,
        ],
      },
      {
        name: 'rain',
        techniques: [
          barrierTech,
          barrierTech,
          healTech,
          healTech,
          damageTech,
          moonStrike,
          sunStrike,
          moonStrike,
          sunStrike,
          healTech,
          meteorShower,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'standard',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'rain',
      condition: `${flag(setupBuff.name)} == 0 && ${flag(eternalSunlight.name)} >= 25`,
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1.3,
    buffs: [
      { ...sunlight, stacks: 3 },
      { ...moonlight, stacks: 3 },
      { ...callOfTheHeavens, stacks: 1 },
    ],
  },
  phases: [huirenPhaseTwo],
  spawnRoar: 'GrowlScreech',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: lunarFeather, amount: 1, chance: 1 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
