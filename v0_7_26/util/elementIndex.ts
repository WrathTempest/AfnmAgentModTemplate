/**
 * The integer index the sim identifies a technique element by.
 *
 * Elements are NOT interned symbols on the sim side: it indexes a per-element
 * symbol table (`<element>Affinity`, `<element>Resistance`, ...) by this value.
 * Baking an interned id here instead lands out of range, resolves affinity and
 * boost to zero, and quietly collapses every buff's power to its unmodified base,
 * which is exactly the bug this module exists to prevent recurring.
 *
 * `origin` is a seventh value rather than a flag on one of the six: it means
 * "every element at once" for affinity and "its own category" for triggers, and
 * folding it into the element list would give it the neutral element's behaviour.
 */
import { techniqueElements } from '../types/element';

export const ELEMENT_INDEX: Record<string, number> = {
  ...Object.fromEntries(techniqueElements.map((e, i) => [e, i])),
  origin: techniqueElements.length,
};
