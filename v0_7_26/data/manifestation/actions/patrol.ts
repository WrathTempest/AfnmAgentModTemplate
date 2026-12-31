import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickLine, rollCritical, rollSuccess } from './shared';

export const patrolAction: ManifestationAction = {
  kind: 'patrol',
  aspect: 'agency',
  weight: 0.9,
  precheck: (ctx) => (ctx.location.enemies?.length ?? 0) > 0,
  resolve(ctx): ManifestationActionResult | null {
    if (!ctx.location.enemies || ctx.location.enemies.length === 0) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const location = ctx.location.displayName ?? ctx.location.name;
    const vars = { location };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Dismantled a small bandit ring forming on the outskirts of {location} in a single night and left their leader tied at the watch post by dawn.', vars, 'manifestation-log'),
              tr('Caught a hidden cache of weapons on a back road near {location} and turned in a list of every name on the contraband ledger.', vars, 'manifestation-log'),
              tr('Walked the bounds of {location} from dusk to dawn and finished by escorting a frightened child home with three would-be raiders trailing behind them, hands bound.', vars, 'manifestation-log'),
              tr('Broke up an organised raid on {location} alone, the local watch arriving only to take statements.', vars, 'manifestation-log'),
              tr('Cleared a stretch of road around {location} so thoroughly that the next month\'s caravan passed through with every traveller relaxed and chatting.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Walked the bounds of {location} from dusk to dawn and turned three threats back with a look alone.', vars, 'manifestation-log'),
              tr('Kept {location} clear by being seen, and learned that night about the weight of a watching presence.', vars, 'manifestation-log'),
              tr('Caught one creature creeping toward the road at {location} and steered it the other way with a single hard look.', vars, 'manifestation-log'),
              tr('Watched the dangerous edge of {location} all night and went home knowing the road behind them was safer for it.', vars, 'manifestation-log'),
              tr('Cut a clean line of warning marks along the edge of {location} that any reasonable beast would heed.', vars, 'manifestation-log'),
              tr('Broke up a small ambush forming on the road into {location} by walking through it whistling, unconcerned.', vars, 'manifestation-log'),
              tr('Carried a child back from the dangerous edge of {location} who had wandered too far and got them home before the parents had finished worrying.', vars, 'manifestation-log'),
              tr('Doused three small fires on the outskirts of {location} before any of them could reach the dry brush.', vars, 'manifestation-log'),
              tr('Read the tracks at {location} and rerouted the morning patrol away from a deadfall before anyone got hurt.', vars, 'manifestation-log'),
              tr('Walked the perimeter of {location} so often that the local guards started timing their breaks by them.', vars, 'manifestation-log'),
            ]
          : [
              tr('Lost a trail at {location} and went home unsure whether the danger had passed or only moved on.', vars, 'manifestation-log'),
              tr('Walked {location} all night and was woken by news of the very thing they had been there to prevent.', vars, 'manifestation-log'),
              tr('Stood watch at {location} and learned, by morning, how it feels to be in the wrong place.', vars, 'manifestation-log'),
              tr('Fell into a doze at the edge of {location} and missed a passing thing they ought to have seen.', vars, 'manifestation-log'),
              tr('Mistook a herder\'s lantern for a marauder on the road outside {location} and chased the wrong figure half a li.', vars, 'manifestation-log'),
              tr('Held the wrong gate at {location} all evening while the real trouble passed through the back of the village.', vars, 'manifestation-log'),
              tr('Got drawn into a long conversation with a sentry near {location} and lost the half-hour the patrol had needed.', vars, 'manifestation-log'),
              tr('Slipped on a patch of frost on the path around {location} and finished the night limping back to a fire they should have left earlier.', vars, 'manifestation-log'),
              tr('Blew the warning horn at {location} a beat too late and watched the response come on the heels of the trouble.', vars, 'manifestation-log'),
              tr('Drew the wrong conclusion from a fresh set of tracks at {location} and led the watch to an empty hollow while the real intruders moved unopposed.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
