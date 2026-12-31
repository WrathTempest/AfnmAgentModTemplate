import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/empoweredGuimancer.png';
import defensiveImage from '../../../assets/monster/empoweredGuimancer-defensive.png';
import offensiveImage from '../../../assets/monster/empoweredGuimancer-offensive.png';
import hitImage from '../../../assets/monster/empoweredGuimancer-hit.png';
import soulmassImg from '../../../assets/monster/techniques/soulmass.png';
import harnessImg from '../../../assets/monster/techniques/buff6.png';
import blockImg from '../../../assets/monster/techniques/block2.png';
import attackImg from '../../../assets/monster/techniques/attackBig.png';
import debuffImg from '../../../assets/monster/techniques/buff5.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { congealedBloodDrop } from '../../items/material/congealedBloodDrop';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { mysticalEcho } from '../../items/material/mysticalEcho';
import { marbledClaw } from '../../items/material/claw';

const soulWeakness: Buff = {
  name: 'Soul Weakness',
  icon: debuffImg,
  canStack: true,
  stats: {
    weakness: {
      value: 30,
      stat: undefined,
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

const soulmass: Buff = {
  name: 'Soulmass',
  icon: soulmassImg,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'arc',
    image: soulmassImg,
    showSingleInstance: true,
    baseScale: 0.7,
    stacksScale: 0.02,
    maxScale: 1.2,
  },
};

const harnessSoulmass: Technique = {
  name: 'Harness Soulmass',
  icon: harnessImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: soulmass,
      amount: {
        value: 8,
        stat: undefined,
      },
    },
  ],
};

const soulShield: Technique = {
  name: 'Soul Shield',
  icon: blockImg,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const attack: Technique = {
  name: 'Soul Blast',
  icon: attackImg,
  type: 'none',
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

const soulSteal: Technique = {
  name: 'Soul Steal',
  icon: debuffImg,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: soulWeakness,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const empoweredGuimancer: EnemyEntity = {
  name: 'Empowered Guimancer',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [harnessSoulmass, attack, attack, attack, attack],
    },
    {
      name: 'block',
      techniques: [soulShield, soulShield, soulShield, attack, attack],
    },
    {
      name: 'steal',
      techniques: [soulSteal, harnessSoulmass, soulShield, attack, attack],
    },
  ],
  puppetStances: {
    coreFormation: [
      { name: 'attack', techniques: [harnessSoulmass, attack, attack, attack, attack, attack] },
      {
        name: 'block',
        techniques: [soulShield, soulShield, soulShield, attack, soulShield, attack],
      },
      {
        name: 'steal',
        techniques: [soulSteal, harnessSoulmass, soulShield, attack, soulShield, attack],
      },
    ],
    pillarCreation: [
      {
        name: 'attack',
        techniques: [harnessSoulmass, attack, attack, attack, attack, attack, attack],
      },
      {
        name: 'block',
        techniques: [soulShield, soulShield, soulShield, attack, soulShield, attack, attack],
      },
      {
        name: 'steal',
        techniques: [soulSteal, harnessSoulmass, soulShield, attack, soulShield, attack, attack],
      },
    ],
    lifeFlourishing: [
      {
        name: 'attack',
        techniques: [harnessSoulmass, attack, attack, attack, attack, attack, attack, attack],
      },
      {
        name: 'block',
        techniques: [
          soulShield,
          soulShield,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
        ],
      },
      {
        name: 'steal',
        techniques: [
          soulSteal,
          harnessSoulmass,
          soulShield,
          attack,
          soulShield,
          attack,
          soulSteal,
          attack,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'attack',
        techniques: [
          harnessSoulmass,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
        ],
      },
      {
        name: 'block',
        techniques: [
          soulShield,
          soulShield,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
          attack,
        ],
      },
      {
        name: 'steal',
        techniques: [
          soulSteal,
          harnessSoulmass,
          soulShield,
          attack,
          soulShield,
          attack,
          soulSteal,
          soulShield,
          attack,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'attack',
        techniques: [
          harnessSoulmass,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
        ],
      },
      {
        name: 'block',
        techniques: [
          soulShield,
          soulShield,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
        ],
      },
      {
        name: 'steal',
        techniques: [
          soulSteal,
          harnessSoulmass,
          soulShield,
          attack,
          soulShield,
          attack,
          soulSteal,
          soulShield,
          attack,
          attack,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'attack',
        techniques: [
          harnessSoulmass,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
        ],
      },
      {
        name: 'block',
        techniques: [
          soulShield,
          soulShield,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
          soulShield,
          attack,
          attack,
        ],
      },
      {
        name: 'steal',
        techniques: [
          soulSteal,
          harnessSoulmass,
          soulShield,
          attack,
          soulShield,
          attack,
          soulSteal,
          soulShield,
          attack,
          soulSteal,
          attack,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'block',
    },
    {
      kind: 'single',
      stance: 'steal',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 6,
    },
    {
      item: spiritCoreMap.qiCondensation,
      chance: 1,
      amount: 1,
    },
    {
      item: congealedBloodDrop,
      chance: 1,
      amount: 1,
    },
  ],
};

// Enhanced techniques for Pillar Creation level
const soulrend: Technique = {
  name: 'Soulrend',
  icon: debuffImg,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: soulWeakness,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const voidSoulmass: Technique = {
  name: 'Void Soulmass',
  icon: harnessImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: soulmass,
      amount: {
        value: 12,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
      },
    },
  ],
};

// Enhanced Empowered Guimancer (Pillar Creation level)
export const enhancedEmpoweredGuimancer: EnemyEntity = {
  name: 'Empowered Guimancer',
  image: image,
  imageScale: 1.2,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'enhanced_attack',
      techniques: [voidSoulmass, attack, attack, soulrend, attack, attack],
    },
    {
      name: 'enhanced_block',
      techniques: [soulShield, soulShield, voidSoulmass, attack, soulrend, attack],
    },
    {
      name: 'enhanced_rend',
      techniques: [soulrend, voidSoulmass, soulShield, attack, soulrend, attack],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'enhanced_attack',
    },
    {
      kind: 'single',
      stance: 'enhanced_block',
    },
    {
      kind: 'single',
      stance: 'enhanced_rend',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 6,
    },
    {
      item: marbledClaw,
      chance: 1,
      amount: 2,
    },
  ],
};
