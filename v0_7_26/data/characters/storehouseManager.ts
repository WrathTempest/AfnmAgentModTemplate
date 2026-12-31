import { Character } from '../../types';
import { starObserversName } from '../locations/locationNames';
// Art prompt: 1woman, 1girl, solo female character, only one person, young adult xianxia sect storehouse manager, full body, natural adult proportions, petite build, fair skin, chin-length dark brown hair with blunt bangs beneath two small horn-shaped blue hair ornaments, cheerful efficient expression, welcoming idle pose with one palm held slightly outward, layered turquoise, sky-blue, and ivory clerk robes, circular silver collar, sea-green sash, key ring and inventory tags at the waist, long skirt, pale slippers
import icon from '../../assets/npc/LeiXinyue.png';
import leiXinyueOfferingPose from '../../assets/npc/LeiXinyue-offering.png';
import leiXinyueSmilingPose from '../../assets/npc/LeiXinyue-smiling.png';
import leiXinyueStartledPose from '../../assets/npc/LeiXinyue-startled.png';
import leiXinyueWorriedPose from '../../assets/npc/LeiXinyue-worried.png';
import portraitAsset from '../../assets/npc/LeiXinyuePortrait.png';

export const storehouseManager: Character = {
  gender: 'female',
  name: 'Lei Xinyue',
  allegiance: starObserversName,
  bio: "The strong willed and meticulous manager of the Star Observer's storehouse in the region south/east of the nine mountain sect.",
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Early',
      shopInteraction: [],
      talkInteraction: [],
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: icon,
  poses: {
    offering: leiXinyueOfferingPose,
    smiling: leiXinyueSmilingPose,
    startled: leiXinyueStartledPose,
    worried: leiXinyueWorriedPose,
  },
};
