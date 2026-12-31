import { Character } from '../../../types/character';
// Art prompt: 1man, solo male character, only one person, elderly Tianglong Sect elder, full body, natural adult proportions, tall lean build, cool fair lined skin, very long sea-green beard and long sea-green hair tied back with a curved jade hairpin, stern aquamarine eyes, dignified expression, broad composed idle pose with sleeves hanging open, layered deep green, ivory, and antique-gold dragon robes, black shoulder mantle, jade scale belt, long split skirt, dark slippers
import image from '../../../assets/npc/tianglongElder.png';
import tianglongElderExaminingPose from '../../../assets/npc/tianglongElder-examining.png';
import tianglongElderLaughingPose from '../../../assets/npc/tianglongElder-laughing.png';
import tianglongElderOfferingPose from '../../../assets/npc/tianglongElder-offering.png';
import tianglongElderSternPose from '../../../assets/npc/tianglongElder-stern.png';
import { tianglongElderName } from '../characterNames';
import { lumenHollow } from '../../locations/jadeForest/lf/lumenHollow';
import portraitAsset from '../../../assets/npc/tianglongElderPortrait.png';

export const tianglongElder: Character = {
  name: tianglongElderName,
  displayName: 'Elder Lu',
  allegiance: 'Tianglong',
  bio: 'The elder of the Tianglong, the hermit tribe that holds the ruined seat of the old Jade Serpent at Lumen Hollow. Her skin shows jade along the hands and forearms, across the collarbones, up the side of her neck to the jaw. Her speech moves at the pace of someone listening for something behind the words, and the thread of it drifts away from her every few minutes. Centuries of soul integration have eaten through her at the slow rate the Tianglong discipline allows, and she is the youngest and clearest of the few still walking the halls of Lumen Hollow.',
  image,
  poses: {
    examining: tianglongElderExaminingPose,
    laughing: tianglongElderLaughingPose,
    offering: tianglongElderOfferingPose,
    stern: tianglongElderSternPose,
  },
  portrait: portraitAsset,
  imageScale: 0.85,
  condition: '1',
  gender: 'female',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: lumenHollow.name,
        },
      ],
    },
  ],
};
