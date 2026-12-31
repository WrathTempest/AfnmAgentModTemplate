import { formationsCF } from './CF/formationsCF';
import { formationsMO } from './MO/formationsMO';
import { formationsPC } from './PC/formationPC';
import { formationsQC } from './QC/formationsQC';
import { formationSigils } from './sigil/formationSigils';

export const formationTechniques = [
  ...formationsMO,
  ...formationsQC,
  ...formationsCF,
  ...formationsPC,
  ...formationSigils,
];
