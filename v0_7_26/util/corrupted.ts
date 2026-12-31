import { cloneDeep } from 'lodash';
import { EnemyEntity } from '../types';
import {
  chaoxiKeyIVCorrupt,
  destructionCycleKeyVCorrupt,
  gangtieKeyIVCorrupt,
  protectionCycleKeyVCorrupt,
  riZhuKeyIVCorrupt,
} from '../data/mysticalRegion/keys/corruptKey';
import { fiveColourKey, fiveColourVKey } from '../data/mysticalRegion/keys/fiveColourKey';
import { tr } from './translation';

export const corruptDropsIV = [
  { item: { name: chaoxiKeyIVCorrupt.name, stacks: 2 }, amount: '1' },
  { item: { name: gangtieKeyIVCorrupt.name, stacks: 2 }, amount: '1' },
  { item: { name: riZhuKeyIVCorrupt.name, stacks: 2 }, amount: '1' },
  { item: { name: fiveColourKey.name, stacks: 2 }, amount: '1' },
];

export const corruptDropsV = [
  { item: { name: protectionCycleKeyVCorrupt.name, stacks: 2 }, amount: '1' },
  { item: { name: destructionCycleKeyVCorrupt.name, stacks: 2 }, amount: '1' },
  { item: { name: fiveColourVKey.name, stacks: 2 }, amount: '1' },
];

export const corrupted = (baseMonster: EnemyEntity): EnemyEntity => {
  const newEnemy = cloneDeep(baseMonster);

  // Use the translatable `displayName` so localizers can translate the generic
  // "Corrupted Noble" label applied to every corrupted enemy. `resolveCombatEntityName`
  // prefers `displayName` over `name` when rendering, so the translated text shows up
  // in the combat nameplate.
  newEnemy.name = 'Corrupted Noble';
  newEnemy.displayName = tr('Corrupted Noble');

  newEnemy.statMultipliers = {
    hp: (newEnemy.statMultipliers?.hp ?? 1) + 0.35,
    power: (newEnemy.statMultipliers?.power ?? 1) + 0.35,
  };

  if (newEnemy.phases) {
    newEnemy.phases = newEnemy.phases.map(corrupted);
  }

  return newEnemy;
};
