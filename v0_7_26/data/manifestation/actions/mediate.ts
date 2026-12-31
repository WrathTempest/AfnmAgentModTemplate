import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const mediateAction: ManifestationAction = {
  kind: 'mediate',
  aspect: 'empathy',
  weight: 0.7,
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
              tr('Settled a feud between {a} and {b} that had run for generations and got both families to break bread at the same table.', vars, 'manifestation-log'),
              tr('Mediated {a} and {b} through a wrong so old its origins had blurred, and saw them speak the same forgiveness over tea.', vars, 'manifestation-log'),
              tr('Brokered a marriage between {a} and {b}\'s households that ended a quiet war and made the village twice the place it had been.', vars, 'manifestation-log'),
              tr('Hosted {a} and {b} through a single careful afternoon that the village would tell stories about for years.', vars, 'manifestation-log'),
              tr('Drafted a peace between {a} and {b} so clear that the magistrate adopted the language for the next three disputes.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Sat {a} and {b} down on opposite sides of the same table and kept them there until they were laughing at the same thing.', vars, 'manifestation-log'),
              tr('Carried {a}\'s side of the argument to {b} in plain words and brought back something almost like an apology.', vars, 'manifestation-log'),
              tr('Stepped between {a} and {b} before the quarrel got bigger and somehow walked away with both of them owing them a small favour.', vars, 'manifestation-log'),
              tr('Listened to {a} and {b} explain the same disagreement four times each, then named the misunderstanding so plainly that it dissolved between them.', vars, 'manifestation-log'),
              tr('Hosted {a} and {b} for a meal of three slow courses and watched them shake hands somewhere between the second and the third.', vars, 'manifestation-log'),
              tr('Drafted a written agreement between {a} and {b} on a single sheet and got both of them to sign with the same brush.', vars, 'manifestation-log'),
              tr('Held a hard mirror up to {a} about {b} and the same to {b} about {a}, kindly enough that both took it.', vars, 'manifestation-log'),
              tr('Brokered a small swap between {a} and {b}\'s households that solved the older grievance behind both their faces.', vars, 'manifestation-log'),
              tr('Walked {a} and {b} through their long quarrel from the very first slight and pointed to the place where the misreading had begun.', vars, 'manifestation-log'),
              tr('Let {a} and {b} shout themselves hoarse in their kitchen and offered tea when both of them had nothing left to say.', vars, 'manifestation-log'),
            ]
          : [
              tr('Tried to mediate between {a} and {b} and ended up with both of them angry at them instead.', vars, 'manifestation-log'),
              tr('Repeated {a}\'s words to {b} with one wrong inflection and watched a thin truce shatter on the spot.', vars, 'manifestation-log'),
              tr('Stood between {a} and {b} until both of them walked away in different directions, the silence heavy behind them.', vars, 'manifestation-log'),
              tr('Thought they understood the quarrel between {a} and {b} and learned, halfway in, that it ran deeper than either had let on.', vars, 'manifestation-log'),
              tr('Took {a}\'s side too early at the table and lost {b}\'s ear for the rest of the evening.', vars, 'manifestation-log'),
              tr('Made a joke at the wrong moment in the room with {a} and {b} and watched the air go thin between all three of them.', vars, 'manifestation-log'),
              tr('Sat with {a} and {b} in a tea house and saw the quarrel jump tables when neighbours overheard the wrong line.', vars, 'manifestation-log'),
              tr('Accidentally agreed with {a} on a small point in front of {b} and saw all the previous afternoon\'s patience evaporate.', vars, 'manifestation-log'),
              tr('Mediated between {a} and {b} until both of them turned, in the same breath, and asked them to leave the room.', vars, 'manifestation-log'),
              tr('Brought up a relevant precedent between {a} and {b} that turned out to be a sore memory for both households.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
