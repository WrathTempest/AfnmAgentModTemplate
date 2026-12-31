import type { Technique } from '../types/technique';
import { getTechniqueTypes, isOriginTechnique } from './techniqueTypes';

/** Origin techniques are their own bucket: only `origin` matches. */
export const passesTechniqueFilter = (technique: Technique, filter: string): boolean => {
  if (filter === 'origin') {
    return isOriginTechnique(technique);
  }
  if (isOriginTechnique(technique)) {
    return false;
  }
  const types = getTechniqueTypes(technique);
  return (
    filter === 'all' ||
    types.includes(filter as typeof types[number]) ||
    technique.noneType === filter
  );
};
