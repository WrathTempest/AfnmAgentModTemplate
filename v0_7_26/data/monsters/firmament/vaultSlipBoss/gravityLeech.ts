import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawGravityForm.png';
import { flag } from '../../../../util/flag';
import crushingWeightIcon from '../../../../assets/monster/techniques/buff8.png';
import singularityIcon from '../../../../assets/monster/techniques/buff10.png';
import mawIcon1 from '../../../../assets/monster/techniques/attack4.png';
import mawIcon2 from '../../../../assets/monster/techniques/attack5.png';
import mawIcon3 from '../../../../assets/monster/techniques/attack6.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack7.png';
import mawIcon5 from '../../../../assets/monster/techniques/attack8.png';
import mawIcon6 from '../../../../assets/monster/techniques/block8.png';
import mawIcon7 from '../../../../assets/monster/techniques/attack9.png';
import mawIcon8 from '../../../../assets/monster/techniques/attackBig.png';
import starRivenMawGravityFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawGravityForm-offensive.png';
import starRivenMawGravityFormHitImageAsset from '../../../../assets/monster/Star-RivenMawGravityForm-hit.png';

// Copied build: fallenStar/gravitationalAnomaly.ts. Source stance order and effects are preserved.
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

// Applied to the player; damageSelf resolves against that buff's owner.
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

const gravityWell: Technique = {
  name: 'Gravity Well',
  icon: mawIcon1,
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

const eventHorizon: Technique = {
  name: 'Event Horizon',
  icon: mawIcon2,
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

const gravitySpike: Technique = {
  name: 'Gravity Spike',
  icon: mawIcon3,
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

const spatialDistortion: Technique = {
  name: 'Spatial Distortion',
  icon: mawIcon4,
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

const gravityPulse: Technique = {
  name: 'Gravity Pulse',
  icon: mawIcon5,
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

const consumeGravity: Technique = {
  name: 'Consume Gravity',
  icon: mawIcon6,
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

const gravitySurge: Technique = {
  name: 'Gravity Surge',
  icon: mawIcon7,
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

const collapsingStar: Technique = {
  name: 'Collapsing Star',
  icon: mawIcon8,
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

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, black ribcage pulled tight around the white chest star, small meteorite chips hanging in a narrow bent ring of light around its torso, four claws braced apart, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Gravity Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const gravityLeechBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Gravity Form',
  image,
  hitImage: { image: starRivenMawGravityFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawGravityFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'crushing', techniques: [gravityWell, gravitySpike, spatialDistortion] },
    { name: 'consuming', techniques: [consumeGravity, gravitySpike, spatialDistortion] },
    { name: 'collapse', techniques: [gravityWell, gravityPulse, gravityPulse] },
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
  hideFromCompendium: true,
  drops: [],
};

const gravityLeechMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Gravity Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'crushing', techniques: [gravityWell, gravitySpike, spatialDistortion, gravityWell] },
    {
      name: 'consuming',
      techniques: [consumeGravity, gravitySpike, spatialDistortion, gravitySurge],
    },
    { name: 'collapse', techniques: [gravityWell, gravityPulse, gravityPulse, spatialDistortion] },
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
  hideFromCompendium: true,
  drops: [],
};

const gravityLeechQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Gravity Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'crushing',
      techniques: [gravityWell, gravitySpike, spatialDistortion, gravityWell, gravitySpike],
    },
    {
      name: 'consuming',
      techniques: [consumeGravity, gravitySpike, spatialDistortion, gravitySurge, gravitySurge],
    },
    {
      name: 'collapse',
      techniques: [gravityWell, gravityPulse, gravityPulse, spatialDistortion, collapsingStar],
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
  hideFromCompendium: true,
  drops: [],
};

const gravityLeechCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Gravity Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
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
  hideFromCompendium: true,
  drops: [],
};

const gravityLeechPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Gravity Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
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
  hideFromCompendium: true,
  drops: [],
};

export const gravityLeechByRealm = {
  bodyForging: gravityLeechBodyForging,
  meridianOpening: gravityLeechMeridianOpening,
  qiCondensation: gravityLeechQiCondensation,
  coreFormation: gravityLeechCoreFormation,
  pillarCreation: gravityLeechPillarCreation,
};
