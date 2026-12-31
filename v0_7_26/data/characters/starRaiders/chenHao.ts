import { nourishingPetals } from '../../battleArts/blossom/bloomSap/nourishingPetals';
import { seedbed } from '../../battleArts/blossom/bloomSap/specials/seedbed';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { returningSpring } from '../../battleArts/blossom/finisher/returningSpring';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, athletic female, black hair, bob cut, curled hair ends, side-swept bangs, golden eyes, fair skin, confident expression, teal sleeveless robe, fitted bodice, high collar, gold chest chain, circular gold ornaments, layered gold shoulder guards, short cape, coral red lining, wide dark teal belt, large round belt clasp, hanging chain, ivory skirt panels, gold embroidery, black wrist cuffs, black boots, holding rope dart, braided golden cord, long looping cord, crescent blade, cord curling around body, flowing ribbons, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider6.png';
import starRaider6SmilingPose from '../../../assets/npc/starRaider6-smiling.png';
import aggressiveImage from '../../../assets/npc/starRaider6-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider6Portrait.png';

export const chenHao: Character = {
  battleLoadout: {
    martial: nourishingPetals,
    special: seedbed,
    utility: cleansingBreath,
    finisher: returningSpring,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 6',
  displayName: 'Chen Hao',
  gender: 'female',
  image,
  poses: {
    smiling: starRaider6SmilingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.072 },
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
          kind: 'heal',
          amount: {
            value: 0.1,
            stat: 'maxhp',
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
