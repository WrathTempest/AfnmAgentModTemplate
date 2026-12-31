import icon from '../../../assets/npc/azureDragonSectCultivatorMV.png';
import azureDragonSectCultivatorMVBowingPose from '../../../assets/npc/azureDragonSectCultivatorMV-bowing.png';
import azureDragonSectCultivatorMVLaughingPose from '../../../assets/npc/azureDragonSectCultivatorMV-laughing.png';
import azureDragonSectCultivatorMVOfferingPose from '../../../assets/npc/azureDragonSectCultivatorMV-offering.png';
import azureDragonSectCultivatorMVSmilingPose from '../../../assets/npc/azureDragonSectCultivatorMV-smiling.png';
import azureDragonSectCultivatorMVWearyPose from '../../../assets/npc/azureDragonSectCultivatorMV-weary.png';
import hitImageAsset from '../../../assets/npc/azureDragonSectCultivatorMV-hit.png';
import offensiveImageAsset from '../../../assets/npc/azureDragonSectCultivatorMV-offensive.png';
import { Character } from '../../../types/character';
import portraitAsset from '../../../assets/npc/azureDragonSectCultivatorMVPortrait.png';

const characterName = 'azureDragonSectCultivatorMV';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, swept-back hair, metal hair clasp, gray trousers, pale boots, bare left arm at side, chinese clothes, asymmetric outfit, one sleeve missing, one armed fighting robe, coiling dragon tattoo on arm, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
export const azureDragonDiscipleMale: Character = {
  gender: 'male',
  name: characterName,
  displayName: 'Outer Disciple',
  allegiance: 'Azure Dragon',
  bio: 'A male disciple of the Azure Dragon Sect.',
  condition: '1',
  definitions: [],
  image: icon,
  poses: {
    bowing: azureDragonSectCultivatorMVBowingPose,
    laughing: azureDragonSectCultivatorMVLaughingPose,
    offering: azureDragonSectCultivatorMVOfferingPose,
    smiling: azureDragonSectCultivatorMVSmilingPose,
    weary: azureDragonSectCultivatorMVWearyPose,
  },
  portrait: portraitAsset,

  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
};
