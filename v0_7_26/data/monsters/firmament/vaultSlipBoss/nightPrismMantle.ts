import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawPrismForm.png';
import { flag } from '../../../../util/flag';
import spikeIcon from '../../../../assets/monster/techniques/qiciSpike.png';
import massIcon from '../../../../assets/monster/techniques/buff6.png';
import mawIcon1 from '../../../../assets/monster/techniques/buff4.png';
import mawIcon2 from '../../../../assets/monster/techniques/attack20.png';
import mawIcon3 from '../../../../assets/monster/techniques/buff5.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack21.png';
import mawIcon5 from '../../../../assets/monster/techniques/attack22.png';
import starRivenMawPrismFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawPrismForm-offensive.png';
import starRivenMawPrismFormHitImageAsset from '../../../../assets/monster/Star-RivenMawPrismForm-hit.png';

// Copied build: pillarCreation/qiciNierou.ts. Source stance order and effects are preserved.
const barbredGrowths: Buff = {
  name: 'Barbed Growths',
  icon: spikeIcon,
  canStack: true,
  stats: {},
  tooltip: `Each time you take damage, deal {damage.amount} damage per stack to the attacker.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.2,
            stat: 'power',
            scaling: 'Barbed Growths',
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'scatter',
    image: spikeIcon,
  },
};

const qiSaturation: Buff = {
  name: 'Qi Saturation',
  icon: massIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.4,
      stat: 'power',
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

const growBarbs: Technique = {
  name: 'Grow Barbs',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: barbredGrowths,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const thornLash: Technique = {
  name: 'Thorn Lash',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.4,
        stat: 'power',
      },
    },
  ],
};

const feedOnQi: Technique = {
  name: 'Feed on Qi',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiSaturation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

const barbStorm: Technique = {
  name: 'Barb Storm',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: barbredGrowths.name,
        max: {
          value: 5,
          stat: undefined,
        },
      },
    },
    {
      kind: 'consumeSelf',
      buff: barbredGrowths,
      amount: {
        value: 1,
        stat: undefined,
        scaling: barbredGrowths.name,
        max: {
          value: 5,
          stat: undefined,
        },
      },
    },
  ],
};

const piercingThrust: Technique = {
  name: 'Piercing Thrust',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
        scaling: barbredGrowths.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: barbredGrowths,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, outward-pointing obsidian glass barbs spreading from both flanks, jagged reflective facets catching the white chest star, foreclaws held low behind the spikes, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Prism Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const nightPrismMantleBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Prism Form',
  image,
  hitImage: { image: starRivenMawPrismFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawPrismFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    { name: 'Growth Phase', techniques: [growBarbs, thornLash, growBarbs] },
    { name: 'Assault Phase', techniques: [barbStorm, growBarbs, thornLash] },
    { name: 'Frenzy Phase', techniques: [piercingThrust, growBarbs, barbStorm] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const nightPrismMantleMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Prism Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    { name: 'Growth Phase', techniques: [growBarbs, thornLash, growBarbs, thornLash] },
    { name: 'Assault Phase', techniques: [barbStorm, growBarbs, thornLash, piercingThrust] },
    { name: 'Frenzy Phase', techniques: [piercingThrust, growBarbs, barbStorm, growBarbs] },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const nightPrismMantleQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Prism Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    { name: 'Growth Phase', techniques: [growBarbs, thornLash, growBarbs, thornLash, feedOnQi] },
    {
      name: 'Assault Phase',
      techniques: [barbStorm, growBarbs, thornLash, piercingThrust, growBarbs],
    },
    {
      name: 'Frenzy Phase',
      techniques: [piercingThrust, growBarbs, barbStorm, growBarbs, thornLash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const nightPrismMantleCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Prism Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Growth Phase',
      techniques: [growBarbs, thornLash, growBarbs, thornLash, feedOnQi, growBarbs],
    },
    {
      name: 'Assault Phase',
      techniques: [barbStorm, growBarbs, thornLash, piercingThrust, growBarbs, feedOnQi],
    },
    {
      name: 'Frenzy Phase',
      techniques: [piercingThrust, growBarbs, barbStorm, growBarbs, thornLash, piercingThrust],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const nightPrismMantlePillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Prism Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Growth Phase',
      techniques: [growBarbs, thornLash, growBarbs, thornLash, feedOnQi, growBarbs, thornLash],
    },
    {
      name: 'Assault Phase',
      techniques: [barbStorm, growBarbs, thornLash, piercingThrust, growBarbs, feedOnQi, thornLash],
    },
    {
      name: 'Frenzy Phase',
      techniques: [
        piercingThrust,
        growBarbs,
        barbStorm,
        growBarbs,
        thornLash,
        piercingThrust,
        feedOnQi,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

export const nightPrismMantleByRealm = {
  bodyForging: nightPrismMantleBodyForging,
  meridianOpening: nightPrismMantleMeridianOpening,
  qiCondensation: nightPrismMantleQiCondensation,
  coreFormation: nightPrismMantleCoreFormation,
  pillarCreation: nightPrismMantlePillarCreation,
};
