import { advancingPalm } from '../../battleArts/fist/warCadence/advancingPalm';
import { guardBreakingFist } from '../../battleArts/fist/warCadence/specials/guardBreakingFist';
import { soaringLeap } from '../../battleArts/none/utility/soaringLeap';
import { goldenBeastDescent } from '../../battleArts/fist/finisher/goldenBeastDescent';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, slender, silver hair, long wavy hair, violet eyes, pale skin, aloof expression, oversized wide-brimmed hat, curled hat brim, plum purple hat, gold filigree, crescent hat ornament, plum purple long robe, ivory inner robe, high collar, gold shoulder armor, flared sleeves, wide black sash, round gemstone buckle, long embroidered coat panels, curling gold ribbons, braided cords, dangling metal charms, black boots, raised hand, open palm, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider2.png';
import starRaider2SternPose from '../../../assets/npc/starRaider2-stern.png';
import starRaider2WorriedPose from '../../../assets/npc/starRaider2-worried.png';
import aggressiveImage from '../../../assets/npc/starRaider2-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider2Portrait.png';

export const liWei: Character = {
  battleLoadout: {
    martial: advancingPalm,
    special: guardBreakingFist,
    utility: soaringLeap,
    finisher: goldenBeastDescent,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 2',
  displayName: 'Li Wei',
  gender: 'female',
  image,
  poses: {
    stern: starRaider2SternPose,
    worried: starRaider2WorriedPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.1266 },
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
            value: Math.floor(getExpectedPlayerPower('pillarCreation', 'Late') * 1.2),
            stat: undefined,
          },
          damageType: 'disruption',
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
