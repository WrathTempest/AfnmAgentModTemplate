import { Character } from '../../types';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia clerk, full body, natural adult proportions, fair skin, brown eyes behind round dark spectacles, mildly distracted neutral expression, messy short chestnut-brown hair, standing facing slightly right, relaxed grounded idle pose with the right hand holding a narrow bamboo ledger down beside the thigh and the left arm hanging naturally, simple slate-blue cross-collar robe beneath a charcoal short outer coat, tan collar and sash, narrow leather belt with a small pouch and hanging keys, patterned dark knee-length front panel, cropped trousers and brown sandals, no aura, no halo, no floating ornaments, no spell effects
import image from '../../assets/npc/lyeDar.png';
import imageSupport from '../../assets/npc/lyeDar-support.png';
import imageHit from '../../assets/npc/lyeDar-hit.png';
import aggressiveImageAsset from '../../assets/npc/lyeDar-aggressive.png';

export const lyeDar: Character = {
  gender: 'male',
  name: 'Lye Dar',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  aggressiveImage: { image: aggressiveImageAsset, scale: 1 },
  portrait: image,
  image: image,
  supportImage: {
    image: imageSupport,
    scale: 1,
  },
  hitImage: {
    image: imageHit,
    scale: 1,
  },
};
