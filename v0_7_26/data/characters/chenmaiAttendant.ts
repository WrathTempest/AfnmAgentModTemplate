import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, young woman, very long black hair, braided bun, floral hairpiece, hands clasped at waist, medium gray long dress, light gray outer robe, cross-collar, layered shoulder cape, wide sleeves, floral embroidery, cloth sash, round waist clasp, ruffled train, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../assets/npc/chenmaiAttendant.png';
import chenmaiAttendantBowingPose from '../../assets/npc/chenmaiAttendant-bowing.png';
import chenmaiAttendantOfferingPose from '../../assets/npc/chenmaiAttendant-offering.png';
import chenmaiAttendantSmilingPose from '../../assets/npc/chenmaiAttendant-smiling.png';
import chenmaiAttendantSmugPose from '../../assets/npc/chenmaiAttendant-smug.png';
import portraitAsset from '../../assets/npc/chenmaiAttendantPortrait.png';

export const chenmaiAttendant: Character = {
  gender: 'female',
  name: 'Chenmai Attendant',
  allegiance: undefined,
  bio: 'A beautiful attendant working for the Chenmai Auction. Trained from a young age to embody the exacting standards that such a prestigious institution demands, she holds herself with a captivatingly controlled posture. Unfaltering polite, but an unmistakable edge shimmers beneath the surface, ready to strike if anyone steps out of line.',
  condition: '0',
  definitions: [],
  portrait: portraitAsset,
  image: image,
  poses: {
    bowing: chenmaiAttendantBowingPose,
    offering: chenmaiAttendantOfferingPose,
    smiling: chenmaiAttendantSmilingPose,
    smug: chenmaiAttendantSmugPose,
  },
};
