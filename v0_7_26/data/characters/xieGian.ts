import { Character } from '../../types/character';

// Art prompt: 1man, solo male character, only one person, adult xianxia clan patriarch, full body, natural adult proportions, tall solid build, very long black hair and trimmed beard, arrogant expression, cruel expression, evil man, gold hair ornament, stern calculating eyes, formal idle pose with one hand holding a carved wooden command token, layered white, charcoal-blue, and brown court robes, patterned shoulder mantle, wide bronze belt, flowing sleeves, cloth boots
import image from '../../assets/npc/xieGian.png';
import xieGianShoutingPose from '../../assets/npc/xieGian-shouting.png';
import xieGianSternPose from '../../assets/npc/xieGian-stern.png';
import { shenHendaCityName } from '../locations/locationNames';
import portraitAsset from '../../assets/npc/xieGianPortrait.png';

export const xieGian: Character = {
  gender: 'male',
  name: 'Xie Gian',
  allegiance: 'Noble Gian',
  bio: 'An ambitious and scheming man at the very top of the Noble house of Gian. Father to Lingxi Gian, Shiao Gian, and Lu Gian, he uses his children as tools to further his own political ambitions. Evil, cruel, and manipulative, he is not above using any means to achieve his ends.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      realm: 'lifeFlourishing',
      realmProgress: 'Early',
      condition: '1',
      stats: [],
      encounters: [],
      locations: [
        {
          condition: '1',
          kind: 'static',
          location: shenHendaCityName,
        },
      ],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    shouting: xieGianShoutingPose,
    stern: xieGianSternPose,
  },
};
