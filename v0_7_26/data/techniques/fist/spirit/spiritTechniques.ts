import { goldenSeInfusion } from './6/goldenSeInfusion';
import { taowuStance } from './6/taowuStance';
import { focusEnergy } from './focusEnergy';
import { trueRippleStance } from './trueRippleStance';

export const spiritTechniques = [trueRippleStance, focusEnergy, goldenSeInfusion, taowuStance];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
