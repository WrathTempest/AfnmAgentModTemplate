import { waitTechnique } from '../data/techniques/none/waitTechnique';
import { Realm } from '../types/realm';
import { KnownTechnique } from '../types/technique';
import { getTechniqueSlots } from './getTechniqueSlots';

/**
 * Resolves a stored stance's technique names into exactly one KnownTechnique
 * per technique slot the realm grants, with every empty slot filled by Wait.
 *
 * A StoredStance is not guaranteed to be `getTechniqueSlots(realm)` entries
 * long. EditStance pads with `''` up to the slot count of the realm the player
 * had when they last opened that stance, a breakthrough grants another slot
 * without re-padding anything already stored, and StyleManager strips every
 * `''` before writing a style to disk so imported styles arrive with no
 * padding at all. Mapping straight over the stored array in those cases yields
 * a short technique list, `buildRoundState` sizes the round from that list, and
 * the slots past the end never get a turn - the empty-slot Wait is skipped
 * (issues #8702, #8998). Anything longer than the slot count is trimmed, so a
 * stance can never schedule more turns than the realm allows.
 */
export const resolveStanceSlots = (
  storedTechniques: string[] | undefined,
  knownTechniques: KnownTechnique[],
  realm: Realm,
): KnownTechnique[] => {
  const slots = getTechniqueSlots(realm);
  const resolved: KnownTechnique[] = [];

  for (let i = 0; i < slots; i++) {
    const name = storedTechniques?.[i];
    const known = name ? knownTechniques.find((k) => k.name === name) : undefined;
    resolved.push(known ?? { name: waitTechnique.name });
  }

  return resolved;
};
