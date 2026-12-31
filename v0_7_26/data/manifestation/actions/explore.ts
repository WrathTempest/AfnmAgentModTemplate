import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const exploreAction: ManifestationAction = {
  kind: 'explore',
  aspect: 'agency',
  weight: 0.9,
  precheck: (ctx) =>
    !!(findBuilding(ctx.location, 'mysticalRegion') ?? findBuilding(ctx.location, 'expedition')),
  resolve(ctx): ManifestationActionResult | null {
    const candidate =
      findBuilding(ctx.location, 'mysticalRegion') ??
      findBuilding(ctx.location, 'expedition');
    if (!candidate) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const building = buildingNameFor(candidate, 'the wilds');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Pushed deep into {building} and stepped out into a chamber three centuries deep in unbroken dark.', vars, 'manifestation-log'),
              tr('Found a buried shrine inside {building} whose seal matched a temple a province away, a connection unknown to local scholars.', vars, 'manifestation-log'),
              tr('Traced a story passage at {building} all the way to its conclusion and walked into a hidden valley well off every published map.', vars, 'manifestation-log'),
              tr('Descended a stair inside {building} that the local surveyors had argued over for years, and brought back rubbings of the carvings at its foot.', vars, 'manifestation-log'),
              tr('Climbed a peak in {building} that the local guide had refused, and named it in the lifeform\'s own journal at the summit.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Pushed past where the maps stopped at {building} and came back with a fistful of strange seeds.', vars, 'manifestation-log'),
              tr('Found a path at {building} buried under a generation of weeds.', vars, 'manifestation-log'),
              tr('Mapped one new corner of {building} by hand and called it a good day\'s work.', vars, 'manifestation-log'),
              tr('Crossed {building} in a single stretch and described the route to a startled guide afterward.', vars, 'manifestation-log'),
              tr('Climbed a brittle face inside {building} that two parties had refused before and stood at the top in the failing light.', vars, 'manifestation-log'),
              tr('Traced a shallow stream through {building} all the way to a hidden pool and drank from it before turning back.', vars, 'manifestation-log'),
              tr('Found an old shrine at the deepest reach of {building} and rang the rusted bell hanging over it once, gently.', vars, 'manifestation-log'),
              tr('Ranged across a low ridge of {building} at dawn and saw a valley nobody at the guide post had heard of.', vars, 'manifestation-log'),
              tr('Got their bearings at {building} from the stars when the morning fog blanked everything else and walked out by noon.', vars, 'manifestation-log'),
              tr('Discovered a small cluster of glowing fungi deep in {building} and brought back enough samples to fill a satchel.', vars, 'manifestation-log'),
            ]
          : [
              tr('Got turned around at {building} and spent the afternoon finding their own footprints.', vars, 'manifestation-log'),
              tr('Pushed too deep into {building} and had to come back the easy way, bruised and humbled.', vars, 'manifestation-log'),
              tr('Searched {building} end to end and came back with a story instead of the prize.', vars, 'manifestation-log'),
              tr('Was driven out of {building} by something half-glimpsed in the deeper dark.', vars, 'manifestation-log'),
              tr('Fell through a rotted floorboard in an old ruin at {building} and spent the next hour crawling out of the cellar.', vars, 'manifestation-log'),
              tr('Ran out of rope at the worst possible drop inside {building} and had to climb back the way they had come, hand over hand.', vars, 'manifestation-log'),
              tr('Lost a pack on a windy ledge at {building} when the strap broke and watched it sail away over the long fall.', vars, 'manifestation-log'),
              tr('Pushed through dense growth at {building} into a clearing already occupied and backed out very, very slowly.', vars, 'manifestation-log'),
              tr('Mistook a meandering side branch of {building} for the main path and finished the day half a li from where they had hoped.', vars, 'manifestation-log'),
              tr('Got soaked through fording a rising stream inside {building} and turned back at the chill, the far bank still a long step away.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
