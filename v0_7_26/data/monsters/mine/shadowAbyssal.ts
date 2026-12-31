import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import shadowSpitIcon from '../../../assets/monster/techniques/attack1.png';
import oozeIcon from '../../../assets/monster/techniques/attack2.png';
import darkPulseIcon from '../../../assets/monster/techniques/attack3.png';
import engulfIcon from '../../../assets/monster/techniques/attack4.png';
import shadowEssenceIcon from '../../../assets/monster/techniques/buff9.png';
import shadowEruptionIcon from '../../../assets/monster/techniques/attackBig3.png';
import shadowAbsorptionIcon from '../../../assets/monster/techniques/buff7.png';
import shadowNovaIcon from '../../../assets/monster/techniques/attackBig4.png';
import { spiritCoreMap } from '../../items/material/spiritCore';

import image from '../../../assets/monster/shadowAbyssal.png';
import defensiveImage from '../../../assets/monster/shadowAbyssal-defensive.png';
import offensiveImage from '../../../assets/monster/shadowAbyssal-offensive.png';
import hitImage from '../../../assets/monster/shadowAbyssal-hit.png';
import { shadowCrystalV } from '../../items/technique/crystal';

// Enhanced version of Shadow Corruption with more damage per stack
const abyssalCorruption: Buff = {
  name: 'Abyssal Corruption',
  icon: shadowSpitIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
    },
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

// New self-buff that empowers the Shadow Abyssal's abilities
const shadowEssence: Buff = {
  name: 'Shadow Essence',
  icon: shadowEssenceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.6,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const abyssalSpit: Technique = {
  name: 'Abyssal Spit',
  icon: shadowSpitIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: abyssalCorruption,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const abyssalOoze: Technique = {
  name: 'Abyssal Ooze',
  icon: oozeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: abyssalCorruption,
      amount: { value: 3, stat: undefined },
    },
  ],
};

const voidPulse: Technique = {
  name: 'Void Pulse',
  icon: darkPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
  ],
};

const abyssalEngulf: Technique = {
  name: 'Abyssal Engulf',
  icon: engulfIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: abyssalCorruption,
      amount: { value: 2, stat: undefined },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
  ],
};

// New technique that consumes corruption stacks for massive damage
const shadowEruption: Technique = {
  name: 'Shadow Eruption',
  icon: shadowEruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: abyssalCorruption,
      amount: { value: 5, stat: undefined },
    },
  ],
};

// New technique that converts target's corruption into self shadow essence
const shadowAbsorption: Technique = {
  name: 'Shadow Absorption',
  icon: shadowAbsorptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: shadowEssence,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: abyssalCorruption,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// Ultimate technique that uses both corruption and essence
const shadowNova: Technique = {
  name: 'Shadow Nova',
  icon: shadowNovaIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: shadowEssence.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: shadowEssence,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// New techniques to expand the arsenal
const voidSurge: Technique = {
  name: 'Void Surge',
  icon: darkPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: abyssalCorruption,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: shadowEssence,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const shadowMaelstrom: Technique = {
  name: 'Shadow Maelstrom',
  icon: shadowEruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: abyssalCorruption,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const abyssalConsumption: Technique = {
  name: 'Abyssal Consumption',
  icon: engulfIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: shadowEssence.name,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'target.' + abyssalCorruption.name,
      },
    },
  ],
};

export const shadowAbyssal: EnemyEntity = {
  name: 'Shadow Abyssal',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.0, // Larger than the original to convey greater power
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard+',
  battleLength: 'verylong+',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'corrupt',
      techniques: [
        abyssalSpit,
        abyssalOoze,
        shadowMaelstrom,
        abyssalSpit,
        voidPulse,
        abyssalEngulf,
        voidPulse,
      ],
    },
    {
      name: 'amplify',
      techniques: [
        voidPulse,
        abyssalEngulf,
        shadowAbsorption,
        voidSurge,
        abyssalOoze,
        voidPulse,
        abyssalEngulf,
      ],
    },
    {
      name: 'consume',
      techniques: [
        shadowAbsorption,
        shadowEruption,
        abyssalConsumption,
        voidPulse,
        shadowNova,
        abyssalEngulf,
        shadowEruption,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'corrupt',
    },
    {
      kind: 'single',
      stance: 'amplify',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'consume',
    },
  ],
  drops: [
    {
      item: shadowCrystalV,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.pillarCreation,
      chance: 0.7,
      amount: 1,
    },
  ],
};
