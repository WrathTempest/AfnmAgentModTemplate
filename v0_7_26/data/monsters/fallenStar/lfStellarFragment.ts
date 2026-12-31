import { lifeFragment } from '../../items/treasure/lifeFragment';
// LF variant of stellarFragment. Same Build-Consume core (gather Stellar
// Energy, then burst), extended stances to 8 techniques. New twist:
// Stellar Memory. Each Burst leaves a permanent self-buff that grants
// flat power for the rest of the fight. Burst over a long fight ramps
// the comet into ever-bigger spikes.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import stellarEnergyIcon from '../../../assets/monster/techniques/buff2.png';
import stellarBurstIcon from '../../../assets/monster/techniques/attackBig3.png';
import stellarStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import stellarPulseIcon from '../../../assets/monster/techniques/attack5.png';
import stellarMemoryIcon from '../../../assets/monster/techniques/buff7.png';

import image from '../../../assets/monster/stellarFragment.png';
import defensiveImage from '../../../assets/monster/stellarFragment-defensive.png';
import offensiveImage from '../../../assets/monster/stellarFragment-offensive.png';
import hitImage from '../../../assets/monster/stellarFragment-hit.png';

const stellarEnergy: Buff = {
  name: 'Stellar Energy',
  icon: stellarEnergyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1, stat: 'power' },
    },
  },
  stacks: 1,
};

// LF twist: persistent stacking flat power buff gained on every Burst.
const stellarMemory: Buff = {
  name: 'Stellar Memory',
  icon: stellarMemoryIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const stellarStrike: Technique = {
  name: 'Stellar Strike',
  icon: stellarStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};

const stellarPulse: Technique = {
  name: 'Stellar Pulse',
  icon: stellarPulseIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
    { kind: 'damage', amount: { value: 1.0, stat: 'power' }, damageType: 'disruption' },
  ],
};

const gatherEnergy: Technique = {
  name: 'Gather Energy',
  icon: stellarEnergyIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: stellarEnergy, amount: { value: 2, stat: undefined } }],
};

const stellarBurst: Technique = {
  name: 'Stellar Burst',
  icon: stellarBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: stellarEnergy.name },
    },
    {
      kind: 'consumeSelf',
      buff: stellarEnergy,
      amount: { value: 1, stat: undefined, scaling: stellarEnergy.name },
    },
    { kind: 'buffSelf', buff: stellarMemory, amount: { value: 1, stat: undefined } },
  ],
};

export const lfStellarFragment: EnemyEntity = {
  name: 'Stellar Fragment',
  image,
  imageScale: 0.6,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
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
        stellarStrike,
      ],
    },
    {
      name: 'burst',
      techniques: [
        stellarStrike,
        stellarStrike,
        stellarPulse,
        gatherEnergy,
        stellarPulse,
        stellarStrike,
        stellarStrike,
        stellarBurst,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'gathering' },
    { kind: 'single', stance: 'gathering' },
    { kind: 'single', stance: 'burst' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
