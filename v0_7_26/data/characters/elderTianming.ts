import { Character } from '../../types/character';

// Art prompt: 1male creature, solo nonhuman character, only one subject, ancient sentient ratascar cultivator, compact but naturally proportioned ratlike body, thick grey-brown fur, large pale horned skull mask with glowing red eye sockets, heavy pack and prayer bundles across the back, patient crouched idle stance, layered slate and brown travel cloth, talisman cords, clawed hands and feet, restrained shadow wisps
import image from '../../assets/npc/firstElder.png';
import firstElderAngryPose from '../../assets/npc/firstElder-angry.png';
import firstElderLaughingPose from '../../assets/npc/firstElder-laughing.png';
import firstElderOfferingPose from '../../assets/npc/firstElder-offering.png';
import firstElderPointingPose from '../../assets/npc/firstElder-pointing.png';
import firstElderSadPose from '../../assets/npc/firstElder-sad.png';
import firstElderSeriousPose from '../../assets/npc/firstElder-serious.png';
import firstElderShoutingPose from '../../assets/npc/firstElder-shouting.png';
import firstElderSmilingPose from '../../assets/npc/firstElder-smiling.png';
import firstElderStartledPose from '../../assets/npc/firstElder-startled.png';
import firstElderSternPose from '../../assets/npc/firstElder-stern.png';
import firstElderThoughtfulPose from '../../assets/npc/firstElder-thoughtful.png';
import firstElderWearyPose from '../../assets/npc/firstElder-weary.png';
import portrait from '../../assets/npc/firstElderPortrait.png';

export const elderTianmingName = 'Elder Tianming';

export const elderTianming: Character = {
  gender: 'male',
  name: elderTianmingName,
  allegiance: 'Jade Serpent Sect',
  bio: 'A mysterious elder of the Jade Serpent Sect who has mastered the art of complete qi suppression. His true cultivation level is unknown, but his presence suggests immense power deliberately concealed. He appears as a neutral mediator in conflicts that could shape the fate of the cultivation world.',
  image: image,
  poses: {
    angry: firstElderAngryPose,
    laughing: firstElderLaughingPose,
    offering: firstElderOfferingPose,
    pointing: firstElderPointingPose,
    sad: firstElderSadPose,
    serious: firstElderSeriousPose,
    shouting: firstElderShoutingPose,
    smiling: firstElderSmilingPose,
    startled: firstElderStartledPose,
    stern: firstElderSternPose,
    thoughtful: firstElderThoughtfulPose,
    weary: firstElderWearyPose,
  },
  portrait: portrait,

  condition: '0', // This character only appears in specific quest events

  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'soulAscension', // Extremely high but deliberately hidden
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      shopInteraction: [],
      encounters: [],
      locations: [],
    },
  ],
};
