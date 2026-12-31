import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

// Import icons for visualization
import stellarEnergyIcon from '../../../assets/monster/techniques/buff2.png';
import stellarBurstIcon from '../../../assets/monster/techniques/attackBig3.png';
import stellarStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import stellarPulseIcon from '../../../assets/monster/techniques/attack5.png';

// Import image for the enemy
import image from '../../../assets/monster/stellarFragment.png';
import defensiveImage from '../../../assets/monster/stellarFragment-defensive.png';
import offensiveImage from '../../../assets/monster/stellarFragment-offensive.png';
import hitImage from '../../../assets/monster/stellarFragment-hit.png';

// Define the Stellar Energy buff
const stellarEnergy: Buff = {
  name: 'Stellar Energy',
  icon: stellarEnergyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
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

// Define basic attack technique
const stellarStrike: Technique = {
  name: 'Stellar Strike',
  icon: stellarStrikeIcon,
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

// Define secondary attack technique
const stellarPulse: Technique = {
  name: 'Stellar Pulse',
  icon: stellarPulseIcon,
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
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

// Define the powerful burst attack
const stellarBurst: Technique = {
  name: 'Stellar Burst',
  icon: stellarBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: stellarEnergy.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: stellarEnergy,
      amount: {
        value: 1,
        stat: undefined,
        scaling: stellarEnergy.name,
      },
    },
  ],
};

// Define energy gathering technique
const gatherEnergy: Technique = {
  name: 'Gather Energy',
  icon: stellarEnergyIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: stellarEnergy,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// Define the enemy
export const projectedStellarFragment: EnemyEntity = {
  name: 'Stellar Fragment Projection',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.5,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlDrone',
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        name: 'Projection Beast',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
          },
        },
        statsTooltip: `A temporary summoned creature.`,
        tooltip: `Upon releasing all it's energy, will rapidly dissipate.`,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'damageSelf',
            condition: {
              kind: 'buff',
              buff: 'self',
              mode: 'equal',
              count: 4,
            },
            amount: {
              value: 2,
              stat: undefined,
              scaling: 'maxhp',
            },
            damageType: 'true',
          },
        ],
        stacks: 1,
      },
    ],
  },
  stances: [
    {
      name: 'gathering',
      techniques: [
        gatherEnergy,
        gatherEnergy,
        gatherEnergy,
        gatherEnergy,
        gatherEnergy,
        gatherEnergy,
        gatherEnergy,
      ],
    },
    {
      name: 'burst',
      techniques: [
        stellarPulse,
        stellarStrike,
        stellarStrike,
        stellarStrike,
        gatherEnergy,
        gatherEnergy,
        stellarPulse,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'gathering',
    },
    {
      kind: 'single',
      stance: 'burst',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const stellarFragment: EnemyEntity = {
  name: 'Stellar Fragment',
  image,
  imageScale: 0.5,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'gathering',
      techniques: [
        stellarStrike,
        stellarStrike,
        stellarPulse,
        gatherEnergy,
        stellarStrike,
        stellarPulse,
        gatherEnergy,
      ],
    },
    {
      name: 'burst',
      techniques: [
        stellarStrike,
        stellarStrike,
        stellarPulse,
        stellarPulse,
        stellarStrike,
        stellarStrike,
        stellarBurst,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'gathering',
    },
    {
      kind: 'single',
      stance: 'gathering',
    },
    {
      kind: 'single',
      stance: 'burst',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
