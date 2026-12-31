import { Character } from '../../types/character';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia nobleman, full body, natural adult proportions, fair skin, narrow reddish-brown eyes, smug controlled expression, black hair tied into a polished high topknot with a small red ornament, standing facing slightly right, grounded idle pose with both hands gathered loosely in front of the belt, long rich cobalt-blue cross-collar robe, pale-blue brocade sleeves patterned with clouds, raised antique-gold dragon-shaped shoulder ornaments, muted red inner collar, broad blue-and-gold waist sash with a large circular medallion, ornate blue front panel, dark trousers and brown sandals
import image from '../../assets/npc/pengFu.png';
import pengFuAngryPose from '../../assets/npc/pengFu-angry.png';
import pengFuBowingPose from '../../assets/npc/pengFu-bowing.png';
import pengFuSternPose from '../../assets/npc/pengFu-stern.png';
import pengFuWorriedPose from '../../assets/npc/pengFu-worried.png';
import portraitAsset from '../../assets/npc/pengFuPortrait.png';

export const pengFu: Character = {
  gender: 'male',
  name: 'Peng Fu',
  allegiance: undefined,
  bio: 'A sly and manipulative young man. His greed is overwhelming, and cares not for his actions to satiate it. A noble in title only.',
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
    angry: pengFuAngryPose,
    bowing: pengFuBowingPose,
    stern: pengFuSternPose,
    worried: pengFuWorriedPose,
  },
  portrait: portraitAsset,
};
