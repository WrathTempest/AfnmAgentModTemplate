import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const gossipAction: ManifestationAction = {
  kind: 'gossip',
  aspect: 'empathy',
  weight: 0.8,
  precheck: (ctx) => ctx.characters.filter((c) => c.relationship !== 'Hostile').length >= 2,
  resolve(ctx): ManifestationActionResult | null {
    const friendly = ctx.characters.filter((c) => c.relationship !== 'Hostile');
    if (friendly.length < 2) return null;
    const a = pickFrom(ctx.rng, friendly);
    if (!a) return null;
    const others = friendly.filter((c) => c.character.name !== a.character.name);
    const b = pickFrom(ctx.rng, others);
    if (!b) return null;
    const success = rollSuccess(ctx, 'empathy');
    const critical = success && rollCritical(ctx, 'empathy');
    const aName = a.character.displayName ?? a.character.name;
    const bName = b.character.displayName ?? b.character.name;
    const vars = { a: aName, b: bName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Brought {a} a piece of news about {b} that turned a chance acquaintance into a partnership the whole street would remember.', vars, 'manifestation-log'),
              tr('Stitched together rumours from {a} and {b} into a single true picture that earned them a private nod from the town\'s elder.', vars, 'manifestation-log'),
              tr('Sat between {a} and {b} for an evening and engineered the matchmaking of a generation in three patient courses.', vars, 'manifestation-log'),
              tr('Carried a careful piece of {a}\'s past to {b} and unlocked a friendship that had been held back by misremembered slights.', vars, 'manifestation-log'),
              tr('Relayed an important warning between {a} and {b} that turned a brewing disaster aside from both households.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Sat between {a} and {b} for an evening and read the town by the pauses between their stories.', vars, 'manifestation-log'),
              tr('Carried a small kindness from {a} to {b} and watched it open a door that had been closed for a year.', vars, 'manifestation-log'),
              tr('Listened to {a} talk about {b}, then to {b} talk about {a}, and held the two halves quietly.', vars, 'manifestation-log'),
              tr('Let {a} and {b} forget they were there and learned how each of them spoke when alone with a friend.', vars, 'manifestation-log'),
              tr('Brought {a} a piece of news about {b} that turned a sullen month into an afternoon of relieved laughter.', vars, 'manifestation-log'),
              tr('Matched {a}\'s favourite drink to {b}\'s preferred snack and engineered a chance meeting that improved both their weeks.', vars, 'manifestation-log'),
              tr('Stitched a half-told story from {a} together with a thread from {b}\'s past and saw both faces light at the joining.', vars, 'manifestation-log'),
              tr('Sat through a long tea with {a} and {b} and earned a private nod from the older one at the door.', vars, 'manifestation-log'),
              tr('Relayed a true compliment from {a} to {b} word for word and watched {b} carry it the rest of the day in a careful smile.', vars, 'manifestation-log'),
              tr('Put down the right rumour at the right table near {a} and {b} and ended a stale feud between two strangers in passing.', vars, 'manifestation-log'),
            ]
          : [
              tr('Tried to keep up with {a} and {b}\'s long history and ended up nodding politely through most of it.', vars, 'manifestation-log'),
              tr('Mixed up {a}\'s name with {b}\'s twice and decided to keep quiet after that.', vars, 'manifestation-log'),
              tr('Repeated a story from {a} to {b} and learned at once it had been a confidence spoiled in the telling.', vars, 'manifestation-log'),
              tr('Caught the edge of an old argument between {a} and {b} and stepped well clear of it.', vars, 'manifestation-log'),
              tr('Let slip a small thing {a} had said and watched {b}\'s face go shut as a temple gate at dusk.', vars, 'manifestation-log'),
              tr('Laughed at a joke between {a} and {b} a heartbeat late and saw both faces turn to them with patient, polite eyes.', vars, 'manifestation-log'),
              tr('Got drawn into a quarrel between {a} and {b} by accident and could not figure out which side of the table to defend.', vars, 'manifestation-log'),
              tr('Brought {a} a piece of gossip about {b} that turned out to be six months stale and watched a tired half-smile follow.', vars, 'manifestation-log'),
              tr('Mistook silence between {a} and {b} for comfort and filled it with the wrong story for the room.', vars, 'manifestation-log'),
              tr('Repeated a piece of {b}\'s news to {a} a few hours too early and saw a planned surprise crumble across the table.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
