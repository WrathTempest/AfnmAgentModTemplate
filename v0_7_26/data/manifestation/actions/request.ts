import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import type { RequestBoardBuilding } from '../../../types/location';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const requestAction: ManifestationAction = {
  kind: 'request',
  aspect: 'agency',
  weight: 1,
  precheck: (ctx) => !!findBuilding(ctx.location, 'requestBoard'),
  resolve(ctx): ManifestationActionResult | null {
    const board = findBuilding(ctx.location, 'requestBoard') as RequestBoardBuilding | undefined;
    if (!board) return null;
    const pool = board.requests?.[ctx.playerRealm] ?? [];
    if (pool.length === 0) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const building = buildingNameFor(board, 'the request board');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Finished a {building} posting that had cost three prior cultivators their reputations, and brought the proof in with one shoulder out of dust.', vars, 'manifestation-log'),
              tr('Cleared a hard contract from {building} so thoroughly that the clerk pinned it to the wall as a model for future writers.', vars, 'manifestation-log'),
              tr('Completed a {building} job and an unpaid related one, returning both inside the same afternoon.', vars, 'manifestation-log'),
              tr('Delivered a {building} contract a week ahead of every estimate and got their name added to the senior roll on the spot.', vars, 'manifestation-log'),
              tr('Took on a posting from {building} that named the target by reputation and brought back the prize with a careful, written explanation.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Pulled a posting off {building} before the ink was dry and saw the job through by nightfall.', vars, 'manifestation-log'),
              tr('Took a job at {building} that had been passed over twice and finished it cleanly.', vars, 'manifestation-log'),
              tr('Brought back proof from a {building} job that had defeated two cultivators before.', vars, 'manifestation-log'),
              tr('Signed at {building}, walked out, and was back two days later with the work done.', vars, 'manifestation-log'),
              tr('Finished a hard contract from {building} a day early and used the spare day to track down a related lead nobody had paid them for.', vars, 'manifestation-log'),
              tr('Took a tracker\'s posting at {building} and brought back the quarry alive, which the clerk had to consult three books to price.', vars, 'manifestation-log'),
              tr('Accepted three small jobs off {building} in a single morning and ran them back to back like a market route.', vars, 'manifestation-log'),
              tr('Chose the most boring posting at {building} on purpose and finished it so well the foreman asked them back.', vars, 'manifestation-log'),
              tr('Pulled a yellowed escort job off the back of {building} that everyone had forgotten and delivered the package by sunset.', vars, 'manifestation-log'),
              tr('Cleared a posting at {building} that named two cultivators by name as having failed and brought back the artefact without a scratch.', vars, 'manifestation-log'),
            ]
          : [
              tr('Took a posting from {building} and came back unpaid, with the work still half-finished.', vars, 'manifestation-log'),
              tr('Signed for work at {building} and dragged it past the deadline by a day.', vars, 'manifestation-log'),
              tr('Chased a {building} job halfway across the prefecture and lost the trail.', vars, 'manifestation-log'),
              tr('Brought the wrong proof back to {building} and got laughed off the steps.', vars, 'manifestation-log'),
              tr('Signed up for a job from {building} that turned out to be three jobs in one and bowed out after the first.', vars, 'manifestation-log'),
              tr('Took a hunting contract off {building} and ran into weather that pinned them in a cave for three days, the quarry long gone.', vars, 'manifestation-log'),
              tr('Delivered the right work to the wrong office near {building} and lost half the reward in clerical waiting.', vars, 'manifestation-log'),
              tr('Accepted a posting at {building} that turned out to be a personal grudge of the clerk\'s, and walked away when they realised.', vars, 'manifestation-log'),
              tr('Took a courier job from {building} and dropped the pouch crossing a creek. The parchment was illegible by the time they fished it out.', vars, 'manifestation-log'),
              tr('Signed for a {building} job and had it pulled out from under them when a senior cultivator claimed it on the way out the door.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
