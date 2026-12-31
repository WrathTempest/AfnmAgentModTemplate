import { bloodManualTechniques } from './manual/bloodManualTechniques';
import { bloodTechniques1 } from './1/bloodTechniques1';
import { bloodTechniques2 } from './2/bloodTechniques2';
import { bloodTechniques3 } from './3/bloodTechniques3';
import { bloodTechniques4 } from './4/bloodTechniques4';
import { bloodTechniques5 } from './5/bloodTechniques5';
import { bloodTechniques6 } from './6/bloodTechniques6';
import { spiritTechniques } from './spirit/spiritTechniques';

export const bloodTechniques = [
  ...bloodTechniques1,
  ...bloodTechniques2,
  ...bloodTechniques3,
  ...bloodTechniques4,
  ...bloodTechniques5,
  ...bloodTechniques6,
  ...spiritTechniques,
  ...bloodManualTechniques,
];
