import { descendingStar } from './descendingStar';
import { stellarAttunement } from './stellarAttunement';
import { refusalToFall } from './6/droplet/refusalToFall';
import { frozenStarsTechnique } from './6/droplet/frozenStars';

export const spiritTechniques = [descendingStar, stellarAttunement, refusalToFall, frozenStarsTechnique];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
