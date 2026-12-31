import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawTalonForm.png';
import { flag } from '../../../../util/flag';
import { thunderAspect } from '../../../techniques/cloud/cloud';
import buff3Icon from '../../../../assets/monster/techniques/buff3.png';
import mawIcon1 from '../../../../assets/monster/techniques/buff6.png';
import mawIcon2 from '../../../../assets/monster/techniques/block12.png';
import mawIcon3 from '../../../../assets/monster/techniques/attack25.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack26.png';
import mawIcon5 from '../../../../assets/monster/techniques/buff7.png';
import mawIcon6 from '../../../../assets/monster/techniques/attack27.png';
import starRivenMawTalonFormHitImageAsset from '../../../../assets/monster/Star-RivenMawTalonForm-hit.png';
import starRivenMawTalonFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawTalonForm-offensive.png';

// Copied build: coreFormation/stormheartTempest.ts. Source stance order and effects are preserved.
const gatheringClouds: Technique = {
  name: 'Gathering Clouds',
  icon: mawIcon1,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const mistVeil: Technique = {
  name: 'Mist Veil',
  icon: mawIcon2,
  type: 'cloud',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.5, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const staticDischarge: Technique = {
  name: 'Static Discharge',
  icon: mawIcon3,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.15, stat: 'power', scaling: thunderAspect.name },
    },
  ],
};

const thunderbolt: Technique = {
  name: 'Thunderbolt',
  icon: mawIcon4,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2, stat: 'power' },
    },
  ],
};

const stormSurge: Technique = {
  name: 'Storm Surge',
  icon: mawIcon5,
  type: 'cloud',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Storm Surge',
        icon: buff3Icon,
        stats: { power: { value: 0.5, stat: 'power' } },
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
        canStack: true,
        stacks: 1,
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};

const tempestUnleashed: Technique = {
  name: 'Tempest Unleashed',
  icon: mawIcon6,
  type: 'cloud',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'power', scaling: thunderAspect.name },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, four long curved black talons on each forepaw, white rift light crackling along their edges, black meteoric shoulders gathered for a sideways slash, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Talon Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const riftTalonsBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Talon Form',
  image,
  offensiveImage: { image: starRivenMawTalonFormOffensiveImageAsset, scale: 1 },
  hitImage: { image: starRivenMawTalonFormHitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    { name: 'Brewing Storm', techniques: [gatheringClouds, mistVeil, gatheringClouds] },
    { name: 'Growing Tempest', techniques: [gatheringClouds, thunderbolt, staticDischarge] },
    { name: 'Raging Maelstrom', techniques: [tempestUnleashed, thunderbolt, stormSurge] },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const riftTalonsMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Talon Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Brewing Storm',
      techniques: [gatheringClouds, mistVeil, gatheringClouds, staticDischarge],
    },
    {
      name: 'Growing Tempest',
      techniques: [gatheringClouds, thunderbolt, staticDischarge, mistVeil],
    },
    {
      name: 'Raging Maelstrom',
      techniques: [tempestUnleashed, thunderbolt, stormSurge, staticDischarge],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const riftTalonsQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Talon Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Brewing Storm',
      techniques: [gatheringClouds, mistVeil, gatheringClouds, staticDischarge, gatheringClouds],
    },
    {
      name: 'Growing Tempest',
      techniques: [gatheringClouds, thunderbolt, staticDischarge, mistVeil, stormSurge],
    },
    {
      name: 'Raging Maelstrom',
      techniques: [tempestUnleashed, thunderbolt, stormSurge, staticDischarge, thunderbolt],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const riftTalonsCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Talon Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Brewing Storm',
      techniques: [
        gatheringClouds,
        mistVeil,
        gatheringClouds,
        staticDischarge,
        gatheringClouds,
        mistVeil,
      ],
    },
    {
      name: 'Growing Tempest',
      techniques: [
        gatheringClouds,
        thunderbolt,
        staticDischarge,
        mistVeil,
        stormSurge,
        thunderbolt,
      ],
    },
    {
      name: 'Raging Maelstrom',
      techniques: [
        tempestUnleashed,
        thunderbolt,
        stormSurge,
        staticDischarge,
        thunderbolt,
        tempestUnleashed,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const riftTalonsPillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Talon Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Brewing Storm',
      techniques: [
        gatheringClouds,
        mistVeil,
        gatheringClouds,
        staticDischarge,
        gatheringClouds,
        mistVeil,
        gatheringClouds,
      ],
    },
    {
      name: 'Growing Tempest',
      techniques: [
        gatheringClouds,
        thunderbolt,
        staticDischarge,
        mistVeil,
        stormSurge,
        thunderbolt,
        gatheringClouds,
      ],
    },
    {
      name: 'Raging Maelstrom',
      techniques: [
        tempestUnleashed,
        thunderbolt,
        stormSurge,
        staticDischarge,
        thunderbolt,
        tempestUnleashed,
        tempestUnleashed,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Brewing Storm' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 20`,
      stance: 'Raging Maelstrom',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(thunderAspect.name)} >= 10`,
      stance: 'Growing Tempest',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

export const riftTalonsByRealm = {
  bodyForging: riftTalonsBodyForging,
  meridianOpening: riftTalonsMeridianOpening,
  qiCondensation: riftTalonsQiCondensation,
  coreFormation: riftTalonsCoreFormation,
  pillarCreation: riftTalonsPillarCreation,
};
