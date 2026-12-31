import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const forageAction: ManifestationAction = {
  kind: 'forage',
  aspect: 'creativity',
  weight: 1,
  precheck: (ctx) => !!findBuilding(ctx.location, 'herbField'),
  resolve(ctx): ManifestationActionResult | null {
    const herbField = findBuilding(ctx.location, 'herbField');
    if (!herbField) return null;
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const building = buildingNameFor(herbField, 'the herb field');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Pulled a rare flowering specimen out of a hidden hollow at {building} and carried it home in cupped hands, careful as a flame.', vars, 'manifestation-log'),
              tr('Traced a faint perfume across {building} to a plant the gardener had only heard of and harvested every leaf with care.', vars, 'manifestation-log'),
              tr('Broke through a curtain of vines at {building} into a wild patch of herbs at peak yield, the leaves heavy with oil.', vars, 'manifestation-log'),
              tr('Found an ancient mother-plant at {building} so old its bark had grown moss, and harvested one ceremonial sprig.', vars, 'manifestation-log'),
              tr('Gathered a satchel of rarities at {building} that made the gardener whistle when laid out on the bench.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Crouched in the wet rows at {building} until knees ached, then stood up with a small bright handful.', vars, 'manifestation-log'),
              tr('Worked the edges of {building} that the gardener leaves alone, and came back smelling of broken stems and luck.', vars, 'manifestation-log'),
              tr('Caught the dew at {building} before sunrise and filled both pockets in an hour.', vars, 'manifestation-log'),
              tr('Traded a story with the gardener at {building} and walked the rows with permission, twice as fast.', vars, 'manifestation-log'),
              tr('Followed the bees at {building} to a stand of late-blooming stems the gardener had overlooked all summer.', vars, 'manifestation-log'),
              tr('Dug for an hour in the shaded corner of {building} and came up with a root the size of their wrist.', vars, 'manifestation-log'),
              tr('Climbed the back wall of {building} on a hunch and harvested a whole vine the gardener had given up on.', vars, 'manifestation-log'),
              tr('Foraged at {building} through a light fog and gathered a bundle so fresh the leaves still wept water at the stems.', vars, 'manifestation-log'),
              tr('Chased down a hare into the thickets behind {building} and brought back herbs they would not have found in the rows.', vars, 'manifestation-log'),
              tr('Found a rare patch flowering out of season at {building} and harvested it with the slow care of a thief in a temple.', vars, 'manifestation-log'),
            ]
          : [
              tr('Spent the afternoon at {building} and came up with a handful of picked-over stalks.', vars, 'manifestation-log'),
              tr('Got chased off the back row at {building} by a gardener with a long bamboo stick.', vars, 'manifestation-log'),
              tr('Mistook a weed for the real thing at {building} and went home with empty pockets and a story for the gardener.', vars, 'manifestation-log'),
              tr('Dropped the gathered bunch crossing a puddle outside {building} and watched it scatter.', vars, 'manifestation-log'),
              tr('Got swarmed by midges at {building} and stumbled out scratching, the basket half-empty.', vars, 'manifestation-log'),
              tr('Pulled a stalk too hard at {building} and uprooted three good plants alongside the one they had wanted.', vars, 'manifestation-log'),
              tr('Caught their sleeve on a thorn at {building} and tore both fabric and skin while the gathered handful spilled.', vars, 'manifestation-log'),
              tr('Mistook a slope for a path at {building} and slid all the way down on their backside, the herbs lost to the mud.', vars, 'manifestation-log'),
              tr('Foraged at {building} until dusk and realised at the gate that the day\'s pick had no scent worth keeping.', vars, 'manifestation-log'),
              tr('Disturbed a snake in the long grass at {building} and ran back to the rows shaken, the gathered bundle forgotten in the field.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
