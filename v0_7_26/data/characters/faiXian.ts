import { Character } from '../../types';

// Art prompt: 1woman, 1girl, female character, solo, only one person, young adult xianxia noblewoman, full body, natural adult proportions, fair skin, soft pink eyes, coy gentle smile, extremely long pale-golden hair flowing in thick curled locks from a small high bun decorated with pink flowers, standing facing slightly right, graceful grounded idle pose with the right hand resting near the waist and the left hand lowered beside a small flower basket, fitted turquoise bodice, short rose-pink outer jacket with gold floral trim, detached pale-blue sleeves, layered turquoise and cream skirt with asymmetrical pink patterned panels, gold-and-pink waist ornaments, pale blue slippers
import image from '../../assets/npc/faiXian.png';
import faiXianBlushingPose from '../../assets/npc/faiXian-blushing.png';
import faiXianFlushedPose from '../../assets/npc/faiXian-flushed.png';
import faiXianWorriedPose from '../../assets/npc/faiXian-worried.png';
import portraitAsset from '../../assets/npc/faiXianPortrait.png';

export const faiXian: Character = {
  gender: 'female',
  name: 'Fai Xian',
  allegiance: 'Verdigris House',
  bio: '',
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    blushing: faiXianBlushingPose,
    flushed: faiXianFlushedPose,
    worried: faiXianWorriedPose,
  },
};
