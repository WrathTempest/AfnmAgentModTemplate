import { lifeFragment } from '../../items/treasure/lifeFragment';
import { breachfireVfx } from '../../vfx/signatures/gapProfiles';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividBone } from '../../items/material/bone';
import { vividScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import image from '../../../assets/monster/BreachmawWyrm.png';
import phase2Image from '../../../assets/monster/breachmawWyrmFury.png';
import phase2ImageOffensive from '../../../assets/monster/breachmawWyrmFury-offensive.png';
import phase2ImageHit from '../../../assets/monster/breachmawWyrmFury-hit.png';
import offensiveImage from '../../../assets/monster/BreachmawWyrm-offensive.png';
import hitImage from '../../../assets/monster/BreachmawWyrm-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import snapIcon from '../../../assets/monster/techniques/attack1.png';
import tailLashIcon from '../../../assets/monster/techniques/attack2.png';
import resonantRoarIcon from '../../../assets/monster/techniques/attack3.png';
import breachfireSpewIcon from '../../../assets/monster/techniques/attackBig.png';
import sovereignsMawIcon from '../../../assets/monster/techniques/attackBig2.png';
import chasmwindTearIcon from '../../../assets/monster/techniques/attackBig3.png';
import { jadeSpore } from '../../items/material/jadeSpore';
import { tr } from '../../../util/translation';

const breachResonance: Buff = {
  name: 'Breach Resonance',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const chasmRage: Buff = {
  name: 'Chasm Rage',
  icon: icon,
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

const snap: Technique = {
  name: 'Snap',
  icon: snapIcon,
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
      kind: 'buffSelf',
      buff: breachResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const tailLash: Technique = {
  name: 'Tail Lash',
  icon: tailLashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: breachResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const resonantRoar: Technique = {
  name: 'Resonant Roar',
  icon: resonantRoarIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.4,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: breachResonance,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const breachfireSpew: Technique = {
  vfx: [breachfireVfx],
  name: 'Breachfire Spew',
  icon: breachfireSpewIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3.8,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

const sovereignsMaw: Technique = {
  name: "Sovereign's Maw",
  icon: sovereignsMawIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 5,
        stat: 'power',
      },
    },
  ],
};

const chasmwindTear: Technique = {
  name: 'Chasmwind Tear',
  icon: chasmwindTearIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.2,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

// Visuals: Breachmaw Wyrm (frenzied phase), the wyrm half-collapsed but lashing, bone plates shattered open, raw bloom-light pouring out of every crack, six eyes burning white, jade wyrm, bone dragon, abyssal wyrm
const breachmawWyrmFrenzied: EnemyEntity = {
  name: 'Breachmaw Wyrm',
  image: phase2Image,
  offensiveImage: { image: phase2ImageOffensive },
  hitImage: { image: phase2ImageHit },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'breach',
      techniques: [
        chasmwindTear,
        sovereignsMaw,
        chasmwindTear,
        sovereignsMaw,
        breachfireSpew,
        chasmwindTear,
        sovereignsMaw,
        chasmwindTear,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'breach',
        techniques: [
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          sovereignsMaw,
          breachfireSpew,
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          chasmwindTear,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'breach',
        techniques: [
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          sovereignsMaw,
          breachfireSpew,
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'breach',
        techniques: [
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          sovereignsMaw,
          breachfireSpew,
          chasmwindTear,
          sovereignsMaw,
          chasmwindTear,
          sovereignsMaw,
          breachfireSpew,
          chasmwindTear,
        ],
      },
    ],
  }, // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'breach',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...chasmRage, stacks: 5 }],
  },
  statMultipliers: {
    hp: 1.2,
    power: 1.4,
  },
  spawnRoar: 'GrowlLoud',
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};

// Visuals: Breachmaw Wyrm, a vast jade-bone wyrm, segmented crawling body the length of a riverboat, plates of translucent bone fused over diseased flesh, long stalactite-fanged maw, six pale-burning eyes, jade wyrm, bone dragon, abyssal wyrm
export const breachmawWyrm: EnemyEntity = {
  name: 'Breachmaw Wyrm',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'stalk',
      techniques: [snap, snap, tailLash, snap, tailLash, snap, resonantRoar, snap],
    },
    {
      name: 'press',
      techniques: [
        tailLash,
        resonantRoar,
        snap,
        breachfireSpew,
        tailLash,
        resonantRoar,
        breachfireSpew,
        snap,
      ],
    },
    {
      name: 'sovereign',
      techniques: [
        resonantRoar,
        breachfireSpew,
        breachfireSpew,
        sovereignsMaw,
        resonantRoar,
        breachfireSpew,
        sovereignsMaw,
        resonantRoar,
      ],
    },
  ],
  puppetStances: {
    worldShaping: [
      {
        name: 'stalk',
        techniques: [snap, snap, tailLash, snap, tailLash, snap, resonantRoar, tailLash, snap],
      },
      {
        name: 'press',
        techniques: [
          tailLash,
          resonantRoar,
          snap,
          breachfireSpew,
          tailLash,
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          snap,
        ],
      },
      {
        name: 'sovereign',
        displayName: tr('Sovereign', {}, 'puppetStance'),
        techniques: [
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          sovereignsMaw,
          resonantRoar,
          breachfireSpew,
          sovereignsMaw,
          breachfireSpew,
          resonantRoar,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'stalk',
        techniques: [
          snap,
          snap,
          tailLash,
          snap,
          tailLash,
          snap,
          resonantRoar,
          tailLash,
          snap,
          snap,
        ],
      },
      {
        name: 'press',
        techniques: [
          tailLash,
          resonantRoar,
          snap,
          breachfireSpew,
          tailLash,
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          tailLash,
          snap,
        ],
      },
      {
        name: 'sovereign',
        displayName: tr('Sovereign', {}, 'puppetStance'),
        techniques: [
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          sovereignsMaw,
          resonantRoar,
          breachfireSpew,
          sovereignsMaw,
          breachfireSpew,
          sovereignsMaw,
          resonantRoar,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'stalk',
        techniques: [
          snap,
          snap,
          tailLash,
          snap,
          tailLash,
          snap,
          resonantRoar,
          tailLash,
          snap,
          resonantRoar,
          snap,
        ],
      },
      {
        name: 'press',
        techniques: [
          tailLash,
          resonantRoar,
          snap,
          breachfireSpew,
          tailLash,
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          tailLash,
          sovereignsMaw,
          snap,
        ],
      },
      {
        name: 'sovereign',
        displayName: tr('Sovereign', {}, 'puppetStance'),
        techniques: [
          resonantRoar,
          breachfireSpew,
          breachfireSpew,
          sovereignsMaw,
          resonantRoar,
          breachfireSpew,
          sovereignsMaw,
          breachfireSpew,
          sovereignsMaw,
          resonantRoar,
          resonantRoar,
        ],
      },
    ],
  }, // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stalk',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'sovereign',
      condition: `${flag(breachResonance.name)} >= 20`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'press',
      condition: `${flag(breachResonance.name)} >= 10`,
      repeatable: true,
    },
  ],
  statMultipliers: {
    hp: 1.5,
    power: 1.2,
  },
  phases: [breachmawWyrmFrenzied],
  spawnRoar: 'GrowlLoud',
  drops: [
    {
      item: spiritCoreMap.lifeFlourishing,
      amount: 1,
      chance: 1,
    },
    {
      item: vividBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: vividScale,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSpore,
      amount: 1,
      chance: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
