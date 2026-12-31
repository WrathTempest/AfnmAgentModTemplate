import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, deep triangular hood, long medium gray robe, silver brooch, angular shoulder plates, round belt seals, wide sleeves, gloves, split robe hem, gray boots, holding knife, hooked ritual knife, knife in left hand, blade pointing down, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/demonicCultivator3.png';
import demonicCultivator3SternPose from '../../../assets/npc/demonicCultivator3-stern.png';
import demonicCultivator3WorriedPose from '../../../assets/npc/demonicCultivator3-worried.png';
import portrait from '../../../assets/npc/demonicCultivator3Portrait.png';

import offensiveImage from '../../../assets/npc/demonicCultivator3-offensive.png';
import hitImage from '../../../assets/npc/demonicCultivator3-hit.png';

export const demonicAdeptCharacter: Character = {
  gender: 'neutral',
  name: 'Demonic Adept',
  bio: 'A cultivator who has turned to arts that corrupt the soul, all in the desperate pursuit of power. The resulting internal damage has driven them mad, and they are willing to sacrifice anything to sate the unquenchable lust for advancement that rages within.',
  allegiance: undefined,
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'enemy',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      attackEvent: [],
      encounters: [],
      locations: [],
    },
  ],
  image: image,
  poses: {
    stern: demonicCultivator3SternPose,
    worried: demonicCultivator3WorriedPose,
  },
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
};
