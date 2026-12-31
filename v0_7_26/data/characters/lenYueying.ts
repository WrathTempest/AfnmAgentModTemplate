import { Character } from '../../types';

// Art prompt: 1man, 1boy, solo male character, only one person, young adult xianxia moon cultivator, full body, natural adult proportions, tall lean build, cool light skin, long black hair tied in a high topknot, silver-grey eyes, intense guarded expression, quiet idle pose with one hand loosely cupped near his waist, layered white, smoke-grey, and muted gold robes, crescent-patterned shoulder armor, pale scarf, divided coat tails, dark trousers, white cloth boots
import image from '../../assets/npc/lenYueying.png';
import lenYueyingPointingPose from '../../assets/npc/lenYueying-pointing.png';
import lenYueyingSadPose from '../../assets/npc/lenYueying-sad.png';
import lenYueyingShruggingPose from '../../assets/npc/lenYueying-shrugging.png';
import lenYueyingSmilingPose from '../../assets/npc/lenYueying-smiling.png';
import lenYueyingSmugPose from '../../assets/npc/lenYueying-smug.png';
import lenYueyingSternPose from '../../assets/npc/lenYueying-stern.png';
import lenYueyingWearyPose from '../../assets/npc/lenYueying-weary.png';
import lenYueyingWorriedPose from '../../assets/npc/lenYueying-worried.png';
import portrait from '../../assets/npc/lenYueyingPortrait.png';

export const lenYueying: Character = {
  gender: 'male',
  name: 'Len Yueying',
  allegiance: undefined,
  bio: '',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Middle',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait,
  image,
  poses: {
    pointing: lenYueyingPointingPose,
    sad: lenYueyingSadPose,
    shrugging: lenYueyingShruggingPose,
    smiling: lenYueyingSmilingPose,
    smug: lenYueyingSmugPose,
    stern: lenYueyingSternPose,
    weary: lenYueyingWearyPose,
    worried: lenYueyingWorriedPose,
  },
};
