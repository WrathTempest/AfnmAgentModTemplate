import { gatheringSquall } from '../../battleArts/cloud/stormCanopy/gatheringSquall';
import { chainLightning } from '../../battleArts/cloud/stormCanopy/specials/chainLightning';
import { disruptingThrow } from '../../battleArts/none/utility/disruptingThrow';
import { thunderhead } from '../../battleArts/cloud/finisher/thunderhead';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, lean build, black hair, wavy hair, chin-length hair, fair skin, composed expression, goggles, round lenses, glowing blue lenses, pointed hood, navy blue hooded robe, cobalt blue lining, ivory inner robe, high collar, silver trim, layered silver pauldrons, circular chest clasp, wide leather belt, round belt buckle, hanging chains, armored bracers, split robe, dark trousers, armored boots, holding short sword, sword held across waist, holding keys, large key ring, trailing cloth, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider1.png';
import starRaider1PointingPose from '../../../assets/npc/starRaider1-pointing.png';
import starRaider1ShoutingPose from '../../../assets/npc/starRaider1-shouting.png';
import starRaider1SmilingPose from '../../../assets/npc/starRaider1-smiling.png';
import aggressiveImage from '../../../assets/npc/starRaider1-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider1Portrait.png';

export const xiuYing: Character = {
  battleLoadout: {
    martial: gatheringSquall,
    special: chainLightning,
    utility: disruptingThrow,
    finisher: thunderhead,
    lifesaving: desperateEvasion,
  },
  name: 'Star Raider 1',
  displayName: 'Xiu Ying',
  gender: 'male',
  image,
  poses: {
    pointing: starRaider1PointingPose,
    shouting: starRaider1ShoutingPose,
    smiling: starRaider1SmilingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.0713 },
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
