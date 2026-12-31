import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import image from '../../../assets/monster/tianshanJunwang.png';
import defensiveImage from '../../../assets/monster/tianshanJunwang-defensive.png';
import offensiveImage from '../../../assets/monster/tianshanJunwang-offensive.png';
import hitImage from '../../../assets/monster/tianshanJunwang-hit.png';

import orbitingPeakIcon from '../../../assets/monster/techniques/rock.png';
import mountainPeakIcon from '../../../assets/monster/techniques/buff1.png';
import gravityWellIcon from '../../../assets/monster/techniques/buff3.png';
import stoneBarrierIcon from '../../../assets/monster/techniques/block2.png';
import crushingPressureIcon from '../../../assets/monster/techniques/buff5.png';
import earthSpikeIcon from '../../../assets/monster/techniques/attack1.png';
import seismicWaveIcon from '../../../assets/monster/techniques/attack2.png';
import gravityPulseIcon from '../../../assets/monster/techniques/attack3.png';
import mountainCrashIcon from '../../../assets/monster/techniques/attackBig3.png';
import celestialForceIcon from '../../../assets/monster/techniques/attackBig4.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { mountainCoreStone } from '../../items/material/mountainCoreStone';

// Primary buff - visually represented as orbiting mountain peaks
const orbitingPeaks: Buff = {
  name: 'Orbiting Peaks',
  icon: orbitingPeakIcon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
  combatImage: {
    image: orbitingPeakIcon,
    position: 'arc',
    baseScale: 0.3,
    stacksScale: 0.02,
    maxScale: 0.5,
  },
};

// Secondary buff for attack power enhancement
const gravityMastery: Buff = {
  name: 'Gravity Mastery',
  icon: gravityWellIcon,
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

// Debuff to apply to the player
const crushingPressure: Buff = {
  name: 'Crushing Pressure',
  icon: crushingPressureIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  beforeTechniqueEffects: [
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

// SHARED TECHNIQUES - Reused across multiple stances

// Gravity Mastery buff - used in Stances 1 and 3
const gravityIntensification: Technique = {
  name: 'Gravity Intensification',
  icon: gravityWellIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: gravityMastery,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Crushing Pressure debuff - used in Stances 2 and 3
const crushingWeight: Technique = {
  name: 'Crushing Weight',
  icon: crushingPressureIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: crushingPressure,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 1.5x Barrier - used in Stances 1 and 3
const stoneBarrier: Technique = {
  name: 'Stone Barrier',
  icon: stoneBarrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

// 1.0 Barrier + Orbiting Peaks - used in Stances 1 and 2
const rockShield: Technique = {
  name: 'Rock Shield',
  icon: stoneBarrierIcon,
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
      buff: orbitingPeaks,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// STANCE 1: Mountain Ascension - Focus on defense and building up Orbiting Peaks
const summonPeak: Technique = {
  name: 'Summon Peak',
  icon: orbitingPeakIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: orbitingPeaks,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const mountaintopMeditation: Technique = {
  name: 'Mountaintop Meditation',
  icon: gravityWellIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: gravityMastery,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const stonePulse: Technique = {
  name: 'Stone Pulse',
  icon: seismicWaveIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const celestialFortification: Technique = {
  name: 'Celestial Fortification',
  icon: stoneBarrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

// STANCE 2: Stone Dominion - Small attacks and continued buildup
const earthSpike: Technique = {
  name: 'Earth Spike',
  icon: earthSpikeIcon,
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

const floatingBoulder: Technique = {
  name: 'Floating Boulder',
  icon: mountainPeakIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: orbitingPeaks,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
  ],
};

const seismicTremor: Technique = {
  name: 'Seismic Tremor',
  icon: seismicWaveIcon,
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
      buff: crushingPressure,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const rockAvalanche: Technique = {
  name: 'Rock Avalanche',
  icon: earthSpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const stoneLance: Technique = {
  name: 'Stone Lance',
  icon: earthSpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

// STANCE 3: Gravity Manipulation - Focus on buffs and debuffs
const gravityWave: Technique = {
  name: 'Gravity Wave',
  icon: gravityPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: gravityMastery.name,
      },
    },
  ],
};

const peakAcceleration: Technique = {
  name: 'Peak Acceleration',
  icon: orbitingPeakIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: orbitingPeaks,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const pressureVortex: Technique = {
  name: 'Pressure Vortex',
  icon: crushingPressureIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: crushingPressure,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// STANCE 4: Mountain Descent - Massive damage phase
const stoneBarrage: Technique = {
  name: 'Stone Barrage',
  icon: earthSpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
      hits: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const gravityImplosion: Technique = {
  name: 'Gravity Implosion',
  icon: celestialForceIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: crushingPressure.name,
      },
    },
    {
      kind: 'consumeTarget',
      buff: crushingPressure,
      amount: {
        value: 1,
        stat: undefined,
        scaling: crushingPressure.name,
      },
    },
  ],
};

const meteoriteImpact: Technique = {
  name: 'Meteorite Impact',
  icon: mountainCrashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3.0,
        stat: 'power',
      },
    },
  ],
};

const convergingPeaks: Technique = {
  name: 'Converging Peaks',
  icon: mountainCrashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: orbitingPeaks.name,
      },
    },
  ],
};

const gravitationalCollapse: Technique = {
  name: 'Gravitational Collapse',
  icon: celestialForceIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: gravityMastery.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: gravityMastery,
      amount: {
        value: 1,
        stat: undefined,
        scaling: gravityMastery.name,
      },
    },
  ],
};

const mountainFall: Technique = {
  name: 'Mountain Fall',
  icon: mountainCrashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4.0,
        stat: 'power',
      },
    },
  ],
};

const celestialCataclysm: Technique = {
  name: 'Celestial Cataclysm',
  icon: celestialForceIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: orbitingPeaks.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: orbitingPeaks,
      amount: {
        value: 1,
        stat: undefined,
        scaling: orbitingPeaks.name,
      },
    },
  ],
};

export const tianshanJunwang: EnemyEntity = {
  name: 'Tianshan Junwang',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'Mountain Ascension',
      techniques: [
        summonPeak,
        stoneBarrier,
        mountaintopMeditation,
        rockShield,
        stonePulse,
        gravityIntensification,
        celestialFortification,
      ],
    },
    {
      name: 'Stone Dominion',
      techniques: [
        earthSpike,
        floatingBoulder,
        seismicTremor,
        rockAvalanche,
        crushingWeight,
        rockShield,
        stoneLance,
      ],
    },
    {
      name: 'Gravity Manipulation',
      techniques: [
        gravityIntensification,
        crushingWeight,
        gravityWave,
        gravityIntensification,
        peakAcceleration,
        pressureVortex,
        stoneBarrier,
      ],
    },
    {
      name: 'Mountain Descent',
      techniques: [
        stoneBarrage,
        gravityImplosion,
        meteoriteImpact,
        convergingPeaks,
        gravitationalCollapse,
        mountainFall,
        celestialCataclysm,
      ],
    },
  ],
  puppetStances: {
    lifeFlourishing: [
      {
        name: 'Mountain Ascension',
        techniques: [
          summonPeak,
          stoneBarrier,
          mountaintopMeditation,
          rockShield,
          stonePulse,
          gravityIntensification,
          stoneBarrier,
          celestialFortification,
        ],
      },
      {
        name: 'Stone Dominion',
        techniques: [
          earthSpike,
          floatingBoulder,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          rockShield,
          seismicTremor,
          stoneLance,
        ],
      },
      {
        name: 'Gravity Manipulation',
        techniques: [
          gravityIntensification,
          crushingWeight,
          gravityWave,
          gravityIntensification,
          peakAcceleration,
          pressureVortex,
          gravityWave,
          stoneBarrier,
        ],
      },
      {
        name: 'Mountain Descent',
        techniques: [
          stoneBarrage,
          gravityImplosion,
          meteoriteImpact,
          convergingPeaks,
          gravitationalCollapse,
          mountainFall,
          meteoriteImpact,
          celestialCataclysm,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Mountain Ascension',
        techniques: [
          summonPeak,
          stoneBarrier,
          mountaintopMeditation,
          rockShield,
          stonePulse,
          gravityIntensification,
          stoneBarrier,
          stonePulse,
          celestialFortification,
        ],
      },
      {
        name: 'Stone Dominion',
        techniques: [
          earthSpike,
          floatingBoulder,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          rockShield,
          seismicTremor,
          rockAvalanche,
          stoneLance,
        ],
      },
      {
        name: 'Gravity Manipulation',
        techniques: [
          gravityIntensification,
          crushingWeight,
          gravityWave,
          gravityIntensification,
          peakAcceleration,
          pressureVortex,
          gravityWave,
          peakAcceleration,
          stoneBarrier,
        ],
      },
      {
        name: 'Mountain Descent',
        techniques: [
          stoneBarrage,
          gravityImplosion,
          meteoriteImpact,
          convergingPeaks,
          gravitationalCollapse,
          mountainFall,
          meteoriteImpact,
          convergingPeaks,
          celestialCataclysm,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Mountain Ascension',
        techniques: [
          summonPeak,
          stoneBarrier,
          mountaintopMeditation,
          rockShield,
          stonePulse,
          gravityIntensification,
          stoneBarrier,
          stonePulse,
          gravityIntensification,
          celestialFortification,
        ],
      },
      {
        name: 'Stone Dominion',
        techniques: [
          earthSpike,
          floatingBoulder,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          rockShield,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          stoneLance,
        ],
      },
      {
        name: 'Gravity Manipulation',
        techniques: [
          gravityIntensification,
          crushingWeight,
          gravityWave,
          gravityIntensification,
          peakAcceleration,
          pressureVortex,
          gravityWave,
          peakAcceleration,
          pressureVortex,
          stoneBarrier,
        ],
      },
      {
        name: 'Mountain Descent',
        techniques: [
          stoneBarrage,
          gravityImplosion,
          meteoriteImpact,
          convergingPeaks,
          gravitationalCollapse,
          mountainFall,
          meteoriteImpact,
          convergingPeaks,
          mountainFall,
          celestialCataclysm,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Mountain Ascension',
        techniques: [
          summonPeak,
          stoneBarrier,
          mountaintopMeditation,
          rockShield,
          stonePulse,
          gravityIntensification,
          stoneBarrier,
          stonePulse,
          gravityIntensification,
          summonPeak,
          celestialFortification,
        ],
      },
      {
        name: 'Stone Dominion',
        techniques: [
          earthSpike,
          floatingBoulder,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          rockShield,
          seismicTremor,
          rockAvalanche,
          crushingWeight,
          earthSpike,
          stoneLance,
        ],
      },
      {
        name: 'Gravity Manipulation',
        techniques: [
          gravityIntensification,
          crushingWeight,
          gravityWave,
          gravityIntensification,
          peakAcceleration,
          pressureVortex,
          gravityWave,
          peakAcceleration,
          pressureVortex,
          crushingWeight,
          stoneBarrier,
        ],
      },
      {
        name: 'Mountain Descent',
        techniques: [
          stoneBarrage,
          gravityImplosion,
          meteoriteImpact,
          convergingPeaks,
          gravitationalCollapse,
          mountainFall,
          meteoriteImpact,
          convergingPeaks,
          mountainFall,
          gravitationalCollapse,
          celestialCataclysm,
        ],
      },
    ],
  },
  stanceRotation: [
    { kind: 'single', stance: 'Mountain Ascension' },
    { kind: 'single', stance: 'Stone Dominion' },
    { kind: 'single', stance: 'Gravity Manipulation' },
    { kind: 'single', stance: 'Mountain Descent' },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: mountainCoreStone,
      chance: 1,
      amount: 1,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 3,
    },
  ],
};

export const tianshanJunwangEmperor: EnemyEntity = {
  ...tianshanJunwang,
  name: tianshanJunwang.name + ' Emperor',
  imageScale: 2.5,
  statMultipliers: {
    power: 2,
    hp: 2,
  },
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: mountainCoreStone,
      chance: 1,
      amount: 2,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 5,
    },
  ],
};
