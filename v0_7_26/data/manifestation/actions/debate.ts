import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const debateAction: ManifestationAction = {
  kind: 'debate',
  aspect: 'empathy',
  weight: 0.7,
  precheck: (ctx) => ctx.characters.some((c) => c.relationship !== 'Hostile'),
  resolve(ctx): ManifestationActionResult | null {
    const friendly = ctx.characters.filter((c) => c.relationship !== 'Hostile');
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
              tr('Debated {target} long enough to walk them all the way from one position to its opposite, in good faith.', vars, 'manifestation-log'),
              tr('Argued a single thread with {target} until {target} put down their cup and admitted to a long-held wrong view.', vars, 'manifestation-log'),
              tr('Changed {target}\'s entire approach to a craft in the space of two careful conversations.', vars, 'manifestation-log'),
              tr('Debated {target} through a thunderstorm and emerged with a position they had built together over the course of the storm.', vars, 'manifestation-log'),
              tr('Laid out a case so clean that {target} began quoting them to their own students the next week.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Argued with {target} for half an evening and ended up understanding their own position better than they had at the start.', vars, 'manifestation-log'),
              tr('Took the opposite side of {target}\'s point on purpose and they both left having moved an inch toward each other.', vars, 'manifestation-log'),
              tr('Changed {target}\'s mind about one small thing and bought them tea in return for the favour.', vars, 'manifestation-log'),
              tr('Let {target} change their mind about something and felt the shape of the world shift slightly.', vars, 'manifestation-log'),
              tr('Matched {target} point for point through a whole bottle of plum wine and ended the night with a sober shared truth.', vars, 'manifestation-log'),
              tr('Drew a careful diagram on a tea-stained napkin for {target} and watched the argument fold inward toward agreement.', vars, 'manifestation-log'),
              tr('Conceded one well-chosen line to {target} early in the debate and built the rest of their case on the ground gained.', vars, 'manifestation-log'),
              tr('Reframed the entire question for {target} in three sentences and watched the old answer fall away in front of both of them.', vars, 'manifestation-log'),
              tr('Pressed {target} on the weakest link in a long chain of reasoning and was rewarded with a slow, considered laugh.', vars, 'manifestation-log'),
              tr('Debated {target} until the lanterns burned down and walked out at dawn with a new ally on a hard topic.', vars, 'manifestation-log'),
            ]
          : [
              tr('Argued with {target} past the point where either of them was listening and watched the conversation go cold.', vars, 'manifestation-log'),
              tr('Said one thing too sharp to {target} and carried the weight of it for the rest of the night.', vars, 'manifestation-log'),
              tr('Lost a debate to {target} and went home unsure whether the loss had taught them something or just stung.', vars, 'manifestation-log'),
              tr('Dug their heels in against {target} on a point they barely cared about and lost half the evening to it.', vars, 'manifestation-log'),
              tr('Reached for a clever quotation against {target} and misremembered it badly enough that the whole room paused.', vars, 'manifestation-log'),
              tr('Got out-talked by {target} on a topic they had thought was their own ground and went home sulking quietly.', vars, 'manifestation-log'),
              tr('Mixed up two of {target}\'s past statements and watched a hard-won point shatter against the correction.', vars, 'manifestation-log'),
              tr('Took {target}\'s example out of context to prove a side argument and lost the main thread in the doing.', vars, 'manifestation-log'),
              tr('Circled the same disagreement with {target} for three hours and finished with both of them hoarse and unconvinced.', vars, 'manifestation-log'),
              tr('Conceded too much to {target} too early and spent the rest of the conversation defending positions they had already let go.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
