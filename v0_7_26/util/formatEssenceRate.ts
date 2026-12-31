import { WorldAspectEssence } from '../types/worldAspect';
import { t } from './translation';

/**
 * Formats an aspect's essence generation as a human-readable rate.
 * Fractional `perMonth` rates render as "1 every N months" rather than a raw
 * per-month fraction.
 */
export function formatEssenceRate(gen: WorldAspectEssence): string {
  if (gen.perMonth >= 1) {
    return t('{essence} ({n}/mo)', { essence: gen.essence, n: gen.perMonth });
  }
  return t('{essence} (1 per {m} months)', {
    essence: gen.essence,
    m: Math.round(1 / gen.perMonth),
  });
}
