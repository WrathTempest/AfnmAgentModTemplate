import { Character } from '../../types/character';

// Placeholder art (reuses an existing NPC portrait) until bespoke Jian Su art exists.
// Art prompt: 1man, solo male character, only one person, adult xianxia high-ranking sword cultivator, full body, natural adult proportions, tall lean build, cool fair skin, long ice-blue hair gathered into a high ponytail secured with a gold hairpin, piercing blue eyes, distant composed expression, commanding idle pose with one hand resting behind his back, elaborate cobalt, ivory, and antique-gold robes, crescent pauldrons, layered armored waist panels, blue silk cape strips, dark boots, restrained circular sword-aura ornaments behind him
import image from '../../assets/npc/JianSu.png';
import jianSuAngryPose from '../../assets/npc/JianSu-angry.png';
import jianSuShoutingPose from '../../assets/npc/JianSu-shouting.png';
import jianSuSmilingPose from '../../assets/npc/JianSu-smiling.png';
import jianSuWorriedPose from '../../assets/npc/JianSu-worried.png';
import portraitAsset from '../../assets/npc/JianSuPortrait.png';

export const jianSuName = 'Jian Su';

export const jianSu: Character = {
  gender: 'male',
  name: jianSuName,
  allegiance: undefined,
  bio: 'A formation scholar of the Blossom Empire era, drawn to the Yanshi Yun islands to read what the ninth realm left behind. The life he made at his Life Flourishing breakthrough took the form of resonant crystal. He died there beside three rivals, the four souls fused into the shard in Shard Hollow.',
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: jianSuAngryPose,
    shouting: jianSuShoutingPose,
    smiling: jianSuSmilingPose,
    worried: jianSuWorriedPose,
  },
  portrait: portraitAsset,
};
