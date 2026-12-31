import { spiritTechniques } from './spirit/spiritTechniques';
import { blossomTechniques1 } from './1/blossomTechniques1';
import { blossomTechniques2 } from './2/blossomTechniques2';
import { blossomTechniques3 } from './3/blossomTechniques3';
import { blossomTechniques4 } from './4/blossomTechniques4';
import { blossomTechniques5 } from './5/blossomTechniques5';
import { blossomTechniques6 } from './6/blossomTechniques6';
import { blossomManualTechniques } from './manual/blossomManualTechniques';

export const blossomTechniques = [
  ...blossomTechniques1,
  ...blossomTechniques2,
  ...blossomTechniques3,
  ...blossomTechniques4,
  ...blossomTechniques5,
  ...blossomTechniques6,
  ...spiritTechniques,
  ...blossomManualTechniques,
];
