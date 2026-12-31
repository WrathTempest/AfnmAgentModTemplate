import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

// Import icons for visualization
import gravityWellIcon from '../../../assets/monster/techniques/buff5.png';
import crushingWeightIcon from '../../../assets/monster/techniques/buff8.png';
import eventHorizonIcon from '../../../assets/monster/techniques/attackBig4.png';
import gravitySpikeIcon from '../../../assets/monster/techniques/attack2.png';
import spatialDistortionIcon from '../../../assets/monster/techniques/attack7.png';
import gravityPulseIcon from '../../../assets/monster/techniques/attackBig.png';
import singularityIcon from '../../../assets/monster/techniques/buff10.png';
import gravitySurgeIcon from '../../../assets/monster/techniques/attack1.png';

// Import image for the enemy
import image from '../../../assets/monster/gravitationalAnomaly.png';
import defensiveImage from '../../../assets/monster/gravitationalAnomaly-defensive.png';
import offensiveImage from '../../../assets/monster/gravitationalAnomaly-offensive.png';
import hitImage from '../../../assets/monster/gravitationalAnomaly-hit.png';

// Define the Crushing Weight debuff
const crushingWeight: Buff = {
  name: 'Crushing Weight',
  icon: crushingWeightIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const overwhelmingWeight: Buff = {
  name: 'Overwhelming Weight',
  icon: crushingWeightIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

// Define singularity buff (increases power based on Crushing Weight consumed)
const singularity: Buff = {
  name: 'Singularity',
  icon: singularityIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

// Gravity Well technique - applies Crushing Weight
const gravityWell: Technique = {
  name: 'Gravity Well',
  icon: gravityWellIcon,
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
      buff: crushingWeight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Event Horizon technique - damage based on Crushing Weight stacks
const eventHorizon: Technique = {
  name: 'Event Horizon',
  icon: eventHorizonIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: singularity.name,
      },
    },
  ],
};

// Gravity Spike - basic attack
const gravitySpike: Technique = {
  name: 'Gravity Spike',
  icon: gravitySpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

// Spatial Distortion - disruption damage to pierce barriers
const spatialDistortion: Technique = {
  name: 'Spatial Distortion',
  icon: spatialDistortionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
      damageType: 'disruption',
    },
    {
      kind: 'buffTarget',
      buff: crushingWeight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Gravity Pulse - AoE attack
const gravityPulse: Technique = {
  name: 'Gravity Pulse',
  icon: gravityPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: crushingWeight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Consume Gravity - consumes Crushing Weight to heal
const consumeGravity: Technique = {
  name: 'Consume Gravity',
  icon: singularityIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'consumeTarget',
      buff: crushingWeight,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: singularity,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Gravity Surge - powerful attack with Singularity bonus
const gravitySurge: Technique = {
  name: 'Gravity Surge',
  icon: gravitySurgeIcon,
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
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: singularity.name,
      },
    },
  ],
};

// Collapsing Star - powerful finisher that consumes Singularity
const collapsingStar: Technique = {
  name: 'Collapsing Star',
  icon: eventHorizonIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: singularity.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: singularity,
      amount: {
        value: 1,
        stat: undefined,
        scaling: singularity.name,
      },
    },
    {
      kind: 'buffTarget',
      buff: overwhelmingWeight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Define the enemy
export const gravitationalAnomaly: EnemyEntity = {
  name: 'Gravitational Anomaly',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.8,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'crushing',
      techniques: [
        gravityWell,
        gravitySpike,
        spatialDistortion,
        gravityWell,
        gravitySpike,
        gravityPulse,
        eventHorizon,
      ],
    },
    {
      name: 'consuming',
      techniques: [
        consumeGravity,
        gravitySpike,
        spatialDistortion,
        gravitySurge,
        gravitySurge,
        gravityPulse,
        gravitySurge,
      ],
    },
    {
      name: 'collapse',
      techniques: [
        gravityWell,
        gravityPulse,
        gravityPulse,
        spatialDistortion,
        collapsingStar,
        gravitySpike,
        collapsingStar,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'crushing',
    },
    {
      kind: 'single',
      stance: 'crushing',
    },
    {
      kind: 'single',
      stance: 'consuming',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(singularity.name)} >= 4`,
      stance: 'collapse',
      repeatable: true,
    },
  ],
  drops: [],
};
