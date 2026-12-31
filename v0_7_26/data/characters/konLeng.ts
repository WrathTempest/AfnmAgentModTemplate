import { Character } from '../../types';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult male xianxia prostitute, full body, natural adult proportions, muscular build, warm fair skin, sharp brown eyes, cocky challenging smile, thick chestnut hair tied into a short high topknot, standing facing slightly right, relaxed grounded idle pose with both fists held loosely near waist height, open cropped indigo fighting jacket exposing the chest and abdomen, sexy, attractive man, rust-red lining and shoulder wraps, bronze circular collar fasteners, broad blue belt with large round metal plaques and a red sash, loose pale-grey knee-length trousers, red ankle wraps and brown sandals
import image from '../../assets/npc/konLeng.png';
import konLengBlushingPose from '../../assets/npc/konLeng-blushing.png';
import konLengFlushedPose from '../../assets/npc/konLeng-flushed.png';
import konLengWorriedPose from '../../assets/npc/konLeng-worried.png';
import portraitAsset from '../../assets/npc/konLengPortrait.png';

export const konLeng: Character = {
  gender: 'male',
  name: 'Kon Leng',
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
    blushing: konLengBlushingPose,
    flushed: konLengFlushedPose,
    worried: konLengWorriedPose,
  },
};
