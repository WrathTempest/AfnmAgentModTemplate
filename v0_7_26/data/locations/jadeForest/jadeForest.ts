import { jadeSerpentSect } from './jadeSerpentSect';
import { jadeForestLf } from './lf/jadeForestLf';
import { jadeForestPc } from './pc/jadeForestPc';
import { yuMaiMine } from './yuMaiMine';
import { buriedAltarLocation } from './buriedAltar';

export const jadeForestLocations = [
  ...jadeForestPc,
  ...jadeForestLf,
  jadeSerpentSect,
  yuMaiMine,
  buriedAltarLocation,
];
