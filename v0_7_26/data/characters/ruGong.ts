import { Character } from '../../types';

// Art prompt: 1man, solo male character, only one person, middle-aged xianxia warlord progenitor, full body, natural adult proportions, enormous muscular build, deep bronze skin, long dark auburn hair beneath a battered iron helmet, thick beard, fierce open-mouthed grin, dominant idle stance with arms spread slightly away from his body, dark brown and burnished-gold lamellar armor over a bare scarred chest, fur-edged pauldrons, broad circular belt plate, heavy bracers, armored boots
import image from '../../assets/npc/ruGong.png';
import ruGongExaminingPose from '../../assets/npc/ruGong-examining.png';
import ruGongShoutingPose from '../../assets/npc/ruGong-shouting.png';
import ruGongShruggingPose from '../../assets/npc/ruGong-shrugging.png';
import ruGongSmilingPose from '../../assets/npc/ruGong-smiling.png';
import ruGongWearyPose from '../../assets/npc/ruGong-weary.png';
import portrait from '../../assets/npc/ruGongPortrait.png';

export const ruGong: Character = {
  gender: 'male',
  name: 'Ru Gong',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  portrait: portrait,
  image: image,
  poses: {
    examining: ruGongExaminingPose,
    shouting: ruGongShoutingPose,
    shrugging: ruGongShruggingPose,
    smiling: ruGongSmilingPose,
    weary: ruGongWearyPose,
  },
};
