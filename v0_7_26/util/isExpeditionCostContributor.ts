import { characterMap } from '../data/characters/characters';
import type { TeamMember } from '../types/expedition';

/** Returns whether an expedition party member contributes to the entry cost. */
export const isExpeditionCostContributor = (member: TeamMember): boolean =>
  characterMap[member.name]?.paysExpeditionCost !== false;
