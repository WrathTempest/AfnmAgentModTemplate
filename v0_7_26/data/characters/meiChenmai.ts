import { Character } from '../../types/character';

// Art prompt: 1woman, solo female character, only one person, adult xianxia auction-house mistress, full body, natural adult proportions, tall elegant build, warm porcelain skin, long dark auburn hair in an elaborate high court updo with a gold-and-coral phoenix comb, sharp red-brown eyes, composed commanding expression, regal idle pose with one hand resting lightly over the other, layered coral-red, warm cream, and antique-gold brocade gown, cloud embroidery, structured shoulder panels, long full skirt, red slippers
import image from '../../assets/npc/meiChenmai.png';
import meiChenmaiOfferingPose from '../../assets/npc/meiChenmai-offering.png';
import meiChenmaiSmilingPose from '../../assets/npc/meiChenmai-smiling.png';
import meiChenmaiSmugPose from '../../assets/npc/meiChenmai-smug.png';
import meiChenmaiSternPose from '../../assets/npc/meiChenmai-stern.png';
import meiChenmaiThoughtfulPose from '../../assets/npc/meiChenmai-thoughtful.png';
import { shenHendaCityName } from '../locations/locationNames';
import portraitAsset from '../../assets/npc/meiChenmaiPortrait.png';

export const meiChenmai: Character = {
  gender: 'female',
  name: 'Mei Chenmai',
  allegiance: 'Chenmai Auction',
  bio: 'An ambitious and powerful woman, inheritor to the unfathomably wealthy Chenmai Auction. Though she plays little public role in politics, secretly she heads up and operates the Shadow Cloak rebel group, looking to weaken the hold the noble families have on the city and the realm.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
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
    offering: meiChenmaiOfferingPose,
    smiling: meiChenmaiSmilingPose,
    smug: meiChenmaiSmugPose,
    stern: meiChenmaiSternPose,
    thoughtful: meiChenmaiThoughtfulPose,
  },
};
