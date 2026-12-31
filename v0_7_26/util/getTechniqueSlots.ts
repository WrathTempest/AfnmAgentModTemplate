import { Realm, realms } from '../types/realm';

// One entry per realm, built once. The body used to be `2 + realms.indexOf(realm)`,
// a linear scan of ten realm names with a string comparison at each step, and this
// is called from inside the per-effect loops in executeBuff and from getActualStat,
// so it ran tens of thousands of times a round to look up one of ten fixed numbers.
const slotsByRealm: Record<string, number> = {};
for (let i = 0; i < realms.length; i++) {
  slotsByRealm[realms[i]] = 2 + i;
}

export const getTechniqueSlots = (realm: Realm): number => {
  const slots = slotsByRealm[realm];
  // indexOf returned -1 for a realm outside the list, making the old expression
  // `2 + -1` = 1. Partially-constructed entities and test fixtures reach here, so
  // keep that value rather than letting an unknown realm produce undefined.
  return slots !== undefined ? slots : 1;
};
