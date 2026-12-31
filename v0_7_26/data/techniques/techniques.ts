import { Technique } from '../../types/technique';
import { bloodTechniques } from './blood/bloodTechniques';
import { blossomTechniques } from './blossom/blossomTechniques';
import { celestialTechniques } from './celestial/celestialTechniques';
import { cloudTechniques } from './cloud/cloudTechniques';
import { dualTechniques } from './dual/dualTechniques';
import { fistTechniques } from './fist/fistTechniques';
import { noneTechniques } from './none/noneTechniques';
import { unknownTechnique } from './none/unknownTechnique';
import { waitTechnique } from './none/waitTechnique';
import { originTechniques } from './origin/originTechniques';
import { weaponTechniques } from './weapon/weaponTechniques';
import { lifeforms } from '../life/forms/forms';
import { essences } from '../life/essence/essences';

// Extract all techniques from lifeforms
const lifeformTechniques: Technique[] = lifeforms.flatMap((lifeform) => lifeform.techniques);

// Extract all techniques from essences
const essenceTechniques: Technique[] = essences.flatMap((essence) => {
  if ('thresholds' in essence) {
    return essence.thresholds.flatMap((threshold) => threshold.techniques);
  }
  return [];
});

export const techniques = [
  ...noneTechniques,
  unknownTechnique,
  waitTechnique,
  ...fistTechniques,
  ...blossomTechniques,
  ...weaponTechniques,
  ...celestialTechniques,
  ...cloudTechniques,
  ...bloodTechniques,
  ...dualTechniques,
  ...originTechniques,
  ...lifeformTechniques,
  ...essenceTechniques,
];

export const techniqueMap: { [key: string]: Technique } = techniques.reduce(function (map, obj) {
  map[obj.name] = obj;
  return map;
}, {});

console.log('Loaded techniques', Date.now());
