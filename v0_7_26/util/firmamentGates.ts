import type { LifeFlourishingState, StoredFigment } from '../types/breakthrough';
import { ASPECT_MAX } from '../data/life/manifestationAspects';
import { tier3 } from '../data/life/forms/tier3/tier3';

const TIER_3_NAMES = new Set(tier3.map((f) => f.species));

/** Total essence points a figment can assign across all of its essences. */
const TOTAL_ESSENCE_POINTS = 9;

/** Both species chosen and each at its final (tier 3) evolution. */
const isFullyEvolved = (figment: StoredFigment | undefined): boolean =>
  !!figment?.primarySpecies &&
  !!figment.secondarySpecies &&
  TIER_3_NAMES.has(figment.primarySpecies) &&
  TIER_3_NAMES.has(figment.secondarySpecies);

/** Every essence point assigned across the figment's essences. */
const isFullyEssenced = (figment: StoredFigment | undefined): boolean =>
  Object.values(figment?.assignedTiers ?? {}).reduce((sum, tier) => sum + tier, 0) >=
  TOTAL_ESSENCE_POINTS;

export type FirmamentGateId = 'tier3' | 'essences' | 'trueLife';

export interface FirmamentGate {
  /** Stable identifier; also used as a translation key suffix. */
  id: FirmamentGateId;
  /** Progress threshold the bar cannot exceed without satisfying this gate. */
  threshold: number;
  /** Short display title used inside the tooltip. */
  title: string;
  /** Long-form reason text shown in the tooltip when the gate is unmet. */
  reason: string;
  /** Predicate evaluated against the current life flourishing state. */
  satisfied: (lf: LifeFlourishingState | undefined, figment: StoredFigment | undefined) => boolean;
}

export const FIRMAMENT_GATES: FirmamentGate[] = [
  {
    id: 'tier3',
    threshold: 33,
    title: 'Fully Evolved',
    reason: 'Requires a figment with both species at their final evolution.',
    satisfied: (_lf, figment) => isFullyEvolved(figment),
  },
  {
    id: 'essences',
    threshold: 66,
    title: 'Fully Essenced',
    reason: 'Requires a fully evolved figment with every essence point assigned.',
    satisfied: (_lf, figment) => isFullyEvolved(figment) && isFullyEssenced(figment),
  },
  {
    id: 'trueLife',
    threshold: 99,
    title: 'True Life',
    reason:
      'Only a manifested figment with all three aspects filled can carry the inner world to completion.',
    satisfied: (lf, figment) => {
      if (!lf?.manifestation || !figment) return false;
      if (lf.manifestation.figmentId !== figment.id) return false;
      return (
        lf.manifestation.creativity >= ASPECT_MAX &&
        lf.manifestation.empathy >= ASPECT_MAX &&
        lf.manifestation.agency >= ASPECT_MAX
      );
    },
  },
];

/** Returns the active expand figment the same way the breakthrough does. */
export const getActiveFigment = (
  lf: LifeFlourishingState | undefined,
): StoredFigment | undefined => {
  if (!lf) return undefined;
  const figmentId = lf.evokedFigmentId;
  return figmentId ? lf.storedFigments.find((f) => f.id === figmentId) : lf.storedFigments[0];
};

/**
 * Returns the next gate whose threshold the current progress is about to cross
 * but that is not yet satisfied. Returns undefined when every applicable gate
 * has been passed (i.e. the bar may move freely up to 100%).
 */
export const getBlockingGate = (
  lf: LifeFlourishingState | undefined,
  progress: number,
): FirmamentGate | undefined => {
  const figment = getActiveFigment(lf);
  for (const gate of FIRMAMENT_GATES) {
    if (progress >= gate.threshold) continue;
    if (!gate.satisfied(lf, figment)) return gate;
  }
  return undefined;
};

/**
 * Cap a desired progress value at the next unmet gate's threshold so the bar
 * stops just below the gate rather than blowing past it.
 */
export const capProgressByGates = (
  lf: LifeFlourishingState | undefined,
  desired: number,
): number => {
  const figment = getActiveFigment(lf);
  let cap = 100;
  for (const gate of FIRMAMENT_GATES) {
    if (!gate.satisfied(lf, figment)) {
      cap = Math.min(cap, gate.threshold);
    }
  }
  return Math.min(desired, cap);
};

/** True when the requested expand action would currently be blocked by a gate. */
export const isExpandBlockedByGate = (
  lf: LifeFlourishingState | undefined,
  progress: number,
): boolean => {
  return progress >= (getBlockingGate(lf, progress)?.threshold ?? Infinity);
};
