import { LifeForm } from '../../../types/life';
import { tier1 } from './tier1/tier1';
import { tier2 } from './tier2/tier2';
import { tier3 } from './tier3/tier3';

export const lifeforms = [...tier1, ...tier2, ...tier3];

export const lifeformMap: { [key: string]: LifeForm } = lifeforms.reduce(function (map, obj) {
  map[obj.species] = obj;
  return map;
}, {});
