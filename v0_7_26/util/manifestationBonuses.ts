import type { RootState } from '../store';
import {
  AGENCY_REWARD_CHANCE,
  AGENCY_REWARD_MULTIPLIER,
  ASPECT_MAX,
} from '../data/life/manifestationAspects';

/**
 * Apply the agency capstone reward bonus to a positive grant (money, favour,
 * reputation, approval, guild approval). Returns the scaled total, the bonus
 * delta, and the manifestation's name so callers can attribute the gain in
 * the event log. Rolls per-grant so the bonus feels like luck rather than a
 * guaranteed buff; returns zero bonus when the manifestation is absent, the
 * agency capstone is not unlocked, the roll fails, or the input is non-positive.
 * The bonus triggers wherever the player is; it has no distance requirement.
 */
export const applyManifestationRewardBonus = (
  state: RootState,
  raw: number,
): { total: number; bonus: number; name: string } => {
  if (raw <= 0) return { total: raw, bonus: 0, name: '' };
  const m = state.breakthrough.lifeFlourishing?.manifestation;
  if (!m) return { total: raw, bonus: 0, name: '' };
  if (m.agency < ASPECT_MAX) return { total: raw, bonus: 0, name: '' };
  if (Math.random() >= AGENCY_REWARD_CHANCE) return { total: raw, bonus: 0, name: '' };
  const total = Math.floor(raw * AGENCY_REWARD_MULTIPLIER);
  return { total, bonus: total - raw, name: m.name };
};
