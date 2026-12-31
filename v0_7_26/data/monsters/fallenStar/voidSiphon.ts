import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

// Import icons for visualization
import voidBarrierIcon from '../../../assets/monster/techniques/block2.png';
import voidDrainIcon from '../../../assets/monster/techniques/attack7.png';
import siphonEnergyIcon from '../../../assets/monster/techniques/buff5.png';
import voidStrikeIcon from '../../../assets/monster/techniques/attack3.png';
import voidPulseIcon from '../../../assets/monster/techniques/attackBig.png';
import barrierReinforceIcon from '../../../assets/monster/techniques/buff1.png';

// Import image for the enemy
import image from '../../../assets/monster/voidSiphon.png';
import defensiveImage from '../../../assets/monster/voidSiphon-defensive.png';
import offensiveImage from '../../../assets/monster/voidSiphon-offensive.png';
import hitImage from '../../../assets/monster/voidSiphon-hit.png';

// Define the Void Barrier buff
const voidBarrier: Buff = {
  name: 'Void Barrier',
  icon: voidBarrierIcon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

// Define the energy drain debuff
const energyDrain: Buff = {
  name: 'Energy Drain',
  icon: siphonEnergyIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: 'stacks',
      },
      damageType: 'disruption',
    },
  ],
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

// Basic attack
const voidStrike: Technique = {
  name: 'Void Strike',
  icon: voidStrikeIcon,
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

// Barrier creation technique
const createVoidBarrier: Technique = {
  name: 'Create Void Barrier',
  icon: voidBarrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: voidBarrier,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Barrier reinforcement technique
const reinforceBarrier: Technique = {
  name: 'Reinforce Barrier',
  icon: barrierReinforceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: voidBarrier,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// Void Drain - damage based on barrier stacks
const voidDrain: Technique = {
  name: 'Void Drain',
  icon: voidDrainIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: voidBarrier.name,
      },
    },
  ],
};

// Siphon Energy - applies energy drain debuff that reduces power
const siphonEnergy: Technique = {
  name: 'Siphon Energy',
  icon: siphonEnergyIcon,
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
      kind: 'buffTarget',
      buff: energyDrain,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

// Void Pulse - disruption damage to pierce barriers
const voidPulse: Technique = {
  name: 'Void Pulse',
  icon: voidPulseIcon,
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
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

// Void Consumption - consume barrier stacks for powerful effect
const voidConsumption: Technique = {
  name: 'Void Consumption',
  icon: voidDrainIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: voidBarrier.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: voidBarrier,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

// Define the enemy
export const voidSiphon: EnemyEntity = {
  name: 'Void Siphon',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.4,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'barrier',
      techniques: [
        createVoidBarrier,
        voidStrike,
        reinforceBarrier,
        voidDrain,
        voidStrike,
        createVoidBarrier,
        reinforceBarrier,
      ],
    },
    {
      name: 'siphon',
      techniques: [
        siphonEnergy,
        voidStrike,
        voidPulse,
        siphonEnergy,
        voidDrain,
        siphonEnergy,
        voidPulse,
      ],
    },
    {
      name: 'consume',
      techniques: [
        voidConsumption,
        siphonEnergy,
        voidPulse,
        voidConsumption,
        siphonEnergy,
        voidDrain,
        voidStrike,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'barrier',
    },
    {
      kind: 'single',
      stance: 'siphon',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
