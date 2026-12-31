import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, elderly xianxia cultivator, full body, natural elderly proportions, fair lined skin, piercing blue eyes, extremely long white eyebrows, swept-back white hair and long forked white beard, standing facing slightly right, grounded conversational idle pose with the right hand raised beside the shoulder and the left hand resting near the sash, long deep-cobalt cross-collar robe with pale blue inner panels, broad black-and-gold embroidered shoulder mantle, enormous dark-blue sleeves, antique-gold belt plaques, several brown gourds and talisman cases hanging at the waist, pale lower robe and dark shoes
import image from '../../assets/npc/eccentricLong.png';
import eccentricLongHushingPose from '../../assets/npc/eccentricLong-hushing.png';
import eccentricLongLaughingPose from '../../assets/npc/eccentricLong-laughing.png';
import eccentricLongOfferingPose from '../../assets/npc/eccentricLong-offering.png';
import eccentricLongPointingPose from '../../assets/npc/eccentricLong-pointing.png';
import eccentricLongShoutingPose from '../../assets/npc/eccentricLong-shouting.png';
import eccentricLongSmilingPose from '../../assets/npc/eccentricLong-smiling.png';
import eccentricLongThoughtfulPose from '../../assets/npc/eccentricLong-thoughtful.png';
import eccentricLongWearyPose from '../../assets/npc/eccentricLong-weary.png';
import portrait from '../../assets/npc/eccentricLongPortrait.png';
import { longTrialTwo } from '../encounters/encounterFlags';

export const eccentricLong: Character = {
  gender: 'male',
  name: 'Eccentric Long',
  allegiance: undefined,
  bio: '',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: `${longTrialTwo} == 1`,
      realm: 'lifeFlourishing',
      realmProgress: 'Middle',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  image: image,
  poses: {
    hushing: eccentricLongHushingPose,
    laughing: eccentricLongLaughingPose,
    offering: eccentricLongOfferingPose,
    pointing: eccentricLongPointingPose,
    shouting: eccentricLongShoutingPose,
    smiling: eccentricLongSmilingPose,
    thoughtful: eccentricLongThoughtfulPose,
    weary: eccentricLongWearyPose,
  },
  portrait: portrait,
};
