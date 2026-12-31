import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const helpAction: ManifestationAction = {
  kind: 'help',
  aspect: 'empathy',
  weight: 1,
  precheck: (ctx) =>
    ctx.characters.some(
      (c) =>
        c.relationship === 'Friendly' ||
        c.relationship === 'Neutral' ||
        c.relationship === 'Intimate',
    ),
  resolve(ctx): ManifestationActionResult | null {
    const friendly = ctx.characters.filter(
      (c) =>
        c.relationship === 'Friendly' ||
        c.relationship === 'Neutral' ||
        c.relationship === 'Intimate',
    );
    if (friendly.length === 0) return null;
    const target = pickFrom(ctx.rng, friendly);
    if (!target) return null;
    const success = rollSuccess(ctx, 'empathy');
    const critical = success && rollCritical(ctx, 'empathy');
    const targetName = target.character.displayName ?? target.character.name;
    const vars = { target: targetName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Pulled {target} out of a burning rafter at the last possible moment and got them clear with only soot on their face.', vars, 'manifestation-log'),
              tr('Caught {target} on the edge of a high balcony and pulled them back from a fall the railing should have prevented.', vars, 'manifestation-log'),
              tr('Found {target} alone in a flooded culvert and carried them out a heartbeat ahead of the next wave down the channel.', vars, 'manifestation-log'),
              tr('Performed three rounds of breath work on {target} after a poisoning and was rewarded with a slow, blinking return to colour.', vars, 'manifestation-log'),
              tr('Talked {target} down off a worst-night-of-their-life decision and stayed with them until dawn turned the room blue.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Carried water for {target} and stayed long enough to hear the story attached to it.', vars, 'manifestation-log'),
              tr('Fixed a hinge on {target}\'s door and left before the thanks could turn into a meal.', vars, 'manifestation-log'),
              tr('Listened to {target} for the better part of an afternoon and kept their answers to a single word at a time.', vars, 'manifestation-log'),
              tr('Found {target} on a bad day and made a worse day into a small one.', vars, 'manifestation-log'),
              tr('Mended {target}\'s torn cloak in the corner of the room and pressed it back into their hands warm from the lamp.', vars, 'manifestation-log'),
              tr('Sat up with {target} through a fever and was at the door with porridge when the dawn came.', vars, 'manifestation-log'),
              tr('Watched {target}\'s children for the morning and had a clean kitchen and three sleeping kids by the time {target} returned.', vars, 'manifestation-log'),
              tr('Walked {target} through a brutal letter to write and helped them find the line that made the rest fall into place.', vars, 'manifestation-log'),
              tr('Carried {target}\'s heaviest sack from the market to the door and refused payment with a shrug at the doorway.', vars, 'manifestation-log'),
              tr('Talked {target} down off a bad decision with a slow, sideways story and went home before the relief could turn into thanks.', vars, 'manifestation-log'),
            ]
          : [
              tr('Offered {target} a hand and was politely waved off with a tight, kind smile.', vars, 'manifestation-log'),
              tr('Made {target}\'s small problem bigger by mistake and apologised twice before slipping away.', vars, 'manifestation-log'),
              tr('Stayed too long with {target} and watched the silence go from peaceful to awkward.', vars, 'manifestation-log'),
              tr('Missed the need {target} kept hinting at and left feeling half a step behind.', vars, 'manifestation-log'),
              tr('Tried to fix {target}\'s broken pot with a clever trick and left them with two halves instead of one.', vars, 'manifestation-log'),
              tr('Interrupted {target}\'s thought at the wrong moment and saw a clear-eyed plan dissolve back into worry.', vars, 'manifestation-log'),
              tr('Offered {target} the wrong sort of advice for the wrong sort of trouble and was shown to the door, gently.', vars, 'manifestation-log'),
              tr('Stumbled over an old grievance {target} had thought buried and spent the rest of the visit trying to bury it again.', vars, 'manifestation-log'),
              tr('Arrived at {target}\'s house with the right intention and the wrong gift and watched the smile fade slowly through the doorway.', vars, 'manifestation-log'),
              tr('Tried to comfort {target} in the same way a friend had once comforted them and learned at once how badly it fit.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
