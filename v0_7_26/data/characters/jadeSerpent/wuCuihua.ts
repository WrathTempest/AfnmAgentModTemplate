import { Character } from '../../../types/character';
// Art prompt: 1woman, solo female character, only one person, adult Jade Serpent Sect cultivator, full body, natural adult proportions, athletic curving build, warm olive skin, long dark green hair in a high braided style secured with a dark jade hairpin, vivid green eyes, confident watchful expression, relaxed idle pose with one hand resting at her side, layered forest-green, black, and muted gold sect robes, leaf-shaped shoulder panels, jade serpent belt, long split skirt, dark slippers
import image from '../../../assets/npc/wuCuihua.png';
import wuCuihuaOfferingPose from '../../../assets/npc/wuCuihua-offering.png';
import wuCuihuaPointingPose from '../../../assets/npc/wuCuihua-pointing.png';
import wuCuihuaSternPose from '../../../assets/npc/wuCuihua-stern.png';
import { wuCuihuaName } from '../characterNames';
import { jadeSerpentSectName } from '../../locations/locationNames';
import portraitAsset from '../../../assets/npc/wuCuihuaPortrait.png';

export const wuCuihuaMet = 'wuCuihuaMet';

export const wuCuihua: Character = {
  name: wuCuihuaName,
  allegiance: 'Jade Serpent Sect',
  bio: 'Sect Leader of the Jade Serpent. Twelve hundred years inside the sect, the last six hundred of them spent on a private inquiry into the Bloom that has stayed locked behind a single door in the audience hall. She is Bloom-Sealed, the jade traced under the skin of her left arm and shoulder held in arrest by formation work she renews herself, and she has held that seal stable longer than any cultivator on record. The sect calls her the last guard. She accepts the title in public and sets it aside in private.',
  image,
  poses: {
    offering: wuCuihuaOfferingPose,
    pointing: wuCuihuaPointingPose,
    stern: wuCuihuaSternPose,
  },
  portrait: portraitAsset,
  imageScale: 0.85,
  condition: '1',
  gender: 'female',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: jadeSerpentSectName,
        },
      ],
    },
  ],
};
