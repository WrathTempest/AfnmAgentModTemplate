import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const plantAction: ManifestationAction = {
  kind: 'plant',
  aspect: 'agency',
  weight: 0.7,
  precheck: (ctx) => !!findBuilding(ctx.location, 'herbField'),
  resolve(ctx): ManifestationActionResult | null {
    const herbField = findBuilding(ctx.location, 'herbField');
    if (!herbField) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const building = buildingNameFor(herbField, 'the herb field');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Brought in a harvest at {building} so heavy the gardener had to fetch extra baskets at the gate.', vars, 'manifestation-log'),
              tr('Grew a bloom at {building} that was sent the next morning to a temple, with a small note attached.', vars, 'manifestation-log'),
              tr('Produced a row of fruit at {building} so fat the local market judged it best of season before any of it had been picked.', vars, 'manifestation-log'),
              tr('Cultivated a strain at {building} that a passing herbalist offered to name after the lifeform itself.', vars, 'manifestation-log'),
              tr('Harvested a single perfect specimen at {building} and pressed it for safekeeping in a borrowed book, careful as a relic.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Dug fresh rows at {building} and watered them by hand, one at a time, the slow way.', vars, 'manifestation-log'),
              tr('Re-laid the broken edge of {building} and got the gardener\'s rare, full-faced nod.', vars, 'manifestation-log'),
              tr('Planted at {building} until their back gave out, then sat in the dirt and watched the wind.', vars, 'manifestation-log'),
              tr('Matched the gardener\'s rhythm at {building} for half an afternoon, learning the trick by watching the spade.', vars, 'manifestation-log'),
              tr('Grafted a stubborn cutting at {building} that the gardener had given up on and saw two new leaves by week\'s end.', vars, 'manifestation-log'),
              tr('Hauled buckets of compost into {building} at dawn and turned a tired bed back into rich, dark soil before noon.', vars, 'manifestation-log'),
              tr('Planted a row at {building} along a hidden water line and watched the seedlings come up faster than any of the others.', vars, 'manifestation-log'),
              tr('Sang an old planting song over the new beds at {building} and the gardener, hearing it, joined in at the chorus.', vars, 'manifestation-log'),
              tr('Fixed an irrigation channel at {building} that had been crooked for two seasons, smoothing the flow with their bare hands.', vars, 'manifestation-log'),
              tr('Laid out a new mosaic of beds at {building} along the slope and won a place name on the gardener\'s wall chart.', vars, 'manifestation-log'),
            ]
          : [
              tr('Planted a whole row at {building} only for a sudden rain to wash half of it sideways.', vars, 'manifestation-log'),
              tr('Mistimed the season at {building} and watched the seedlings shrivel where they sat.', vars, 'manifestation-log'),
              tr('Laid the rows at {building} too close together and the gardener silently re-did the lot.', vars, 'manifestation-log'),
              tr('Forgot to water at {building} for one day, came back, and forgot for another.', vars, 'manifestation-log'),
              tr('Confused two cuttings at {building} and ended up with a row of decorative weeds where the medicinal stock should have stood.', vars, 'manifestation-log'),
              tr('Tilled the wrong patch at {building} and unearthed a careful arrangement the gardener had been growing for years.', vars, 'manifestation-log'),
              tr('Planted on a frost morning at {building} and watched the night finish what the cold had begun.', vars, 'manifestation-log'),
              tr('Pruned too deep at {building} and left three old plants looking sorry for themselves through autumn.', vars, 'manifestation-log'),
              tr('Dropped a seedling tray at {building} and spent the rest of the hour transplanting tangled roots into wrong soil.', vars, 'manifestation-log'),
              tr('Got the planting depth wrong at {building} on every row and only realised when the gardener pointed it out the next morning.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
