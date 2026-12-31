import { Character } from '../../types/character';

// Placeholder art (reuses an existing NPC portrait) until bespoke Wei Luan art exists.
// Art prompt: 1woman, solo female character, only one person, adult xianxia imperial oracle, full body, natural adult proportions, tall stately build, cool pale skin, extremely long white hair loosely tied back with a gold-and-jade hair comb, violet eyes, remote solemn expression, formal symmetrical idle pose with hands resting inside wide sleeves, layered royal purple, ivory, and antique-gold ceremonial robes, sun-disc collar, long divided skirt, gold slippers, restrained circular halo ornament behind her head
import image from '../../assets/npc/WeiLuan.png';
import weiLuanAngryPose from '../../assets/npc/WeiLuan-angry.png';
import weiLuanShoutingPose from '../../assets/npc/WeiLuan-shouting.png';
import weiLuanWorriedPose from '../../assets/npc/WeiLuan-worried.png';
import portraitAsset from '../../assets/npc/WeiLuanPortrait.png';

export const weiLuanName = 'Wei Luan';

export const weiLuan: Character = {
  gender: 'female',
  name: weiLuanName,
  allegiance: undefined,
  bio: 'A cultivator of the Blossom Empire era who worked living thread, sent by a trade house to plunder the ruins of the Yanshi Yun islands. The life she made at her Life Flourishing breakthrough took the form of woven figures. She died there beside three rivals, the four souls fused into the shard in Shard Hollow.',
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: weiLuanAngryPose,
    shouting: weiLuanShoutingPose,
    worried: weiLuanWorriedPose,
  },
  portrait: portraitAsset,
};
