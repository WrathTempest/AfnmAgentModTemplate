import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, dark hair, ridged helmet, lamellar armor, engraved cuirass, pointed shoulder armor, light gray inner robe, cross-collar, silver chest clasp, wide belt, round belt seal, armored forearms, split tabard, gray trousers, heavy boots, hands at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../assets/npc/shenHendaGuard.png';
import shenHendaGuardAngryPose from '../../assets/npc/shenHendaGuard-angry.png';
import shenHendaGuardBowingPose from '../../assets/npc/shenHendaGuard-bowing.png';
import shenHendaGuardExaminingPose from '../../assets/npc/shenHendaGuard-examining.png';
import shenHendaGuardOfferingPose from '../../assets/npc/shenHendaGuard-offering.png';
import shenHendaGuardPointingPose from '../../assets/npc/shenHendaGuard-pointing.png';
import shenHendaGuardShoutingPose from '../../assets/npc/shenHendaGuard-shouting.png';
import shenHendaGuardShruggingPose from '../../assets/npc/shenHendaGuard-shrugging.png';
import shenHendaGuardSmilingPose from '../../assets/npc/shenHendaGuard-smiling.png';
import shenHendaGuardStartledPose from '../../assets/npc/shenHendaGuard-startled.png';
import shenHendaGuardSternPose from '../../assets/npc/shenHendaGuard-stern.png';
import shenHendaGuardWearyPose from '../../assets/npc/shenHendaGuard-weary.png';
import shenHendaGuardWorriedPose from '../../assets/npc/shenHendaGuard-worried.png';
import portraitAsset from '../../assets/npc/shenHendaGuardPortrait.png';
import shenHendaGuardOffensiveImageAsset from '../../assets/npc/shenHendaGuard-offensive.png';
import shenHendaGuardHitImageAsset from '../../assets/npc/shenHendaGuard-hit.png';

export const shenHendaGuard: Character = {
  gender: 'male',
  name: 'Shen Henda Guard',
  allegiance: undefined,
  bio: 'A guard for Shen Henda City. Clad in the eye-catching navy uniform adorned with a white-jade sigil, these guards keep order throughout the city with ruthless efficiency. Finding yourself as the target of their ire is a sure way to leave yourself at the mercy of the healer for a long time, yet there are always more fools willing to challenge their authority.',
  condition: '0',
  definitions: [],
  portrait: portraitAsset,
  image: image,
  poses: {
    angry: shenHendaGuardAngryPose,
    bowing: shenHendaGuardBowingPose,
    examining: shenHendaGuardExaminingPose,
    offering: shenHendaGuardOfferingPose,
    pointing: shenHendaGuardPointingPose,
    shouting: shenHendaGuardShoutingPose,
    shrugging: shenHendaGuardShruggingPose,
    smiling: shenHendaGuardSmilingPose,
    startled: shenHendaGuardStartledPose,
    stern: shenHendaGuardSternPose,
    weary: shenHendaGuardWearyPose,
    worried: shenHendaGuardWorriedPose,
  },
  hitImage: { image: shenHendaGuardHitImageAsset, scale: 1 },
  offensiveImage: { image: shenHendaGuardOffensiveImageAsset, scale: 1 },
};
