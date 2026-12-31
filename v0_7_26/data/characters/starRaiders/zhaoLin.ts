import { frostShard } from '../../battleArts/cloud/hoarfrost/frostShard';
import { snapFreeze } from '../../battleArts/cloud/hoarfrost/specials/snapFreeze';
import { disruptingThrow } from '../../battleArts/none/utility/disruptingThrow';
import { whiteout } from '../../battleArts/cloud/finisher/whiteout';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, athletic female, black hair, short hair, flipped hair, amber eyes, gold markings under eyes, fair skin, smirk, oversized wide-brimmed hat, upturned brim, horned hat, navy blue hat, silver filigree, high-collared navy coat, red lining, silver shoulder armor, fitted bodice, wide sash, circular gemstone belt buckle, hanging chains, split skirt, ivory inner panels, black boots, raised hand, palm up, floating blue orb, glowing orb, blue light on fingers, long curling ribbons, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider8.png';
import starRaider8SmilingPose from '../../../assets/npc/starRaider8-smiling.png';
import aggressiveImage from '../../../assets/npc/starRaider8-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider8Portrait.png';

export const zhaoLin: Character = {
  battleLoadout: {
    martial: frostShard,
    special: snapFreeze,
    utility: disruptingThrow,
    finisher: whiteout,
    lifesaving: desperateEvasion,
  },
  name: 'Star Raider 8',
  displayName: 'Zhao Lin',
  gender: 'female',
  image,
  poses: {
    smiling: starRaider8SmilingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1 },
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
            value: Math.floor(getExpectedPlayerPower('pillarCreation', 'Late') * 0.75),
            stat: undefined,
          },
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
