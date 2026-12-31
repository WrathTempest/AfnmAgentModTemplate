import { Character } from '../../types';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, low ponytail, narrow metal hair clasp, high collar, medium gray inner robe, ivory outer coat, circular ink markings, layered shoulder panels, wide sleeves, gray sash, round belt seal, split overskirt, white cloud ribbons, floating white orb, open hands, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../assets/npc/creator.png';
import creatorSternPose from '../../assets/npc/creator-stern.png';
import portrait from '../../assets/npc/creatorPortrait.png';

export const creatorEcho: Character = {
  gender: 'neutral',
  name: '?????????',
  allegiance: undefined,
  bio: '',
  condition: '0',
  definitions: [],
  portrait,
  image,
  poses: {
    stern: creatorSternPose,
  },
};
