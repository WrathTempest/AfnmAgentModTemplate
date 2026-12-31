import { corruptDensityFormations } from './corruptDensityFormation';
import { cyclingDensityFormations } from './cyclingDensityFormation';
import { empoweringDensityFormations } from './empoweringDensityFormation';
import { eruptingDensityFormations } from './eruptingDensityFormation';
import { flaringEnergiesFormations } from './flaringEnergiesFormation';

export const densityFormations = [
  ...cyclingDensityFormations,
  ...empoweringDensityFormations,
  ...eruptingDensityFormations,
  ...corruptDensityFormations,
  ...flaringEnergiesFormations,
];
