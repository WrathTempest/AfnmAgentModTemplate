import { bloodManualTechniques } from './blood/manual/bloodManualTechniques';
import { blossomManualTechniques } from './blossom/manual/blossomManualTechniques';
import { celestialManualTechniques } from './celestial/manual/manualTechniques';
import { cloudManualTechniques } from './cloud/manual/cloudManualTechniques';
import { fistManualTechniques } from './fist/manual/fistManualTechniques';
import { weaponManualTechniques } from './weapon/manual/weaponManualTechniques';

export const manualTechniques = [
  ...bloodManualTechniques,
  ...blossomManualTechniques,
  ...celestialManualTechniques,
  ...cloudManualTechniques,
  ...fistManualTechniques,
  ...weaponManualTechniques,
];

export const manualTechniqueNames = new Set(
  manualTechniques.map((technique) => technique.name),
);
