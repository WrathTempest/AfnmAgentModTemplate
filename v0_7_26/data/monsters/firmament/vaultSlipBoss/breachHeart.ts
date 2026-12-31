import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawHeartForm.png';
import { getVitalityMultiplier } from '../../../../util/battleLengthToTTK';
import heartShardImage from '../../../../assets/monster/techniques/starShard.png';
import mawIcon1 from '../../../../assets/monster/techniques/buff11.png';
import mawIcon2 from '../../../../assets/monster/techniques/buff10.png';
import mawIcon3 from '../../../../assets/monster/techniques/attack1.png';
import mawIcon4 from '../../../../assets/monster/techniques/block1.png';
import mawIcon5 from '../../../../assets/monster/techniques/block2.png';
import mawIcon6 from '../../../../assets/monster/techniques/block3.png';
import mawIcon7 from '../../../../assets/monster/techniques/block4.png';
import mawIcon8 from '../../../../assets/monster/techniques/block5.png';
import starRivenMawHeartFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawHeartForm-offensive.png';
import starRivenMawHeartFormHitImageAsset from '../../../../assets/monster/Star-RivenMawHeartForm-hit.png';

// Copied build: bodyForging/jurenzai.ts. Source stance order and effects are preserved.
const swarmling: Buff = {
  name: 'Heart Splinter',
  icon: heartShardImage,
  canStack: true,
  stats: undefined,
  combatImage: {
    image: heartShardImage,
    position: 'scatter',
  },
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const summonSwarmling: Technique = {
  name: 'Release Heart Splinter',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: swarmling,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const swarmlord: Buff = {
  name: 'Great Heart Shard',
  icon: heartShardImage,
  canStack: true,
  stats: undefined,
  combatImage: {
    image: heartShardImage,
    position: 'arc',
  },
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const summonSwarmlord: Technique = {
  name: 'Release Great Heart Shard',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: swarmlord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const slam: Technique = {
  name: 'Heart Slam',
  icon: mawIcon3,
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

const rest: Technique = {
  name: 'Guard the Heart',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('bodyForging', 'Late')),
        stat: undefined,
      },
    },
  ],
};

const restMeridianOpening: Technique = {
  name: 'Guard the Heart',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('meridianOpening', 'Late')),
        stat: undefined,
      },
    },
  ],
};

const restQiCondensation: Technique = {
  name: 'Guard the Heart',
  icon: mawIcon6,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('qiCondensation', 'Late')),
        stat: undefined,
      },
    },
  ],
};

const restCoreFormation: Technique = {
  name: 'Guard the Heart',
  icon: mawIcon7,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('coreFormation', 'Late')),
        stat: undefined,
      },
    },
  ],
};

const restPillarCreation: Technique = {
  name: 'Guard the Heart',
  icon: mawIcon8,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: Math.floor(300 * getVitalityMultiplier('pillarCreation', 'Late')),
        stat: undefined,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, black rib plates pried open around an exposed fissured white star-heart, many small splinters and one larger heart shard orbiting close to the chest, icy blue cracks, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Heart Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const breachHeartBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Heart Form',
  image,
  hitImage: { image: starRivenMawHeartFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawHeartFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'Splinters', techniques: [summonSwarmling, summonSwarmling, summonSwarmling] },
    { name: 'Great Shard', techniques: [summonSwarmlord, rest, rest] },
    { name: 'Assault', techniques: [slam, slam, slam] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Splinters',
    },
    {
      kind: 'single',
      stance: 'Assault',
    },
    {
      kind: 'single',
      stance: 'Great Shard',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const breachHeartMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Heart Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Splinters',
      techniques: [summonSwarmling, summonSwarmling, summonSwarmling, summonSwarmling],
    },
    {
      name: 'Great Shard',
      techniques: [summonSwarmlord, summonSwarmlord, summonSwarmling, restMeridianOpening],
    },
    { name: 'Assault', techniques: [slam, slam, slam, slam] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Splinters',
    },
    {
      kind: 'single',
      stance: 'Assault',
    },
    {
      kind: 'single',
      stance: 'Great Shard',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const breachHeartQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Heart Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Splinters',
      techniques: [
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
      ],
    },
    {
      name: 'Great Shard',
      techniques: [
        summonSwarmlord,
        summonSwarmlord,
        summonSwarmling,
        restQiCondensation,
        restQiCondensation,
      ],
    },
    { name: 'Assault', techniques: [slam, slam, slam, slam, slam] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Splinters',
    },
    {
      kind: 'single',
      stance: 'Assault',
    },
    {
      kind: 'single',
      stance: 'Great Shard',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const breachHeartCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Heart Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Splinters',
      techniques: [
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
      ],
    },
    {
      name: 'Great Shard',
      techniques: [
        summonSwarmlord,
        summonSwarmlord,
        summonSwarmling,
        restCoreFormation,
        restCoreFormation,
        summonSwarmlord,
      ],
    },
    { name: 'Assault', techniques: [slam, slam, slam, slam, slam, slam] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Splinters',
    },
    {
      kind: 'single',
      stance: 'Assault',
    },
    {
      kind: 'single',
      stance: 'Great Shard',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const breachHeartPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Heart Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Splinters',
      techniques: [
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
        summonSwarmling,
      ],
    },
    {
      name: 'Great Shard',
      techniques: [
        summonSwarmlord,
        summonSwarmlord,
        summonSwarmling,
        restPillarCreation,
        restPillarCreation,
        summonSwarmlord,
        summonSwarmlord,
      ],
    },
    { name: 'Assault', techniques: [slam, slam, slam, slam, slam, slam, slam] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Splinters',
    },
    {
      kind: 'single',
      stance: 'Assault',
    },
    {
      kind: 'single',
      stance: 'Great Shard',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

export const breachHeartByRealm = {
  bodyForging: breachHeartBodyForging,
  meridianOpening: breachHeartMeridianOpening,
  qiCondensation: breachHeartQiCondensation,
  coreFormation: breachHeartCoreFormation,
  pillarCreation: breachHeartPillarCreation,
};
