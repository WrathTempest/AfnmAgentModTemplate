import { SportsMartialArts, Rotate90DegreesCw, type SvgIconComponent } from '@mui/icons-material';
import { ElementType } from 'react';
import { CompanionCharacterDefinition } from '../../../types/character';
import { Translatable } from '../../../types/translatable';
import { evalExp } from '../../../util/evalExpNoFloor';
import { tr } from '../../../util/translation';

export interface CompanionInteractionCooldownEntry {
  name: Translatable;
  cooldown: number | undefined;
  icon: ElementType;
}

/**
 * Returns the last entry from a spar/challenge/patrol list that passes
 * the same gating the dialog uses, so the tooltip and the buttons stay
 * in lockstep.
 *
 * Mirrors the `findLast((e) => evalExp(e.condition, flags) && (!e.locations
 * || e.locations.includes(location)))` predicates inside
 * `addSparInteraction`, `addChallengeInteraction`, and
 * `addPatrolInteraction`. The condition is evaluated FIRST; only when it
 * holds (and the player is at an allowed location) is an entry returned
 * for the cooldown helper to attach a cooldown to. Without this, a
 * character whose spar interaction is gated to a specific location (or
 * behind a flag) would still leak "Spar - Available" into the hover
 * tooltip when the player is elsewhere.
 */
const findMatchingInteraction = <T extends { condition: string; locations?: string[] }>(
  entries: T[] | undefined,
  flags: Record<string, number>,
  location: string,
): T | undefined =>
  entries?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

/**
 * Returns the cooldown entries for the companion's built-in side
 * interactions (spar, seek danger, patrol) that the dialog would actually
 * show at the given location. Anything failing the dialog's
 * condition+location gate is filtered out so the journal tooltip does not
 * list options that are off-cooldown yet not selectable.
 *
 * The `name`/`icon` are coupled to the dialog labels so the visual identity
 * stays consistent across the two surfaces.
 */
export const getCompanionInteractionCooldowns = (
  def: CompanionCharacterDefinition,
  flags: Record<string, number>,
  location: string,
  cooldowns: {
    sparCooldown?: number;
    challengeCooldown?: number;
    patrolCooldown?: number;
  },
): CompanionInteractionCooldownEntry[] => {
  const result: CompanionInteractionCooldownEntry[] = [];

  // First check the dialog's condition + location gate. Only when an
  // entry matches do we surface it, with its cooldown attached. This is
  // why the cooldown is gated on `findMatchingInteraction` rather than
  // being attached unconditionally (see #8981).
  if (findMatchingInteraction(def.sparInteraction, flags, location)) {
    result.push({
      name: tr('Spar', undefined, 'characterInteraction'),
      cooldown: cooldowns.sparCooldown,
      icon: SportsMartialArts as unknown as SvgIconComponent,
    });
  }

  if (findMatchingInteraction(def.challengeInteraction, flags, location)) {
    result.push({
      name: tr('Seek Danger', undefined, 'characterInteraction'),
      cooldown: cooldowns.challengeCooldown,
      icon: SportsMartialArts as unknown as SvgIconComponent,
    });
  }

  if (findMatchingInteraction(def.patrolInteraction, flags, location)) {
    result.push({
      name: 'Patrol',
      cooldown: cooldowns.patrolCooldown,
      icon: Rotate90DegreesCw as unknown as SvgIconComponent,
    });
  }

  return result;
};
