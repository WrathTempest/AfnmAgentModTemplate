import type { Technique } from '../types/technique';

export function getTechniqueMaxInstances(technique: Technique): number {
  return technique.stanceRestriction ? 1 : (technique.maxInstances ?? 3);
}
