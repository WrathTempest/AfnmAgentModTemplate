import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

// Import icons for visualization
import absorbedStarlightIcon from '../../../assets/monster/techniques/buff2.png';
import stellarHungerIcon from '../../../assets/monster/techniques/buff9.png';
import devourStarIcon from '../../../assets/monster/techniques/attack3.png';
import stellarAbsorptionIcon from '../../../assets/monster/techniques/buff1.png';
import cosmicStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import stellarEruptionIcon from '../../../assets/monster/techniques/attackBig3.png';
import voidMawIcon from '../../../assets/monster/techniques/attackBig4.png';
import stellarShieldIcon from '../../../assets/monster/techniques/block2.png';
import regenerateIcon from '../../../assets/monster/techniques/buff6.png';

// Import image for the enemy
import image from '../../../assets/monster/starEater.png';
import defensiveImage from '../../../assets/monster/starEater-defensive.png';
import offensiveImage from '../../../assets/monster/starEater-offensive.png';
import hitImage from '../../../assets/monster/starEater-hit.png';

// Define the Absorbed Starlight buff
const absorbedStarlight: Buff = {
  name: 'Absorbed Starlight',
  icon: absorbedStarlightIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.9,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

// Define the Stellar Hunger buff - tracks consumed stacks
const stellarHunger: Buff = {
  name: 'Stellar Hunger',
  icon: stellarHungerIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.9,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

// Stellar Absorption - Generate starlight stacks
const stellarAbsorption: Technique = {
  name: 'Stellar Absorption',
  icon: stellarAbsorptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: absorbedStarlight,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Basic attack
const cosmicStrike: Technique = {
  name: 'Cosmic Strike',
  icon: cosmicStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
  ],
};

// Minor Starlight absorption + attack
const devourStar: Technique = {
  name: 'Devour Star',
  icon: devourStarIcon,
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
      kind: 'buffSelf',
      buff: absorbedStarlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Consume starlight for damage
const stellarEruption: Technique = {
  name: 'Stellar Eruption',
  icon: stellarEruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: absorbedStarlight.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: absorbedStarlight,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: stellarHunger,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Consume starlight for healing
const cosmicRegeneration: Technique = {
  name: 'Cosmic Regeneration',
  icon: regenerateIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: absorbedStarlight.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: absorbedStarlight,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: stellarHunger,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Consume starlight for barrier
const stellarShield: Technique = {
  name: 'Stellar Shield',
  icon: stellarShieldIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: absorbedStarlight.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: absorbedStarlight,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: stellarHunger,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Ultimate attack based on Stellar Hunger - uses all energy
const voidMaw: Technique = {
  name: 'Void Maw',
  icon: voidMawIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: stellarHunger.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: stellarHunger,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Consumed Soul',
        icon: voidMawIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
          vulnerability: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Cosmic Implosion - powerful attack with both disruption and normal damage
const cosmicImplosion: Technique = {
  name: 'Cosmic Implosion',
  icon: voidMawIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

// Define the enemy
export const starEater: EnemyEntity = {
  name: 'Star Eater',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'absorb',
      techniques: [
        stellarAbsorption,
        devourStar,
        cosmicStrike,
        stellarAbsorption,
        devourStar,
        cosmicStrike,
        cosmicImplosion,
      ],
    },
    {
      name: 'consume',
      techniques: [
        stellarEruption,
        cosmicRegeneration,
        stellarShield,
        cosmicStrike,
        devourStar,
        stellarAbsorption,
        cosmicStrike,
      ],
    },
    {
      name: 'unleash',
      techniques: [
        cosmicStrike,
        stellarEruption,
        cosmicStrike,
        cosmicStrike,
        cosmicImplosion,
        cosmicStrike,
        voidMaw,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'absorb',
    },
    {
      kind: 'single',
      stance: 'absorb',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(stellarHunger.name)} > 5`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
};
