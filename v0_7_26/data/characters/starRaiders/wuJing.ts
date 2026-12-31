import { sporeBearingThorn } from '../../battleArts/blossom/graveMulch/sporeBearingThorn';
import { blightColony } from '../../battleArts/blossom/graveMulch/specials/blightColony';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { spreadingHost } from '../../battleArts/blossom/finisher/spreadingHost';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, slender, black hair, bob cut, swept bangs, golden eyes, pale skin, calm expression, triangular hood, violet hooded gown, ivory hood lining, gold embroidered hood border, high collar, broad layered shoulder mantle, gold filigree, linked gold chest chains, puff sleeves, narrow waist, wide purple belt, round gold medallion, braided rope belt, floor-length gown, ivory skirt panels, embroidered central panel, scalloped hem, black shoes, arms at sides, open hands, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider10.png';
import starRaider10ExaminingPose from '../../../assets/npc/starRaider10-examining.png';
import aggressiveImage from '../../../assets/npc/starRaider10-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider10Portrait.png';

export const wuJing: Character = {
  battleLoadout: {
    martial: sporeBearingThorn,
    special: blightColony,
    utility: cleansingBreath,
    finisher: spreadingHost,
    lifesaving: desperateEvasion,
  },
  name: 'Star Raider 10',
  displayName: 'Wu Jing',
  gender: 'female',
  image,
  poses: {
    examining: starRaider10ExaminingPose,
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
