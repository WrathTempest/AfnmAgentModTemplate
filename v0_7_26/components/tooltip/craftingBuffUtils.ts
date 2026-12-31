import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingEntity } from '../../types/entity';
import { CraftingTechnique, CraftingTechniqueEffect } from '../../types';

/**
 * Extract crafting buffs from effects that would be applied by a pill or reagent
 */
export const getCraftingBuffsFromEffects = (
  effects: CraftingTechniqueEffect[] | undefined,
): CraftingBuff[] => {
  if (!effects) return [];

  const buffs: CraftingBuff[] = [];
  effects.forEach((effect) => {
    if (effect.kind === 'createBuff' && effect.buff) {
      buffs.push(effect.buff);
    }
  });
  return buffs;
};

/**
 * Buff names a technique references. Includes direct cost/requirement/create/consume
 * effects, the technique's own triggered blocks, and any buff those buffs go on to
 * create via their `onX` effect arrays (onCraftingStartEffects, onFusion, onRefine,
 * onStabilize, onSupport) and their own triggered blocks. Cycle detection prevents
 * infinite walks if two buffs reference each other.
 */
export const getReferencedBuffNames = (technique: CraftingTechnique): string[] => {
  const names = new Set<string>();
  const walked = new Set<string>();

  function walkBuff(buff: CraftingBuff): void {
    if (walked.has(buff.name)) return;
    walked.add(buff.name);
    for (const effect of buff.effects ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const effect of buff.onCraftingStartEffects ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const effect of buff.onFusion ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const effect of buff.onRefine ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const effect of buff.onStabilize ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const effect of buff.onSupport ?? []) {
      if (effect.kind === 'createBuff') {
        names.add(effect.buff.name);
        walkBuff(effect.buff);
      }
    }
    for (const triggered of buff.triggeredEffects ?? []) {
      for (const effect of triggered.effects) {
        if (effect.kind === 'createBuff') {
          names.add(effect.buff.name);
          walkBuff(effect.buff);
        }
      }
    }
  }

  function addTechniqueReference(buff: CraftingBuff): void {
    names.add(buff.name);
    walkBuff(buff);
  }

  if (technique.buffCost) addTechniqueReference(technique.buffCost.buff);
  if (technique.buffRequirement) addTechniqueReference(technique.buffRequirement.buff);
  for (const effect of technique.effects ?? []) {
    if (effect.kind === 'createBuff' || effect.kind === 'consumeBuff') {
      addTechniqueReference(effect.buff);
    }
  }
  for (const triggered of technique.triggeredEffects ?? []) {
    for (const effect of triggered.effects) {
      if (effect.kind === 'createBuff' || effect.kind === 'consumeBuff') {
        addTechniqueReference(effect.buff);
      }
    }
  }
  return Array.from(names);
};

// Buff names referenced by at least `minReferences` of the given techniques.
// Used by the crafting technique filter tabs so a single obscure reference
// doesn't clutter the tab bar.
export const getFrequentlyReferencedBuffNames = (
  techniques: CraftingTechnique[],
  minReferences: number = 2,
): Set<string> => {
  const counts = new Map<string, number>();
  for (const technique of techniques) {
    for (const buffName of getReferencedBuffNames(technique)) {
      counts.set(buffName, (counts.get(buffName) ?? 0) + 1);
    }
  }
  const result = new Set<string>();
  for (const [buffName, count] of counts) {
    if (count >= minReferences) {
      result.add(buffName);
    }
  }
  return result;
};

/**
 * Check if a crafting buff is already active and cannot stack
 */
export const isCraftingBuffAlreadyActive = (
  buffs: CraftingBuff[] | undefined,
  entity: CraftingEntity,
): boolean => {
  if (!buffs || buffs.length === 0) return false;

  for (const buff of buffs) {
    if (!buff.canStack) {
      const existingBuff = entity.buffs.find((b) => b.name === buff.name);
      if (existingBuff && existingBuff.stacks > 0) {
        return true;
      }
    }
  }

  return false;
};
