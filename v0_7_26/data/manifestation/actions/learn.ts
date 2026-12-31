import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickLine, rollCritical, rollSuccess } from './shared';

export const learnAction: ManifestationAction = {
  kind: 'learn',
  aspect: 'creativity',
  weight: 0.8,
  precheck: (ctx) =>
    ctx.characters.some((c) => {
      const def = c.character.definitions[0];
      if (!def) return false;
      if (def.kind !== 'neutral' && def.kind !== 'companion') return false;
      return 'craftingInteraction' in def && (def.craftingInteraction?.length ?? 0) > 0;
    }),
  resolve(ctx): ManifestationActionResult | null {
    const teacher = ctx.characters.find((c) => {
      const def = c.character.definitions[0];
      if (!def) return false;
      if (def.kind !== 'neutral' && def.kind !== 'companion') return false;
      return 'craftingInteraction' in def && (def.craftingInteraction?.length ?? 0) > 0;
    });
    if (!teacher) return null;
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const teacherName = teacher.character.displayName ?? teacher.character.name;
    const vars = { teacher: teacherName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Watched {teacher} demonstrate a technique three times and added a small refinement that made {teacher} sit back, thoughtful.', vars, 'manifestation-log'),
              tr('Took {teacher}\'s lesson home and arrived the next morning with an improvement the older one had failed to find.', vars, 'manifestation-log'),
              tr('Understood {teacher}\'s craft well enough to teach a passing apprentice a piece of it before lunch.', vars, 'manifestation-log'),
              tr('Learned the foundation of {teacher}\'s art so well that a senior practitioner remarked on it from across the workshop.', vars, 'manifestation-log'),
              tr('Caught the spirit behind {teacher}\'s lesson and produced a piece of work that made {teacher} reach for their own brush in return.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Sat beside {teacher} until the workshop was dark, learning the rhythm of their hands by sight alone.', vars, 'manifestation-log'),
              tr('Copied {teacher}\'s grip on the third try and felt the difference travel all the way up the wrist.', vars, 'manifestation-log'),
              tr('Earned a single nod from {teacher} and walked out feeling taller than the door.', vars, 'manifestation-log'),
              tr('Brought {teacher} a small problem to solve, then learned twice as much from the solving as from the answer.', vars, 'manifestation-log'),
              tr('Ran the kiln for {teacher} all afternoon and got a private lesson in return when the last batch came out.', vars, 'manifestation-log'),
              tr('Held a tool for {teacher} long enough to see the work from inside and felt their whole grasp of it tilt sideways.', vars, 'manifestation-log'),
              tr('Repeated a phrase {teacher} had used in passing, then turned it over for an hour and arrived at something new of their own.', vars, 'manifestation-log'),
              tr('Sat at {teacher}\'s elbow through a hard repair and came away with the knack of saving a piece halfway through.', vars, 'manifestation-log'),
              tr('Asked {teacher} one careful question at the right moment and got a full afternoon\'s worth of answer for the price of patience.', vars, 'manifestation-log'),
              tr('Mirrored {teacher}\'s stance for an hour and caught the small adjustments that the books had skipped over.', vars, 'manifestation-log'),
            ]
          : [
              tr('Watched {teacher} work for hours and lost the rhythm of the hands every time they tried to match it.', vars, 'manifestation-log'),
              tr('Asked {teacher} the wrong question and got a polite, useless answer.', vars, 'manifestation-log'),
              tr('Tried to follow what {teacher} was doing and put the tool down backwards three times before giving up.', vars, 'manifestation-log'),
              tr('Was sent home from {teacher}\'s bench with a smile and instructions to come back later.', vars, 'manifestation-log'),
              tr('Dropped the tool on the third attempt and saw {teacher} look away to spare them the embarrassment of meeting eyes.', vars, 'manifestation-log'),
              tr('Mistook {teacher}\'s demonstration for the test itself and answered the wrong half of the lesson.', vars, 'manifestation-log'),
              tr('Sat through a long explanation from {teacher} and walked out with more questions than they had brought in.', vars, 'manifestation-log'),
              tr('Broke a piece of {teacher}\'s workbench equipment on the way to a third attempt and spent the lesson apologising.', vars, 'manifestation-log'),
              tr('Ran out of patience for {teacher}\'s slow pace and skipped two steps that turned out to matter.', vars, 'manifestation-log'),
              tr('Tried to impress {teacher} with a flourish at the end and lost their grip on the work in front of half the workshop.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
