import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, deep angular hood, medium gray layered robe, compact pointed shoulder guards, silver throat clasp, round belt seals, forearm armor, split skirt panels, gray trousers, gray boots, torn short cape, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../../assets/npc/demonicCultivator2.png';
import demonicCultivator2AfraidPose from '../../../assets/npc/demonicCultivator2-afraid.png';
import demonicCultivator2ShoutingPose from '../../../assets/npc/demonicCultivator2-shouting.png';
import demonicCultivator2SmugPose from '../../../assets/npc/demonicCultivator2-smug.png';
import portrait from '../../../assets/npc/demonicCultivator2Portrait.png';

import offensiveImage from '../../../assets/npc/demonicCultivator2-offensive.png';
import hitImage from '../../../assets/npc/demonicCultivator2-hit.png';

import { demonicDisciple } from '../../monsters/coreFormation/demonicDisciple';

export const demonicDiscipleCharacter: Character = {
  gender: 'neutral',
  name: 'Demonic Disciple',
  bio: 'A cultivator who has turned to arts that corrupt the soul, all in the desperate pursuit of power. The resulting internal damage has driven them mad, and they are willing to sacrifice anything to sate the unquenchable lust for advancement that rages within.',
  allegiance: undefined,
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'enemy',
      realm: 'coreFormation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: demonicDisciple,
        },
      ],
      attackEvent: [],
      encounters: [],
      locations: [],
    },
  ],
  image: image,
  poses: {
    afraid: demonicCultivator2AfraidPose,
    shouting: demonicCultivator2ShoutingPose,
    smug: demonicCultivator2SmugPose,
  },
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
};
