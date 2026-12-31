import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickLine } from './shared';

/**
 * Universal fallback action. Idle entries award 0 to any aspect; the
 * 'creativity' aspect label here is bookkeeping only. Weighted very low so
 * it only resolves when every other action has returned null.
 */
export const idleAction: ManifestationAction = {
  kind: 'idle',
  aspect: 'creativity',
  weight: 0.001,
  resolve(ctx): ManifestationActionResult {
    const location = ctx.location.displayName ?? ctx.location.name;
    const vars = { location };
    return {
      text: pickLine(ctx, [
        tr('Stilled themselves at {location} and let an hour drift past, untouched.', vars, 'manifestation-log'),
        tr('Sat on the lip of {location} and counted the clouds drifting south.', vars, 'manifestation-log'),
        tr('Watched the lanterns at {location} burn down one wick at a time, mind quiet as the smoke.', vars, 'manifestation-log'),
        tr('Found a flat rock outside {location} and stayed on it until the shadows had crossed the path.', vars, 'manifestation-log'),
        tr('Let the day pass at {location} with their hands folded in their lap.', vars, 'manifestation-log'),
        tr('Dozed in the shade at {location} and woke up with grass marks pressed into one cheek.', vars, 'manifestation-log'),
        tr('Watched a single ant carry a leaf clean across the courtyard of {location} and called it a successful afternoon.', vars, 'manifestation-log'),
        tr('Listened to the wind move through the eaves of {location} for the best part of an hour and went home rested.', vars, 'manifestation-log'),
        tr('Sat by a quiet stream near {location} and watched their reflection break and re-knit with each ripple.', vars, 'manifestation-log'),
        tr('Held a tea bowl at {location} until it went cold in their hands, the brew warming nothing but the cup.', vars, 'manifestation-log'),
      ]),
      success: false,
      aspect: 'creativity',
    };
  },
};
