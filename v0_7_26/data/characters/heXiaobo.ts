import { Character } from '../../types/character';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia cultivator, full body, natural adult proportions, pale skin, pointed ears, narrow dark eyes, skeptical frown, short swept-back blue-black hair with a sharp widow's peak, standing facing slightly right, grounded idle pose with the right hand raised loosely near shoulder height and the left arm lowered, fitted dark navy high-collar robe, asymmetrical black cape draped from the left shoulder, bronze segmented shoulder guard, several round bronze fasteners across the chest, broad dark belt with a circular bronze seal, long blue split coat panels over loose dark trousers, black strapped shoes
import image from '../../assets/npc/heXiaobo.png';
import heXiaoboAngryPose from '../../assets/npc/heXiaobo-angry.png';
import heXiaoboBowingPose from '../../assets/npc/heXiaobo-bowing.png';
import heXiaoboWorriedPose from '../../assets/npc/heXiaobo-worried.png';
import portraitAsset from '../../assets/npc/heXiaoboPortrait.png';

export const heXiaobo: Character = {
  gender: 'male',
  name: 'He Xiaobo',
  allegiance: undefined,
  bio: 'An unscrupulous young man, his convictions and morality are an all time low. A noble in title only.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  image: image,
  poses: {
    angry: heXiaoboAngryPose,
    bowing: heXiaoboBowingPose,
    worried: heXiaoboWorriedPose,
  },
  portrait: portraitAsset,
};
