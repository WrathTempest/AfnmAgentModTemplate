import { nourishingPetals } from '../../battleArts/blossom/bloomSap/nourishingPetals';
import { fullBloom } from '../../battleArts/blossom/bloomSap/specials/fullBloom';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { returningSpring } from '../../battleArts/blossom/finisher/returningSpring';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, athletic female, black hair, bob cut, side-swept bangs, green eyes, olive skin, determined expression, hood up, jade green hooded robe, ivory inner dress, crossed bodice, silver shoulder armor, layered hip armor, silver wrist guards, wide dark green belt, circular jade clasp, floor-length split skirt, embroidered hem, black boots, dual wielding, ring blade, circular blades, engraved silver rings, weapon in each hand, curling green ribbons, flowing cape, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider4.png';
import starRaider4SmilingPose from '../../../assets/npc/starRaider4-smiling.png';
import starRaider4StartledPose from '../../../assets/npc/starRaider4-startled.png';
import starRaider4ThoughtfulPose from '../../../assets/npc/starRaider4-thoughtful.png';
import aggressiveImage from '../../../assets/npc/starRaider4-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider4Portrait.png';

export const zhangMei: Character = {
  battleLoadout: {
    martial: nourishingPetals,
    special: fullBloom,
    utility: fieldDressing,
    finisher: returningSpring,
    lifesaving: desperateEvasion,
  },
  name: 'Star Raider 4',
  displayName: 'Zhang Mei',
  gender: 'female',
  image,
  poses: {
    smiling: starRaider4SmilingPose,
    startled: starRaider4StartledPose,
    thoughtful: starRaider4ThoughtfulPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.0799 },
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
      onRoundStartEffects: [
        {
          kind: 'barrier',
          amount: {
            value: Math.floor(
              getExpectedPlayerPower('pillarCreation', 'Late') *
                getVitalityMultiplier('pillarCreation', 'Late') *
                0.8,
            ),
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
