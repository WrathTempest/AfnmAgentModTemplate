import { Character } from '../../types';

// Art prompt: 1woman, female character, solo, only one person, elderly xianxia madam, full body, natural elderly proportions, fair lined skin, narrow amused eyes, satisfied smile, white hair arranged in a huge sculpted court updo with a red-and-gold hair comb, standing facing slightly right, relaxed grounded idle pose holding a long slender smoking pipe horizontally near the mouth in the right hand while the left hand rests at the waist, lavish deep-magenta brocade outer robe with gold curling patterns, enormous pink sleeves, cream fur shoulder collar, pale tan inner dress, broad blue-and-gold waist ornaments, layered ankle-length skirt and dark slippers, one thin curl of pipe smoke only, no aura, no halo, no floating ornaments, no spell effects
import image from '../../assets/npc/madam.png';
import madamSmilingPose from '../../assets/npc/madam-smiling.png';
import portraitAsset from '../../assets/npc/madamPortrait.png';

export const madam: Character = {
  gender: 'female',
  name: 'Madam',
  allegiance: 'Verdigris House',
  bio: '',
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'pillarCreation',
      realmProgress: 'Middle',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    smiling: madamSmilingPose,
  },
};
