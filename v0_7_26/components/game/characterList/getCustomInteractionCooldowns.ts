import type { ElementType } from 'react';
import type { CustomCharacterInteractionBlock } from '../../../types/character';
import { evalExp } from '../../../util/evalExpNoFloor';

export interface CustomInteractionCooldownEntry {
  name: string;
  cooldown: number | undefined;
  icon: ElementType;
}

/**
 * Collects a character's custom interactions whose condition currently holds
 * AND that carry a cooldown, projecting the live cooldown value out of the
 * supplied per-character map. Mirrors the gating the dialog uses in
 * {@link addCustomInteraction} so the journal "Available interactions"
 * tooltip and the actual buttons stay in lockstep. Without this gating, an
 * interaction locked behind e.g. a relationship tier would still leak into
 * the journal tooltip before the player reached that tier.
 *
 * Returning `undefined` (no entry) for a name rather than `0` lets callers
 * distinguish "never used" from "used and expired".
 */
export const getCustomInteractionCooldowns = (
  customInteractions: CustomCharacterInteractionBlock[] | undefined,
  customCooldowns: Record<string, number> | undefined,
  flags: Record<string, number>,
): CustomInteractionCooldownEntry[] => {
  if (!customInteractions) {
    return [];
  }

  const result: CustomInteractionCooldownEntry[] = [];
  for (const ci of customInteractions) {
    if (!ci.cooldown) {
      continue;
    }
    if (!evalExp(ci.condition, flags)) {
      continue;
    }
    result.push({
      name: ci.name,
      cooldown: customCooldowns?.[ci.name],
      icon: ci.icon as ElementType,
    });
  }
  return result;
};