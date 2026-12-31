import { Character } from '../../types';

// Art prompt: 1man, 1boy, male character, solo, only one person, late-teen xianxia street fighter, full body, natural adult proportions, lean build, warm fair skin, sharp red-brown eyes, angry defiant expression, short black hair tied into a small high topknot with a red cord, standing facing slightly right, grounded idle pose with the right fist raised near the chest and the left hand holding a loose red sash end at thigh height, open cropped dark navy jacket with jagged red shoulder trim exposing the scarred chest and abdomen, broad blue belt with a large round bronze seal, very short dark fighting trousers, red wrist and ankle wraps, brown sandals
import image from '../../assets/npc/paiLeng.png';
import paiLengSmilingPose from '../../assets/npc/paiLeng-smiling.png';
import paiLengWorriedPose from '../../assets/npc/paiLeng-worried.png';
import portraitAsset from '../../assets/npc/paiLengPortrait.png';

export const paiLeng: Character = {
  gender: 'male',
  name: 'Pai Leng',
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
    smiling: paiLengSmilingPose,
    worried: paiLengWorriedPose,
  },
};
