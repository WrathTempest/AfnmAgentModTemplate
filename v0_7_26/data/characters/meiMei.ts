import { Character } from '../../types';

// Art prompt: 1woman, 1girl, solo female character, only one person, young adult xianxia noble attendant, full body, natural adult proportions, petite curving build, fair skin, very long dark violet hair worn loose beneath pink blossom ornaments, bright violet eyes, teasing half-smile, relaxed idle pose with one hand raised near her shoulder, blue-violet and rose cross-collar dress, pale lavender detached sleeves, copper waist chain, high side slit over layered skirt panels, embroidered shoes
import image from '../../assets/npc/meiMei.png';
import meiMeiBlushingPose from '../../assets/npc/meiMei-blushing.png';
import meiMeiFlushedPose from '../../assets/npc/meiMei-flushed.png';
import meiMeiWorriedPose from '../../assets/npc/meiMei-worried.png';
import portraitAsset from '../../assets/npc/meiMeiPortrait.png';

export const meiMei: Character = {
  gender: 'female',
  name: 'Mei Mei',
  allegiance: 'Verdigris House',
  bio: '',
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'qiCondensation',
      realmProgress: 'Middle',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    blushing: meiMeiBlushingPose,
    flushed: meiMeiFlushedPose,
    worried: meiMeiWorriedPose,
  },
};
