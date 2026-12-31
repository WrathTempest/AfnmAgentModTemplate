import Prando from 'prando';
import { elementToName, techniqueElements } from '../types/element';
import { Item, buyItemCostMap } from '../types/item';
import { rarities, rarityCostScaling } from '../types/rarity';
import { realmScaling } from '../types/realm';

export const getItemCostMult = (item: string): number => {
  let key = item;
  for (const elName of techniqueElements) {
    key = key.replace(elementToName[elName], '');
  }
  const rng = new Prando(key);
  return rng.next(0.9, 1.1);
};

export const getItemCost = (item: Item): number => {
  return Math.floor(
    buyItemCostMap[item.kind] *
      (item.realm === 'any' ? realmScaling['bodyForging'] : realmScaling[item.realm]) *
      rarityCostScaling[item.rarity] *
      (item.valueTier && item.valueTier > 0 ? item.valueTier : 1) *
      (item.enchantment ? 1 + (rarities.indexOf(item.enchantment.rarity) + 1) * 0.075 : 1) *
      (item.harmonyAugment?.quality ? 1 + item.harmonyAugment.quality * 0.125 : 1) *
      (item.hiddenPotential ? 1 + item.hiddenPotential * 0.075 : 1) *
      getItemCostMult(item.name),
  );
};
