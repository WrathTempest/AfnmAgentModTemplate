import { Character } from '../../../types';
import { tr } from '../../../util/translation';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, very long silver hair, round hair clasp, light gray floor-length robe, cross-collar, medium gray fitted inner dress, pointed shoulder panels, round chest clasp, belt seal, wide sleeves, long split skirt, gray cloth shoes, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import femaleEnforcer1Image from '../../../assets/npc/FemaleEnforcer.png';
import femaleEnforcerAngryPose from '../../../assets/npc/FemaleEnforcer-angry.png';
import femaleEnforcerSadPose from '../../../assets/npc/FemaleEnforcer-sad.png';
import femaleEnforcerSternPose from '../../../assets/npc/FemaleEnforcer-stern.png';
import femaleEnforcerWearyPose from '../../../assets/npc/FemaleEnforcer-weary.png';
import femaleEnforcerWorriedPose from '../../../assets/npc/FemaleEnforcer-worried.png';
import femaleEnforcer2SternPose from '../../../assets/npc/FemaleEnforcer2-stern.png';
import femaleEnforcer1Portrait from '../../../assets/npc/FemaleEnforcerPortrait.png';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, long black hair, angular hair clasp, light gray long robe, cross-collar, medium gray inner dress, layered shoulder cape, metal throat clasp, belt seal, wide sleeves, medium gray skirt panel, cloth shoes, one hand slightly extended, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import imageAsset from '../../../assets/npc/FemaleEnforcer2.png';
import portraitAsset from '../../../assets/npc/FemaleEnforcer2Portrait.png';

const femaleEnforcerPoses = {
  angry: femaleEnforcerAngryPose,
  sad: femaleEnforcerSadPose,
  stern: femaleEnforcerSternPose,
  weary: femaleEnforcerWearyPose,
  worried: femaleEnforcerWorriedPose,
};

export const nobleEnforcerFemale: Character = {
  gender: 'female',
  name: 'Female Gian Enforcer',
  displayName: `Gian Enforcer`,
  allegiance: undefined,
  bio: 'A female noble enforcer, bound by duty to protect the world from flippant cultivation advancement.',
  condition: '0',
  definitions: [],
  image: femaleEnforcer1Image,
  poses: femaleEnforcerPoses,
  portrait: femaleEnforcer1Portrait,
};

export const nobleEnforcerFemale2: Character = {
  gender: 'female',
  name: 'Female Jinshu Enforcer',
  displayName: `Jinshu Enforcer`,
  allegiance: undefined,
  bio: 'A female noble enforcer, bound by duty to protect the world from flippant cultivation advancement.',
  condition: '0',
  definitions: [],
  image: imageAsset,
  poses: {
    stern: femaleEnforcer2SternPose,
  },
  portrait: portraitAsset,
};

export const nobleEnforcerFemaleLF: Character = {
  gender: 'female',
  name: 'soulDelveGirlLF',
  displayName: tr('???', {}, 'characterName'),
  allegiance: undefined,
  bio: 'A female noble enforcer, disillusioned by what she experienced, she broke through to Life Flourishing without prior consent.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: `1`,
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  image: femaleEnforcer1Image,
  poses: femaleEnforcerPoses,
  portrait: femaleEnforcer1Portrait,
};

export const nobleEnforcerFemales = [
  nobleEnforcerFemale,
  nobleEnforcerFemale2,
  nobleEnforcerFemaleLF,
];
