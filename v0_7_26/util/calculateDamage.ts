import { expectedHpPerFlesh, Realm, RealmProgress } from '../types';
import { calculateProtectionDR } from '../combat/utils';
import { getScaledStat } from './entityUtils';
import { maxDefenseReduction } from './getMaxDefenseReduction';

export const maxDamageMultiplier = 4;

export const calculateMitigation = (
  defenderDefense: number,
  realm: Realm,
  realmProgress: RealmProgress,
): number => {
  const hpReference = getScaledStat(realm, realmProgress, expectedHpPerFlesh);

  if (defenderDefense >= 0) {
    const rate = Math.log(10) / (3 * hpReference);
    return Math.max(maxDefenseReduction, Math.exp(-rate * defenderDefense));
  } else {
    const scale = 6 * hpReference;
    return 1 + (maxDamageMultiplier - 1) * (Math.log(-defenderDefense / scale + 1) / Math.log(2));
  }
};

/**
 * Calculate protection damage reduction as a multiplier
 * @param protection - The protection stat value (from buffs)
 * @returns A multiplier (0.1 to 1.0) to apply to incoming damage
 */
export const calculateProtectionMitigation = (protection: number): number => {
  const drPercent = calculateProtectionDR(protection);
  return 1 - drPercent / 100;
};

export const calculateDamage = (
  attackPower: number,
  defenderDefense: number,
  defenderDr: number,
  defenderVulnerability: number,
  realm: Realm,
  realmProgress: RealmProgress,
  defenderProtection: number,
): number => {
  const defenseMitigation = calculateMitigation(defenderDefense, realm, realmProgress);
  const protectionMitigation = calculateProtectionMitigation(defenderProtection);
  const vulnerabilityMultiplier = 1 + (defenderVulnerability ?? 0) / 100;

  const damage =
    attackPower *
    defenseMitigation *
    protectionMitigation *
    (1 - defenderDr) *
    vulnerabilityMultiplier;

  return Math.max(0, damage);
};
