import { Character } from '../../types/character';

// Art prompt: 1woman, 1girl, female character, solo, only one person, young adult xianxia ruin explorer, full body, natural adult proportions, petite build, warm fair skin, bright turquoise eyes, cheerful curious smile, sandy-blonde hair in a large loose high bun with thick curled side locks, teal goggles resting across the hair, standing facing slightly right, lively grounded idle pose with both forearms raised and open palms, fitted tan sleeveless travel tunic, small turquoise neck scarf, dark brown shorts, enormous shaggy grey-brown feathered or furred sleeves hanging from the upper arms, broad leather utility belt with bronze buckles and small pouches, strapped knee guards, bare lower legs and brown sandals
import image from '../../assets/npc/diaoShu.png';
import diaoShuExaminingPose from '../../assets/npc/diaoShu-examining.png';
import diaoShuLaughingPose from '../../assets/npc/diaoShu-laughing.png';
import diaoShuPointingPose from '../../assets/npc/diaoShu-pointing.png';
import diaoShuSmilingPose from '../../assets/npc/diaoShu-smiling.png';
import diaoShuStartledPose from '../../assets/npc/diaoShu-startled.png';
import diaoShuThoughtfulPose from '../../assets/npc/diaoShu-thoughtful.png';
import { researchCampName, witheredBloomRuinName } from '../locations/locationNames';
import { diaoShuName } from './characterNames';
import portraitAsset from '../../assets/npc/diaoShuPortrait.png';
import { diaoShuMovesToWitheredBloomRuin, tapestryTranslated } from '../quests/questFlags';

export const diaoShu: Character = {
  gender: 'female',
  name: diaoShuName,
  allegiance: undefined,
  bio: '',
  condition: '1',
  locationOverrides: [
    {
      condition: `${diaoShuMovesToWitheredBloomRuin} == 1 && ${tapestryTranslated} == 0`,
      location: witheredBloomRuinName,
    },
  ],
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: researchCampName,
        },
      ],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    examining: diaoShuExaminingPose,
    laughing: diaoShuLaughingPose,
    pointing: diaoShuPointingPose,
    smiling: diaoShuSmilingPose,
    startled: diaoShuStartledPose,
    thoughtful: diaoShuThoughtfulPose,
  },
};
