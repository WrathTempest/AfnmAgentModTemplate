import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Build-Consume (orbiting ember halo).
// Concept: A flame-spirit cohered just far enough to wear a robed humanoid
// shape. A halo of embers orbits it, fed by every flare and lash, and
// periodically slammed into the opponent as a pyre. The detonation cadence
// is fixed within the stance: two scaling sparks foreshadow the burst, so
// the player can read the rhythm and choose to outrace, barrier through,
// or weather the spike.
// Counterplay: burst the wraith before halo stacks climb high enough for
// Pyre Burst to matter; or barrier/heal through the telegraphed payoff
// near the end of each stance cycle.
// Visuals: Cinder Wraith, a robed humanoid silhouette wrapped in flame, charred dark cloth, glowing molten eyes, orbiting ember motes circling its shoulders, cinder wraith, flame wraith, ember spirit
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/cinderWraith.png';
import offensiveImage from '../../../assets/monster/cinderWraith-offensive.png';
import hitImage from '../../../assets/monster/cinderWraith-hit.png';

import lashIcon from '../../../assets/monster/techniques/attack1.png';
import sparkIcon from '../../../assets/monster/techniques/attack3.png';
import burstIcon from '../../../assets/monster/techniques/attackBig2.png';
import smolderIcon from '../../../assets/monster/techniques/buff1.png';

const emberHalo: Buff = {
  name: 'Ember Halo',
  icon: smolderIcon,
  canStack: true,
  maxStacks: 10,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const searingLash: Technique = {
  name: 'Searing Lash',
  icon: lashIcon,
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
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: emberHalo,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const haloSpark: Technique = {
  name: 'Halo Spark',
  icon: sparkIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'power',
        scaling: emberHalo.name,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.06,
        stat: 'power',
      },
    },
  ],
};

const tendRobes: Technique = {
  name: 'Tend the Robes',
  icon: smolderIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: emberHalo,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pyreBurst: Technique = {
  name: 'Pyre Burst',
  icon: burstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: emberHalo.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: emberHalo,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
};

export const cinderWraith: EnemyEntity = {
  name: 'Cinder Wraith',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'wreathed',
      techniques: [
        searingLash,
        searingLash,
        haloSpark,
        searingLash,
        tendRobes,
        haloSpark,
        searingLash,
        pyreBurst,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'wreathed' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
