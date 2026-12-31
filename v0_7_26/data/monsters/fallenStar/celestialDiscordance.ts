import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

// Import icons for visualization
import harmonicDiscordIcon from '../../../assets/monster/techniques/buff9.png';
import celestialResonanceIcon from '../../../assets/monster/techniques/buff2.png';
import dissonantWaveIcon from '../../../assets/monster/techniques/attackBig3.png';
import astralShardIcon from '../../../assets/monster/techniques/attack1.png';
import counterharmonyIcon from '../../../assets/monster/techniques/buff5.png';
import cosmicCacophonyIcon from '../../../assets/monster/techniques/attackBig4.png';
import harmonicShiftIcon from '../../../assets/monster/techniques/buff3.png';
import celestialBarrierIcon from '../../../assets/monster/techniques/block2.png';
import astralEchoIcon from '../../../assets/monster/techniques/attack7.png';

// Import image for the enemy
import image from '../../../assets/monster/celestialDiscordance.png';
import defensiveImage from '../../../assets/monster/celestialDiscordance-defensive.png';
import offensiveImage from '../../../assets/monster/celestialDiscordance-offensive.png';
import hitImage from '../../../assets/monster/celestialDiscordance-hit.png';

// Define the Harmonic Discord debuff
const harmonicDiscord: Buff = {
  name: 'Harmonic Discord',
  icon: harmonicDiscordIcon,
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
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

const cosmicDiscord: Buff = {
  name: 'Cosmic Discord',
  icon: cosmicCacophonyIcon,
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
  },
  stacks: 1,
};

// Define the Celestial Resonance buff
const celestialResonance: Buff = {
  name: 'Celestial Resonance',
  icon: celestialResonanceIcon,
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

// Define the Counter-harmony buff
const counterharmony: Buff = {
  name: 'Counter-harmony',
  icon: counterharmonyIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

// Define basic techniques
const astralShard: Technique = {
  name: 'Astral Shard',
  icon: astralShardIcon,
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

const dissonantWave: Technique = {
  name: 'Dissonant Wave',
  icon: dissonantWaveIcon,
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
      buff: harmonicDiscord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const celestialBarrier: Technique = {
  name: 'Celestial Barrier',
  icon: celestialBarrierIcon,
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
      buff: celestialResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const harmonicShift: Technique = {
  name: 'Harmonic Shift',
  icon: harmonicShiftIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: counterharmony,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const astralEcho: Technique = {
  name: 'Astral Echo',
  icon: astralEchoIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Define advanced techniques
const cosmicCacophony: Technique = {
  name: 'Cosmic Cacophony',
  icon: cosmicCacophonyIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: celestialResonance.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: celestialResonance,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: harmonicDiscord,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const discordantPulse: Technique = {
  name: 'Discordant Pulse',
  icon: dissonantWaveIcon,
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

const celestialDisharmony: Technique = {
  name: 'Celestial Disharmony',
  icon: cosmicCacophonyIcon,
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
      buff: harmonicDiscord,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: cosmicDiscord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Define the enemy
export const celestialDiscordance: EnemyEntity = {
  name: 'Celestial Discordance',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlHigh',
  stances: [
    {
      name: 'dissonancePhase',
      techniques: [
        dissonantWave,
        astralShard,
        harmonicShift,
        dissonantWave,
        astralShard,
        celestialBarrier,
        astralEcho,
      ],
    },
    {
      name: 'harmonyPhase',
      techniques: [
        celestialBarrier,
        astralShard,
        astralEcho,
        celestialBarrier,
        harmonicShift,
        astralShard,
        astralEcho,
      ],
    },
    {
      name: 'cacophonyPhase',
      techniques: [
        discordantPulse,
        discordantPulse,
        celestialDisharmony,
        astralShard,
        discordantPulse,
        astralEcho,
        cosmicCacophony,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'dissonancePhase',
    },
    {
      kind: 'single',
      stance: 'harmonyPhase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(celestialResonance.name)} >= 6 && ${flag(counterharmony.name)} >= 2`,
      stance: 'cacophonyPhase',
      repeatable: true,
    },
  ],
  drops: [],
};
