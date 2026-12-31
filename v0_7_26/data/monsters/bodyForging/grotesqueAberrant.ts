import { EnemyEntity, Technique } from '../../../types';
import { musclesInfusion } from '../../items/breakthrough/bodyForging';
import { spiritCoreMap } from '../../items/material/spiritCore';
import slamIcon from '../../../assets/monster/techniques/attack17.png';
import shriekIcon from '../../../assets/monster/techniques/attack5.png';
import healIcon from '../../../assets/monster/techniques/buff3.png';
import roarIcon from '../../../assets/monster/techniques/attack23.png';
import flingIcon from '../../../assets/monster/techniques/attack22.png';
import settleIcon from '../../../assets/monster/techniques/attack14.png';
import corrodeIcon from '../../../assets/monster/techniques/attack20.png';
import plagueIcon from '../../../assets/monster/techniques/attack9.png';
import shieldHeavensIcon from '../../../assets/monster/techniques/attack12.png';
import grotesqueAberrantImageAsset from '../../../assets/monster/GrotesqueAberrant.png';
import diseasedAberrantImageAsset from '../../../assets/monster/diseasedAberrant.png';
import mistAberrantImageAsset from '../../../assets/monster/MistAberrant.png';
import beastAberrantImageAsset from '../../../assets/monster/BeastAberrant.png';
import heavenlyAberrantImageAsset from '../../../assets/monster/HeavenlyAberrant.png';
import mechanicalAberrantImageAsset from '../../../assets/monster/MechanicalAberrant.png';
import tarAberrantImageAsset from '../../../assets/monster/TarAberrant.png';
import diseasedAberrantOffensiveImageAsset from '../../../assets/monster/diseasedAberrant-offensive.png';
import diseasedAberrantHitImageAsset from '../../../assets/monster/diseasedAberrant-hit.png';
import diseasedAberrantDefensiveImageAsset from '../../../assets/monster/diseasedAberrant-defensive.png';
import tarAberrantDefensiveImageAsset from '../../../assets/monster/TarAberrant-defensive.png';
import tarAberrantOffensiveImageAsset from '../../../assets/monster/TarAberrant-offensive.png';
import tarAberrantHitImageAsset from '../../../assets/monster/TarAberrant-hit.png';
import mechanicalAberrantOffensiveImageAsset from '../../../assets/monster/MechanicalAberrant-offensive.png';
import mechanicalAberrantHitImageAsset from '../../../assets/monster/MechanicalAberrant-hit.png';
import mechanicalAberrantDefensiveImageAsset from '../../../assets/monster/MechanicalAberrant-defensive.png';
import heavenlyAberrantDefensiveImageAsset from '../../../assets/monster/HeavenlyAberrant-defensive.png';
import heavenlyAberrantOffensiveImageAsset from '../../../assets/monster/HeavenlyAberrant-offensive.png';
import heavenlyAberrantHitImageAsset from '../../../assets/monster/HeavenlyAberrant-hit.png';
import beastAberrantDefensiveImageAsset from '../../../assets/monster/BeastAberrant-defensive.png';
import beastAberrantOffensiveImageAsset from '../../../assets/monster/BeastAberrant-offensive.png';
import beastAberrantHitImageAsset from '../../../assets/monster/BeastAberrant-hit.png';
import mistAberrantDefensiveImageAsset from '../../../assets/monster/MistAberrant-defensive.png';
import mistAberrantOffensiveImageAsset from '../../../assets/monster/MistAberrant-offensive.png';
import mistAberrantHitImageAsset from '../../../assets/monster/MistAberrant-hit.png';
import grotesqueAberrantDefensiveImageAsset from '../../../assets/monster/GrotesqueAberrant-defensive.png';
import grotesqueAberrantOffensiveImageAsset from '../../../assets/monster/GrotesqueAberrant-offensive.png';
import grotesqueAberrantHitImageAsset from '../../../assets/monster/GrotesqueAberrant-hit.png';

const sharedAttack: Technique = {
  name: 'Body Slam',
  icon: slamIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
      },
    },
  ],
};

const sharedLittleAttack: Technique = {
  name: 'Shriek',
  icon: shriekIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

const sharedHeal: Technique = {
  name: 'Reality Assimilation',
  icon: healIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const antiFist: Technique = {
  name: "Beast's Roar",
  icon: roarIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Beastly Intimidation',
        icon: roarIcon,
        canStack: false,
        stats: {
          fistAffinity: {
            value: -0.1,
            stat: 'fistAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antiBlossom: Technique = {
  name: 'Fling Tar',
  icon: flingIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Muck',
        icon: flingIcon,
        canStack: false,
        stats: {
          blossomAffinity: {
            value: -0.1,
            stat: 'blossomAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antiCloud: Technique = {
  name: 'Settle Winds',
  icon: settleIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Suppressed Breeze',
        icon: settleIcon,
        canStack: false,
        stats: {
          cloudAffinity: {
            value: -0.1,
            stat: 'cloudAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antiWeapon: Technique = {
  name: 'Corrode Metal',
  icon: corrodeIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Corroded Metal',
        icon: corrodeIcon,
        canStack: false,
        stats: {
          weaponAffinity: {
            value: -0.1,
            stat: 'weaponAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antiBlood: Technique = {
  name: 'Spread Plague',
  icon: plagueIcon,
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
      kind: 'buffTarget',
      buff: {
        name: 'Infected Blood',
        icon: plagueIcon,
        canStack: false,
        stats: {
          bloodAffinity: {
            value: -0.1,
            stat: 'bloodAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antiCelestial: Technique = {
  name: 'Shield The Heavens',
  icon: shieldHeavensIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Obscured Skies',
        icon: shieldHeavensIcon,
        canStack: false,
        stats: {
          celestialAffinity: {
            value: -0.1,
            stat: 'celestialAffinity',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const grotesqueAberrant: EnemyEntity = {
  name: 'Grotesque Aberrant',
  image: grotesqueAberrantImageAsset,
  defensiveImage: { image: grotesqueAberrantDefensiveImageAsset },
  offensiveImage: { image: grotesqueAberrantOffensiveImageAsset },
  hitImage: { image: grotesqueAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedAttack, sharedLittleAttack, sharedAttack],
    },
    {
      name: 'split',
      techniques: [sharedLittleAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedAttack, sharedHeal],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
    },
  ],
  drops: [
    {
      item: spiritCoreMap.bodyForging,
      chance: 1,
      amount: 1,
    },
    {
      item: musclesInfusion,
      chance: 1,
      amount: 1,
    },
  ],
};

//anti cloud themed
export const mistAberrant: EnemyEntity = {
  name: 'Mist Aberrant',
  image: mistAberrantImageAsset,
  defensiveImage: { image: mistAberrantDefensiveImageAsset },
  offensiveImage: { image: mistAberrantOffensiveImageAsset },
  hitImage: { image: mistAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedAttack, sharedLittleAttack, sharedAttack],
    },
    {
      name: 'split',
      techniques: [sharedAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedLittleAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiCloud, sharedAttack, sharedAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

//anti fist themed
export const beastAberrant: EnemyEntity = {
  name: 'Beast Aberrant',
  image: beastAberrantImageAsset,
  defensiveImage: { image: beastAberrantDefensiveImageAsset },
  offensiveImage: { image: beastAberrantOffensiveImageAsset },
  hitImage: { image: beastAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedLittleAttack, sharedAttack, sharedAttack],
    },
    {
      name: 'split',
      techniques: [sharedAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiFist, sharedAttack, sharedLittleAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

//anti celestial theme
export const heavenlyAberrant: EnemyEntity = {
  name: 'Heavenly Aberrant',
  image: heavenlyAberrantImageAsset,
  defensiveImage: { image: heavenlyAberrantDefensiveImageAsset },
  offensiveImage: { image: heavenlyAberrantOffensiveImageAsset },
  hitImage: { image: heavenlyAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedAttack, sharedAttack, sharedLittleAttack],
    },
    {
      name: 'split',
      techniques: [sharedAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedLittleAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiCelestial, sharedLittleAttack, sharedAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

//anti weapon
export const mechanicalAberrant: EnemyEntity = {
  name: 'Mechanical Aberrant',
  image: mechanicalAberrantImageAsset,
  defensiveImage: { image: mechanicalAberrantDefensiveImageAsset },
  offensiveImage: { image: mechanicalAberrantOffensiveImageAsset },
  hitImage: { image: mechanicalAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedLittleAttack, sharedAttack, sharedAttack],
    },
    {
      name: 'split',
      techniques: [sharedAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiWeapon, sharedLittleAttack, sharedAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

//anti blossom
export const tarAberrant: EnemyEntity = {
  name: 'Tar Aberrant',
  image: tarAberrantImageAsset,
  defensiveImage: { image: tarAberrantDefensiveImageAsset },
  offensiveImage: { image: tarAberrantOffensiveImageAsset },
  hitImage: { image: tarAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedAttack, sharedAttack, sharedLittleAttack],
    },
    {
      name: 'split',
      techniques: [sharedLittleAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiBlossom, sharedAttack, sharedAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

//anti blood
export const diseasedAberrant: EnemyEntity = {
  name: 'Diseased Aberrant',
  image: diseasedAberrantImageAsset,
  defensiveImage: { image: diseasedAberrantDefensiveImageAsset },
  offensiveImage: { image: diseasedAberrantOffensiveImageAsset },
  hitImage: { image: diseasedAberrantHitImageAsset },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: `damage`,
      techniques: [sharedAttack, sharedLittleAttack, sharedLittleAttack],
    },
    {
      name: 'split',
      techniques: [sharedAttack, sharedHeal, sharedAttack],
    },
    {
      name: 'heal',
      techniques: [sharedHeal, sharedAttack, sharedHeal],
    },
    {
      name: `anti`,
      techniques: [antiBlood, sharedAttack, sharedAttack],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['damage', 'split'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'anti',
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `hp/maxhp < 0.3`,
      repeatable: true,
    },
  ],
  drops: [],
};

export const aberrantEnemies = [
  mistAberrant,
  beastAberrant,
  heavenlyAberrant,
  mechanicalAberrant,
  tarAberrant,
  diseasedAberrant,
];
