import { battleSchoolImages } from '../../battle/schoolImages';
import fist from '../../assets/player/current/male/variants/IronOx/idle.png';
import cloud from '../../assets/player/current/female/variants/ReedDisciple/idle.png';
import celestial from '../../assets/player/current/male/variants/JadeAspirant/idle.png';
import enlightenment from '../../assets/player/current/male/variants/InkStudent/idle.png';
import blossom from '../../assets/player/current/female/variants/OmenSeer/idle.png';
import illusion from '../../assets/player/current/female/variants/ColdSwordVotary/idle.png';
import blood from '../../assets/player/current/male/variants/SpiritMedium/idle.png';
import weapon from '../../assets/player/current/male/variants/SwordHeir/idle.png';
import fate from '../../assets/player/current/female/variants/SilkCourtesan/idle.png';

// Demo sprites are trimmed to 260px tall. Portraits need the original resolution
// and canvas so the player component's head framing remains accurate.
const portraitImages = new Map<string | undefined, string>([
  [battleSchoolImages.fist.idle, fist],
  [battleSchoolImages.cloud.idle, cloud],
  [battleSchoolImages.celestial.idle, celestial],
  [battleSchoolImages.enlightenment.idle, enlightenment],
  [battleSchoolImages.blossom.idle, blossom],
  [battleSchoolImages.illusion.idle, illusion],
  [battleSchoolImages.blood.idle, blood],
  [battleSchoolImages.weapon.idle, weapon],
  [battleSchoolImages.fate.idle, fate],
]);

export function getBattlePortraitImage(source: string): string {
  return portraitImages.get(source) ?? source;
}
