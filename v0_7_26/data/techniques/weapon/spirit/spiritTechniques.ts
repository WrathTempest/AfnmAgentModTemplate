import { mastercraftersIntuition } from './6/mastercraftersIntuition';
import { soulbondedGuardian } from './6/soulbondedGuardian';
import { forgeUnstableBlademaster } from './forgeUnstableBlademaster';
import { polarizingCatalyst } from './polarizingCatalyst';

export const spiritTechniques = [
  forgeUnstableBlademaster,
  polarizingCatalyst,
  mastercraftersIntuition,
  soulbondedGuardian,
];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
