import { Character } from '../../types/character';

// Placeholder art (reuses an existing NPC portrait) until bespoke Lan Pei art exists.
// Art prompt: 1woman, solo female character, only one person, young adult xianxia temple cultivator, full body, natural adult proportions, slender build, light-medium skin, very long black hair flowing from a high knot held by a gold hair clasp, calm dark eyes, solemn meditative expression, centered idle pose with palms pressed gently together at chest level, layered black, sand-gold, and ivory ritual robes, round prayer medallions, narrow gold sash, split outer panels, dark slippers
import image from '../../assets/npc/LanPei.png';
import lanPeiAngryPose from '../../assets/npc/LanPei-angry.png';
import lanPeiBlushingPose from '../../assets/npc/LanPei-blushing.png';
import lanPeiShruggingPose from '../../assets/npc/LanPei-shrugging.png';
import lanPeiWorriedPose from '../../assets/npc/LanPei-worried.png';
import portraitAsset from '../../assets/npc/LanPeiPortrait.png';

export const lanPeiName = 'Lan Pei';

export const lanPei: Character = {
  gender: 'female',
  name: lanPeiName,
  allegiance: undefined,
  bio: "An ambitious cultivator of the Blossom Empire era who rebuilt the islands' lost six-winged people from a fragment of a scroll. The life she made at her Life Flourishing breakthrough took the form of six-winged beasts. She died on the Yanshi Yun islands beside three rivals, the four souls fused into the shard in Shard Hollow.",
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: lanPeiAngryPose,
    blushing: lanPeiBlushingPose,
    shrugging: lanPeiShruggingPose,
    worried: lanPeiWorriedPose,
  },
  portrait: portraitAsset,
};
