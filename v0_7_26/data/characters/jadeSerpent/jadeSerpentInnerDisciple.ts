import { Character } from '../../../types';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, tied hair, rectangular jade hair clasp, medium gray long robe, cross-collar, light gray inner panels, rounded shoulder guards, jade brooch, wide belt, round belt seal, wide sleeves, split robe tails, gray cloth boots, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import imageAsset from '../../../assets/npc/JadeSerpentInnerDisciple.png';
import jadeSerpentInnerDisciplePointingPose from '../../../assets/npc/JadeSerpentInnerDisciple-pointing.png';
import jadeSerpentInnerDiscipleShoutingPose from '../../../assets/npc/JadeSerpentInnerDisciple-shouting.png';
import jadeSerpentInnerDiscipleShruggingPose from '../../../assets/npc/JadeSerpentInnerDisciple-shrugging.png';
import portraitAsset from '../../../assets/npc/JadeSerpentInnerDisciplePortrait.png';

export const jadeSerpentInnerDiscipleName = 'Jade Serpent Inner Disciple';

export const jadeSerpentInnerDisciple: Character = {
  gender: 'male',
  name: jadeSerpentInnerDiscipleName,
  displayName: 'Inner Disciple',
  image: imageAsset,
  poses: {
    pointing: jadeSerpentInnerDisciplePointingPose,
    shouting: jadeSerpentInnerDiscipleShoutingPose,
    shrugging: jadeSerpentInnerDiscipleShruggingPose,
  },
  portrait: portraitAsset,
  allegiance: 'Jade Serpent Sect',
  condition: '0',
  definitions: [],
};
