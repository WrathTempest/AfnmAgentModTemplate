import type { RealTechniqueElement, TechniqueElement } from '../types';
import { techniqueElements } from '../types/element';

/** Techniques and buffs declare `type` as a single school or school array. */
export interface TypedEntity {
  type?: 'origin' | TechniqueElement | TechniqueElement[];
}

// Origin techniques carry every non-'none' school and fire `use.origin` instead
// of one `use.<school>` per school.
const ORIGIN_SCHOOLS: RealTechniqueElement[] = techniqueElements.filter(
  (e): e is RealTechniqueElement => e !== 'none',
);

export const isOriginTechnique = (entity: TypedEntity): boolean => {
  return entity.type === 'origin';
};

export const getTechniqueTypes = (entity: TypedEntity): TechniqueElement[] => {
  if (entity.type === 'origin') {
    return [...ORIGIN_SCHOOLS];
  }
  if (!entity.type) return [];
  if (Array.isArray(entity.type)) {
    const seen = new Set<TechniqueElement>();
    const types: TechniqueElement[] = [];
    for (const t of entity.type) {
      if (!seen.has(t)) {
        seen.add(t);
        types.push(t);
      }
    }
    return types;
  }
  return [entity.type];
};
