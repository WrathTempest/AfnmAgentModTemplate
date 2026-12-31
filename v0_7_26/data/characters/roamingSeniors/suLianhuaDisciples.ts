import { Character } from '../../../types/character';
import { heavenlySwordDiscipleMale4 } from '../heavenlySword/heavenlySwordDiscipleMale4';
import { jadeSerpentOuterDisciple } from '../jadeSerpent/jadeSerpentOuterDisciple';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';
import { azureDragonDiscipleMale } from '../azureDragon/azureDragonDiscipleMale';

export const qiaoMingshuName = 'Qiao Mingshu';
export const luoZhelanName = 'Luo Zhelan';
export const renChaoName = 'Ren Chao';
export const baiShurenName = 'Bai Shuren';

export const qiaoMingshu: Character = {
  name: qiaoMingshuName,
  gender: 'female',
  allegiance: 'Jade Serpent',
  condition: '0',
  definitions: [],
  image: jadeSerpentOuterDisciple.image,
  poses: jadeSerpentOuterDisciple.poses,
  portrait: jadeSerpentOuterDisciple.portrait,
};

export const luoZhelan: Character = {
  name: luoZhelanName,
  gender: 'female',
  allegiance: 'Nine Mountains',
  condition: '0',
  definitions: [],
  image: sectDiscipleVisuals.femaleII.image,
  poses: sectDiscipleVisuals.femaleII.poses,
  portrait: sectDiscipleVisuals.femaleII.portrait,
};

export const renChao: Character = {
  name: renChaoName,
  gender: 'male',
  allegiance: 'Azure Dragon',
  condition: '0',
  definitions: [],
  image: azureDragonDiscipleMale.image,
  poses: azureDragonDiscipleMale.poses,
  portrait: azureDragonDiscipleMale.portrait,
};

export const baiShuren: Character = {
  name: baiShurenName,
  gender: 'male',
  allegiance: 'Heavenly Sword',
  condition: '0',
  definitions: [],
  image: heavenlySwordDiscipleMale4.image,
  poses: heavenlySwordDiscipleMale4.poses,
  portrait: heavenlySwordDiscipleMale4.portrait,
};
