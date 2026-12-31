import { Character } from '../../../types';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long silver hair, high ponytail, round hair clasp, light gray long robe, cross-collar, medium gray inner tunic, layered shoulder panels, round metal brooch, wide belt, cape sleeves, split robe panels, gray cloth boots, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import enforcer1Image from '../../../assets/npc/MaleEnforcer.png';
import maleEnforcer2AfraidPose from '../../../assets/npc/MaleEnforcer2-afraid.png';
import maleEnforcer2SternPose from '../../../assets/npc/MaleEnforcer2-stern.png';
import maleEnforcer2WearyPose from '../../../assets/npc/MaleEnforcer2-weary.png';
import maleEnforcerWearyPose from '../../../assets/npc/MaleEnforcer-weary.png';
import enforcer1portrait from '../../../assets/npc/MaleEnforcerPortrait.png';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, mature man, long silver hair, swept-back hair, low ponytail, light gray long robe, cross-collar, medium gray inner garment, compact shoulder guards, round brooch, wide belt, broad sleeves, split tabard, gray trousers, cloth boots, hands at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import imageAsset from '../../../assets/npc/MaleEnforcer2.png';
import portraitAsset from '../../../assets/npc/MaleEnforcer2Portrait.png';

export const nobleEnforcerMale: Character = {
  gender: 'male',
  name: 'Male Gian Enforcer',
  displayName: `Gian Enforcer`,
  allegiance: undefined,
  bio: 'A male noble enforcer, bound by duty to protect the world from flippant cultivation advancement.',
  condition: '0',
  definitions: [],
  image: imageAsset,
  poses: {
    afraid: maleEnforcer2AfraidPose,
    stern: maleEnforcer2SternPose,
    weary: maleEnforcer2WearyPose,
  },
  portrait: portraitAsset,
};

export const nobleEnforcerMale2: Character = {
  gender: 'male',
  name: 'Male Atruh Enforcer',
  displayName: `Atruh Enforcer`,
  allegiance: undefined,
  bio: 'A male noble enforcer, bound by duty to protect the world from flippant cultivation advancement.',
  condition: '0',
  definitions: [],
  image: enforcer1Image,
  poses: {
    weary: maleEnforcerWearyPose,
  },
  portrait: enforcer1portrait,
};

export const nobleEnforcerMales = [nobleEnforcerMale, nobleEnforcerMale2];
