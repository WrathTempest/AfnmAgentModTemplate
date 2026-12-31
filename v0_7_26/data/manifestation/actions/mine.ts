import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import type { MineBuilding } from '../../../types/location';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const mineAction: ManifestationAction = {
  kind: 'mine',
  aspect: 'agency',
  weight: 0.7,
  precheck: (ctx) => !!findBuilding(ctx.location, 'mine'),
  resolve(ctx): ManifestationActionResult | null {
    const mine = findBuilding(ctx.location, 'mine') as MineBuilding | undefined;
    if (!mine) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const building = buildingNameFor(mine, 'the mine');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Pried a crystal the size of a fist out of a hidden seam at {building}, the light catching it from every direction at once.', vars, 'manifestation-log'),
              tr('Cleared a wall at {building} and found a pocket of cut-quality stones missing from the surveyor\'s book entirely.', vars, 'manifestation-log'),
              tr('Struck a vein of pure ore at {building} that the foreman insisted on showing to the whole shift before it was touched.', vars, 'manifestation-log'),
              tr('Unearthed a fossilised shard at {building} that drew a scholar all the way from the prefectural seat by the end of the week.', vars, 'manifestation-log'),
              tr('Hauled out three loads of rare ore from {building} in a single day and laid them on the foreman\'s desk in a heap.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Worked a side seam at {building} for half a day and pried something bright loose at the end of it.', vars, 'manifestation-log'),
              tr('Swung the pick at {building} until their arms shook and came up holding something worth the ache.', vars, 'manifestation-log'),
              tr('Caught a vein at {building} that the day shift had walked past three times.', vars, 'manifestation-log'),
              tr('Crawled deeper into {building} than they should have and emerged grinning, dusty, lucky.', vars, 'manifestation-log'),
              tr('Listened to the rock at {building} until they could tell where the ore wanted to be opened and saved themselves three hours of digging.', vars, 'manifestation-log'),
              tr('Found a forgotten chamber at the back of {building} with a clean white seam running floor to ceiling.', vars, 'manifestation-log'),
              tr('Timed their swings at {building} to the steady drip of water from above and worked a corner clean by lantern-light.', vars, 'manifestation-log'),
              tr('Drilled three holes in the right places at {building} and brought a hard pillar down in one slow, satisfying motion.', vars, 'manifestation-log'),
              tr('Traded a flask of liquor to a tired veteran at {building} for the location of a side passage richer than the main face.', vars, 'manifestation-log'),
              tr('Cleared a cave-in single-handedly at {building} and was the first to walk into the chamber behind it.', vars, 'manifestation-log'),
            ]
          : [
              tr('Hauled rubble out of {building} all day and came up with a handful of dust.', vars, 'manifestation-log'),
              tr('Dropped the pick at {building} after the third broken handle and called it a loss.', vars, 'manifestation-log'),
              tr('Took a wrong turn deep in {building} and spent the afternoon finding their way back.', vars, 'manifestation-log'),
              tr('Chipped half a wall down at {building} and watched the rest collapse into the seam they wanted.', vars, 'manifestation-log'),
              tr('Mistook fool\'s glitter for the real thing at {building} and hauled a sack of glittering nothing all the way home.', vars, 'manifestation-log'),
              tr('Got caught in a small slide at {building} and spent half an hour digging themselves out of their own loose work.', vars, 'manifestation-log'),
              tr('Ran out of lamp oil deep in {building} and felt their way back along the wall to fresh air, the ore left where it sat.', vars, 'manifestation-log'),
              tr('Broke the head off their pick on a chunk of harder stone at {building} and had to walk the long way back for a replacement.', vars, 'manifestation-log'),
              tr('Stepped into a flooded gallery at {building} and lost half a day\'s gear to the dark water.', vars, 'manifestation-log'),
              tr('Dug a side passage at {building} that turned out to lead back into a worked-out chamber, the whole circle wasted.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
