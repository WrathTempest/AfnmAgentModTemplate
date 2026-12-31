import { lifeformMap } from '../data/life/forms/forms';
import { Technique } from '../types/technique';
import { Buff } from '../types/buff';

export const getEvolutionChain = (species: string): string[] => {
  const chain: string[] = [];
  let current: string | undefined = species;
  while (current) {
    chain.unshift(current);
    current = lifeformMap[current]?.parentSpecies;
  }
  return chain;
};

export const getFigmentCombinedChain = (
  primarySpecies: string,
  secondarySpecies?: string,
): string[] => {
  const primaryChain = getEvolutionChain(primarySpecies);
  if (!secondarySpecies) return primaryChain;
  const seen = new Set(primaryChain);
  const combined = [...primaryChain];
  for (const s of getEvolutionChain(secondarySpecies)) {
    if (!seen.has(s)) {
      combined.push(s);
      seen.add(s);
    }
  }
  return combined;
};

export const getTechniquesFromChain = (chain: string[]): Technique[] => {
  const techniques: Technique[] = [];
  const seenNames = new Set<string>();
  for (const species of chain) {
    const form = lifeformMap[species];
    if (form) {
      form.techniques.forEach((tech) => {
        if (!seenNames.has(tech.name)) {
          techniques.push(tech);
          seenNames.add(tech.name);
        }
      });
    }
  }
  return techniques;
};

export const getBuffsFromChain = (chain: string[]): Buff[] => {
  const buffs: Buff[] = [];
  const seenNames = new Set<string>();
  for (const species of chain) {
    const form = lifeformMap[species];
    if (form) {
      form.buffs.forEach((buff) => {
        if (!seenNames.has(buff.name)) {
          buffs.push(buff);
          seenNames.add(buff.name);
        }
      });
    }
  }
  return buffs;
};
