import { frozenStorm } from './6/frozenStorm';
import { stormAscension } from './6/stormAscension';
import { howlingShroud } from './howlingShroud';
import { stormfront } from './stormfront';

export const spiritTechniques = [stormfront, howlingShroud, stormAscension, frozenStorm];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
