import { Character } from '../../types/character';

// Art prompt: 1woman, solo female character, only one person, adult xianxia imperial progenitor, full body, natural adult proportions, tall powerful build, golden-brown skin, long pale-gold hair beneath a fitted bronze helmet, hard amber eyes, proud commanding expression, square idle stance with both hands resting naturally near her waist, ornate burnished-gold lamellar armor over deep burgundy and cream robes, broad sculpted pauldrons, heavy belt plates, divided armored skirt, gold boots
import image from '../../assets/npc/yingMeihua.png';
import yingMeihuaShoutingPose from '../../assets/npc/yingMeihua-shouting.png';
import yingMeihuaSmilingPose from '../../assets/npc/yingMeihua-smiling.png';
import portraitAsset from '../../assets/npc/yingMeihuaPortrait.png';

export const yingMeihuaName = 'Ying Meihua';
export const yingMeihua: Character = {
  gender: 'female',
  name: yingMeihuaName,
  allegiance: 'Nine Mountains',
  bio: 'The Progenitor of Fist Arts and founder of the Nine Mountain Sect. In her own time she was the master of the original cohort that became this institution.',
  condition: '0',
  definitions: [],
  portrait: portraitAsset,
  image,
  poses: {
    shouting: yingMeihuaShoutingPose,
    smiling: yingMeihuaSmilingPose,
  },
};
