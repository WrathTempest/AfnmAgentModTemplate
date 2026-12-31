import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, middle-aged xianxia underworld patriarch, full body, natural adult proportions, broad heavy build, warm fair skin, narrow stern eyes, long vivid red hair pulled into a high topknot secured with a bronze hairpin, very long red moustache and forked beard, standing facing slightly right, grounded assessing idle pose with both arms hanging naturally, elaborate dark vermilion cross-collar robe covered in muted gold curling embroidery, raised red-and-gold shoulder guards, broad dark leather belt with several large bronze plaques and hanging medicine cases, long red front panel, black inner trousers and dark cloth shoes
import image from '../../assets/npc/baotuMa.png';
import baotuMaAngryPose from '../../assets/npc/baotuMa-angry.png';
import baotuMaPointingPose from '../../assets/npc/baotuMa-pointing.png';
import baotuMaShruggingPose from '../../assets/npc/baotuMa-shrugging.png';
import baotuMaWearyPose from '../../assets/npc/baotuMa-weary.png';
import { shenHendaCityName } from '../locations/locationNames';
import { baotuMaName } from './characterNames';
import portraitAsset from '../../assets/npc/baotuMaPortrait.png';

export const baotuMa: Character = {
  gender: 'male',
  name: baotuMaName,
  allegiance: 'Lianjin Shu',
  bio: 'The father of Aei Ma, a tough, grizzled boss of the drug organisation Lianjin Shu. Has been working with Mei Chenmai and the Shadow Cloak for many years, furthering their goals of raising realm of the commoner folk to a point that they can threaten the iron grip the nobles have on the world.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Late',
      stats: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: shenHendaCityName,
        },
      ],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image,
  poses: {
    angry: baotuMaAngryPose,
    pointing: baotuMaPointingPose,
    shrugging: baotuMaShruggingPose,
    weary: baotuMaWearyPose,
  },
};
