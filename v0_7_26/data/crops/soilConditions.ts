import { SoilCondition } from '../../types/herbField';
import { tr } from '../../util/translation';

import vitaIcon from '../../assets/soil/vita.png';
import aurumIcon from '../../assets/soil/aurum.png';
import condensedVitaIcon from '../../assets/soil/condensedVita.png';
import etheriteIcon from '../../assets/soil/etherite.png';
import arcaneIcon from '../../assets/soil/arcane.png';
import growingIcon from '../../assets/soil/growing.png';
import blazingIcon from '../../assets/soil/blazing.png';
import rottingIcon from '../../assets/soil/rotting.png';
import frozenIcon from '../../assets/soil/frozen.png';
import sporeIconAsset from '../../assets/soil/Spore.png';
import symbioticIcon from '../../assets/soil/symbiotic.png';

export const vita: SoilCondition = {
  name: 'Vita',
  displayName: tr('Vita', {}, 'soilCondition'),
  icon: vitaIcon,
  soilZ: 2,
};

export const condensedVita: SoilCondition = {
  name: 'Condensed Vita',
  displayName: tr('Condensed Vita', {}, 'soilCondition'),
  icon: condensedVitaIcon,
  soilZ: 1,
};

export const aurum: SoilCondition = {
  name: 'Aurum',
  icon: aurumIcon,
  soilZ: 0,
};

export const etherite: SoilCondition = {
  name: 'Etherite',
  icon: etheriteIcon,
  soilZ: 1,
};

export const arcana: SoilCondition = {
  name: 'Arcana',
  icon: arcaneIcon,
  soilZ: 3,
};

export const growing: SoilCondition = {
  name: 'Growing',
  icon: growingIcon,
  soilZ: 3,
};

export const blazing: SoilCondition = {
  name: 'Blazing',
  icon: blazingIcon,
  soilZ: 3,
};

export const rotting: SoilCondition = {
  name: 'Rotting',
  icon: rottingIcon,
  soilZ: 3,
};

export const frozen: SoilCondition = {
  name: 'Frozen',
  icon: frozenIcon,
  soilZ: 3,
};

export const spore: SoilCondition = {
  name: 'Spore',
  displayName: tr('Spore', {}, 'soilCondition'),
  icon: sporeIconAsset,
  soilZ: 3,
};

export const symbiotic: SoilCondition = {
  name: 'Symbiotic',
  icon: symbioticIcon,
  soilZ: 3,
};

export const soilConditions = [
  vita,
  condensedVita,
  aurum,
  etherite,
  arcana,
  growing,
  blazing,
  rotting,
  frozen,
  spore,
  symbiotic,
];

export const soilConditionMap: { [key: string]: SoilCondition } = soilConditions.reduce(function (
  map,
  obj,
) {
  map[obj.name] = obj;
  return map;
}, {});
