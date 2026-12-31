import * as sharedGenericHeavenlySwordWoman from './generic/genericHeavenlySwordWoman';
import { Character } from '../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, tall, athletic build, oval face, long straight black hair, half updo, flower hairpin, light gray fitted cross-collar robe, medium gray sash, narrow sleeves, long split skirt, lightly embroidered hem, cloth boots, upright stance, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down

export const genericHeavenlySwordWoman: Character = {
  ...sharedGenericHeavenlySwordWoman.genericHeavenlySwordWoman,
  gender: 'female',
  name: 'genericHeavenlySwordWoman',
  displayName: `Heavenly Sword Cultivator`,
  allegiance: 'Heavenly Sword Sect',
  bio: 'A heavenly sword cultivator, powerful and trained for battle by her sect.',
  condition: '0',
  definitions: [],
};
