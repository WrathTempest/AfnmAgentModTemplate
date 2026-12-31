import { Character } from '../../../types';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, adult woman, very long silver hair, tied hair, jade hairpin, light gray robe, cross-collar, medium gray sleeveless inner dress, pointed shoulder panels, jade brooch, wide belt, belt seal, wide sleeves, split skirt, hanging ribbons, gray cloth shoes, arms at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import imageAsset from '../../../assets/npc/JadeSerpentOuterDisciple.png';
import jadeSerpentOuterDiscipleBowingPose from '../../../assets/npc/JadeSerpentOuterDisciple-bowing.png';
import jadeSerpentOuterDiscipleOfferingPose from '../../../assets/npc/JadeSerpentOuterDisciple-offering.png';
import jadeSerpentOuterDisciplePointingPose from '../../../assets/npc/JadeSerpentOuterDisciple-pointing.png';
import jadeSerpentOuterDiscipleSmilingPose from '../../../assets/npc/JadeSerpentOuterDisciple-smiling.png';
import jadeSerpentOuterDiscipleSmugPose from '../../../assets/npc/JadeSerpentOuterDisciple-smug.png';
import jadeSerpentOuterDiscipleSternPose from '../../../assets/npc/JadeSerpentOuterDisciple-stern.png';
import jadeSerpentOuterDiscipleWearyPose from '../../../assets/npc/JadeSerpentOuterDisciple-weary.png';
import portraitAsset from '../../../assets/npc/JadeSerpentOuterDisciplePortrait.png';

export const jadeSerpentOuterDiscipleName = 'Jade Serpent Outer Disciple';

export const jadeSerpentOuterDisciple: Character = {
  gender: 'female',
  name: jadeSerpentOuterDiscipleName,
  displayName: 'Outer Disciple',
  image: imageAsset,
  poses: {
    bowing: jadeSerpentOuterDiscipleBowingPose,
    offering: jadeSerpentOuterDiscipleOfferingPose,
    pointing: jadeSerpentOuterDisciplePointingPose,
    smiling: jadeSerpentOuterDiscipleSmilingPose,
    smug: jadeSerpentOuterDiscipleSmugPose,
    stern: jadeSerpentOuterDiscipleSternPose,
    weary: jadeSerpentOuterDiscipleWearyPose,
  },
  portrait: portraitAsset,
  allegiance: 'Jade Serpent Sect',
  condition: '0',
  definitions: [],
};
