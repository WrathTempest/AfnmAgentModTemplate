import { guidingSword } from '../../battleArts/weapon/edgeDirectives/guidingSword';
import { whirlingArray } from '../../battleArts/weapon/edgeDirectives/specials/whirlingArray';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { dominionOfSteel } from '../../battleArts/weapon/finisher/dominionOfSteel';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, athletic male, tousled black hair, chin-length hair, red eyes, tan skin, stern expression, hood up, crimson hooded robe, tall flared collar, black inner robe, bronze trim, angular pauldrons, layered shoulder armor, circular chest medallion, chain across chest, broad leather belt, circular bronze buckle, armored forearms, tattered layered skirt panels, black trousers, heavy boots, clenched fist, holding curved sword, broad hooked blade, sword pointing down, ragged cloak, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider3.png';
import starRaider3SmilingPose from '../../../assets/npc/starRaider3-smiling.png';
import starRaider3WorriedPose from '../../../assets/npc/starRaider3-worried.png';
import aggressiveImage from '../../../assets/npc/starRaider3-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider3Portrait.png';

export const wangJun: Character = {
  battleLoadout: {
    martial: guidingSword,
    special: whirlingArray,
    utility: fieldDressing,
    finisher: dominionOfSteel,
    lifesaving: desperateEvasion,
  },
  name: 'Star Raider 3',
  displayName: 'Wang Jun',
  gender: 'male',
  image,
  poses: {
    smiling: starRaider3SmilingPose,
    worried: starRaider3WorriedPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.1295 },
  portrait: portraitAsset,
  allegiance: '',
  bio: '',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      condition: '1',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  followInteraction: {
    formParty: [],
    duration: 0,
    buff: {
      afterTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: Math.floor(getExpectedPlayerPower('pillarCreation', 'Late') * 0.6),
            stat: undefined,
          },
          damageType: 'corrupt',
        },
      ],
      canStack: false,
      stats: undefined,
      stacks: 1,
    },
    cooldown: 0,
    dissolveParty: [],
  },
};
