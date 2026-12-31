import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawFilamentForm.png';
import mirageIcon from '../../../../assets/monster/techniques/buff2.png';
import timeDistortIcon from '../../../../assets/monster/techniques/buff8.png';
import mawIcon1 from '../../../../assets/monster/techniques/attack23.png';
import mawIcon2 from '../../../../assets/monster/techniques/block11.png';
import mawIcon3 from '../../../../assets/monster/techniques/attack24.png';
import starRivenMawFilamentFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawFilamentForm-offensive.png';
import starRivenMawFilamentFormHitImageAsset from '../../../../assets/monster/Star-RivenMawFilamentForm-hit.png';

// Copied build: coreFormation/zhiyan.ts. Source stance order and effects are preserved.
const mirageBuff: Buff = {
  name: 'Mirage',
  icon: mirageIcon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.01,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const timeDistortDebuff: Buff = {
  name: 'Time Distortion',
  icon: timeDistortIcon,
  canStack: true,
  stats: {
    critchance: {
      value: -5,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
      value: 2.5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const miragePulse: Technique = {
  name: 'Mirage Pulse',
  icon: mawIcon1,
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
      kind: 'buffSelf',
      buff: mirageBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const distortTime: Technique = {
  name: 'Distort Time',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: timeDistortDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const desertEcho: Technique = {
  name: 'Desert Echo',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: mirageBuff.name,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, foreclaw tips unraveling into taut black glass threads, two faint offset afterimages of the same solid skull and ribs caught between the threads, cold white highlights, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Filament Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const nullFilamentBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Filament Form',
  image,
  hitImage: { image: starRivenMawFilamentFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawFilamentFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [{ name: 'mystic', techniques: [miragePulse, distortTime, desertEcho] }],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const nullFilamentMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Filament Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [{ name: 'mystic', techniques: [miragePulse, distortTime, desertEcho, miragePulse] }],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const nullFilamentQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Filament Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'mystic',
      techniques: [miragePulse, distortTime, desertEcho, miragePulse, distortTime],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const nullFilamentCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Filament Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'mystic',
      techniques: [miragePulse, distortTime, desertEcho, miragePulse, distortTime, desertEcho],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const nullFilamentPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Filament Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'mystic',
      techniques: [
        miragePulse,
        distortTime,
        desertEcho,
        miragePulse,
        distortTime,
        desertEcho,
        miragePulse,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

export const nullFilamentByRealm = {
  bodyForging: nullFilamentBodyForging,
  meridianOpening: nullFilamentMeridianOpening,
  qiCondensation: nullFilamentQiCondensation,
  coreFormation: nullFilamentCoreFormation,
  pillarCreation: nullFilamentPillarCreation,
};
