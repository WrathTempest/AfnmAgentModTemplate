import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, elderly xianxia scholar, full body, natural elderly proportions, fair lined skin, white eyebrows, long white moustache and beard, small round spectacles with orange lenses, dark-blue official cap fitted with stacked bronze instruments and an upright instrument bracket, standing facing slightly right, formal grounded idle pose with both hands hidden inside enormous pale sleeves at chest height, layered pale-blue and white scholar robes, dark navy sleeveless outer coat, red cord fasteners, bronze shoulder plates and circular waist ornaments, long pale skirt panels and dark cloth shoes
import image from '../../assets/npc/scholarLingzhi.png';
import scholarLingzhiBowingPose from '../../assets/npc/scholarLingzhi-bowing.png';
import scholarLingzhiExaminingPose from '../../assets/npc/scholarLingzhi-examining.png';
import scholarLingzhiOfferingPose from '../../assets/npc/scholarLingzhi-offering.png';
import scholarLingzhiPointingPose from '../../assets/npc/scholarLingzhi-pointing.png';
import scholarLingzhiSmilingPose from '../../assets/npc/scholarLingzhi-smiling.png';
import scholarLingzhiStartledPose from '../../assets/npc/scholarLingzhi-startled.png';
import scholarLingzhiSternPose from '../../assets/npc/scholarLingzhi-stern.png';
import scholarLingzhiThoughtfulPose from '../../assets/npc/scholarLingzhi-thoughtful.png';
import { upperArchivesUnlocked } from '../quests/questFlags';
import { shenTianCourtName } from '../locations/locationNames';
import portraitAsset from '../../assets/npc/scholarLingzhiPortrait.png';

export const lingzhiScholar: Character = {
  gender: 'male',
  name: 'Scholar Lingzhi',
  allegiance: 'Court Archives',
  bio: 'An elderly male cultivator. Known for his slyness, and his tests he holds across the realm.',
  condition: upperArchivesUnlocked,
  definitions: [
    {
      kind: 'neutral',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      encounters: [],
      condition: '1',
      stats: [],
      locations: [
        {
          kind: 'static',
          location: shenTianCourtName,
          condition: '1',
        },
      ],
    },
  ],
  image: image,
  poses: {
    bowing: scholarLingzhiBowingPose,
    examining: scholarLingzhiExaminingPose,
    offering: scholarLingzhiOfferingPose,
    pointing: scholarLingzhiPointingPose,
    smiling: scholarLingzhiSmilingPose,
    startled: scholarLingzhiStartledPose,
    stern: scholarLingzhiSternPose,
    thoughtful: scholarLingzhiThoughtfulPose,
  },
  portrait: portraitAsset,
};
