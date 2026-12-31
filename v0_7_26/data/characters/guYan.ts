import { Character } from '../../types/character';

// Placeholder art (reuses an existing NPC portrait) until bespoke Gu Yan art exists.
// Art prompt: 1man, solo male character, only one person, young adult xianxia earth cultivator, full body, natural adult proportions, athletic build, sun-warmed skin, long dark brown hair tied in a high knot with a bronze hairpin, amber eyes, composed confident expression, open idle pose with one palm turned upward, layered sandstone, cream, and ochre cultivation robes, circular bronze shoulder discs, wide red-brown belt, hanging talisman strips, sturdy cloth boots, restrained earthen halo arcs behind him
import image from '../../assets/npc/GuYan.png';
import guYanShoutingPose from '../../assets/npc/GuYan-shouting.png';
import guYanWorriedPose from '../../assets/npc/GuYan-worried.png';
import portraitAsset from '../../assets/npc/GuYanPortrait.png';

export const guYanName = 'Gu Yan';

export const guYan: Character = {
  gender: 'male',
  name: guYanName,
  allegiance: undefined,
  bio: 'A martial cultivator of the Blossom Empire era, sent by his clan to the Yanshi Yun islands and the only one of the four who argued for leaving the ruins alone. The life he made at his Life Flourishing breakthrough took the form of floating stone. He died there beside three rivals, the four souls fused into the shard in Shard Hollow.',
  condition: '0',
  definitions: [],
  image,
  poses: {
    shouting: guYanShoutingPose,
    worried: guYanWorriedPose,
  },
  portrait: portraitAsset,
};
