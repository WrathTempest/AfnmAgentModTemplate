import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMaw.png';
import prepareImg from '../../../../assets/monster/techniques/block1.png';
import mawIcon1 from '../../../../assets/monster/techniques/buff9.png';
import mawIcon2 from '../../../../assets/monster/techniques/buffBig.png';
import mawIcon3 from '../../../../assets/monster/techniques/buffBig2.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack33.png';
import starRivenMawOffensiveImageAsset from '../../../../assets/monster/Star-RivenMaw-offensive.png';
import starRivenMawHitImageAsset from '../../../../assets/monster/Star-RivenMaw-hit.png';

// Copied build: bodyForging/xiaobu.ts. Source stance order and effects are preserved.
const vulnerable: Buff = {
  name: 'Vulnerable',
  icon: prepareImg,
  canStack: false,
  stats: {
    vulnerability: {
      value: 50,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const snort: Technique = {
  name: 'Snort',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const stomp: Technique = {
  name: 'Stomp Ground',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const prepare: Technique = {
  name: 'Prepare to Charge',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const trample: Technique = {
  name: 'Trample',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, mandibles opened into a six-part trap, white chest star fully exposed between black meteorite ribs, forelegs lowered for a forward charge, ivory fangs and icy blue fractures, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Maw, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const starRivenMawBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw',
  image,
  hitImage: { image: starRivenMawHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'prepare', techniques: [snort, stomp, prepare] },
    { name: 'charge', techniques: [trample, trample, trample] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const starRivenMawMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'prepare', techniques: [snort, stomp, stomp, stomp] },
    { name: 'charge', techniques: [trample, trample, trample, trample] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const starRivenMawQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'prepare', techniques: [snort, stomp, stomp, stomp, prepare] },
    { name: 'charge', techniques: [trample, trample, trample, trample, trample] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const starRivenMawCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'prepare', techniques: [snort, stomp, stomp, stomp, prepare, snort] },
    { name: 'charge', techniques: [trample, trample, trample, trample, trample, trample] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

const starRivenMawPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    { name: 'prepare', techniques: [snort, stomp, stomp, stomp, prepare, snort, stomp] },
    { name: 'charge', techniques: [trample, trample, trample, trample, trample, trample, trample] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  hideFromCompendium: true,
  drops: [],
};

export const starRivenMawByRealm = {
  bodyForging: starRivenMawBodyForging,
  meridianOpening: starRivenMawMeridianOpening,
  qiCondensation: starRivenMawQiCondensation,
  coreFormation: starRivenMawCoreFormation,
  pillarCreation: starRivenMawPillarCreation,
};
