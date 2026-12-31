import { eternalGarden } from './eternalGarden';
import { floweringSpores } from './floweringSpores';
import { fungalHeart } from './6/droplet/fungalHeart';
import { floralExplosion } from './6/droplet/floralExplosion';

export const spiritTechniques = [eternalGarden, floweringSpores, fungalHeart, floralExplosion];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
