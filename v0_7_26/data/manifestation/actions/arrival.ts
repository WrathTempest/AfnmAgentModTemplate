import { tr } from '../../../util/translation';
import type {
  ManifestationActionContext,
  ManifestationActionResult,
} from './actionTypes';
import { buildingNameFor, pickLine, ucFirst } from './shared';

/**
 * Special non-registered action used when the manifestation arrives at a
 * new location. Always returns a valid result; never awards an aspect.
 * Invoked directly by the monthly tick, not through the action registry.
 */
export const arrivalAction = (ctx: ManifestationActionContext): ManifestationActionResult => {
  const location = ctx.location;
  const characterMention = ctx.characters.find((c) => c.relationship !== 'Hostile');
  const enemyMention = location.enemies?.[0];
  const buildingMention = location.buildings?.[0];
  const locDisplay = location.displayName ?? location.name;

  if (characterMention) {
    const character = characterMention.character.displayName ?? characterMention.character.name;
    const vars = { location: locDisplay, character };
    return {
      text: pickLine(ctx, [
        tr('Arrived at {location} just as {character} was crossing the path and traded a long, careful look.', vars, 'manifestation-log'),
        tr('Walked into {location} and was the first thing {character} noticed all morning.', vars, 'manifestation-log'),
        tr('Stepped onto the road at {location} and slowed when they recognised {character} ahead.', vars, 'manifestation-log'),
        tr('Reached {location} as {character} was leaving the gatehouse and turned right around to walk a little of the way with them.', vars, 'manifestation-log'),
        tr('Arrived at {location} dusty from the road and found {character} pouring tea on the steps, with an extra cup.', vars, 'manifestation-log'),
        tr('Stepped into {location} during a small festival and was caught by {character} for a dance before they could set down their pack.', vars, 'manifestation-log'),
        tr('Arrived at {location} in time to see {character} arguing with a vendor and joined the queue to wait it out, amused.', vars, 'manifestation-log'),
        tr('Walked into {location} on a dim morning and was hailed by {character} from a high window, waving them in for shelter.', vars, 'manifestation-log'),
        tr('Reached {location} just behind {character} on the same road and ended up sharing the last hour of the walk.', vars, 'manifestation-log'),
        tr('Stepped through the gate of {location} and found {character} already pointing out a quiet inn before any greeting had passed.', vars, 'manifestation-log'),
      ]),
      success: false,
      aspect: 'creativity',
    };
  }
  if (enemyMention) {
    const vars = { location: locDisplay, enemy: enemyMention.enemy.name };
    return {
      text: pickLine(ctx, [
        tr('Arrived at {location} and caught the {enemy} scent on the wind before anything else.', vars, 'manifestation-log'),
        tr('Stepped into {location} and noted where a {enemy} had passed two hours before.', vars, 'manifestation-log'),
        tr('Crested the ridge into {location} with a hand already on a weapon, a {enemy} growling somewhere below.', vars, 'manifestation-log'),
        tr('Reached {location} as a hunter passed them on the road, warning of a {enemy} in the hollow east of the gate.', vars, 'manifestation-log'),
        tr('Walked into {location} along a track scuffed with {enemy} prints, fresh enough that the rain had not touched them yet.', vars, 'manifestation-log'),
        tr('Arrived at {location} in time to hear a {enemy} call somewhere in the canopy and tightened the strap on their pack.', vars, 'manifestation-log'),
        tr('Reached {location} as the village watch was burning a {enemy} carcass on the green and slowed to read the wounds.', vars, 'manifestation-log'),
        tr('Stepped into {location} during a hush that any traveller knew meant a {enemy} had passed close by.', vars, 'manifestation-log'),
        tr('Arrived at {location} and counted three {enemy} trails crossing the main road inside the first hundred paces.', vars, 'manifestation-log'),
        tr('Crossed into {location} on a moonless night with the scratch of {enemy} claws somewhere in the dark behind them.', vars, 'manifestation-log'),
      ]),
      success: false,
      aspect: 'creativity',
    };
  }
  if (buildingMention) {
    const building = buildingNameFor(buildingMention, ucFirst(buildingMention.kind));
    const vars = { location: locDisplay, building };
    return {
      text: pickLine(ctx, [
        tr('Arrived at {location} and stopped beside {building} to take in the shape of the place.', vars, 'manifestation-log'),
        tr('Reached {location} just before dusk and ducked under the eaves of {building} to rest.', vars, 'manifestation-log'),
        tr('Walked into {location} and made straight for {building} without stopping to ask where it was.', vars, 'manifestation-log'),
        tr('Arrived at {location} at midday and found {building} already busy with locals at their second meal.', vars, 'manifestation-log'),
        tr('Reached {location} in a thin rain and pushed open the heavy door of {building} for the warm light inside.', vars, 'manifestation-log'),
        tr('Stepped into {location} and counted the lanterns at {building} as a small ritual of arrival.', vars, 'manifestation-log'),
        tr('Walked into {location} on a market day and threaded the crowd over to {building} by feel.', vars, 'manifestation-log'),
        tr('Arrived at {location} long after dark and slept on the lee side of {building}, pack for a pillow.', vars, 'manifestation-log'),
        tr('Reached {location} along the high road and circled {building} once on foot before knocking at the front step.', vars, 'manifestation-log'),
        tr('Stepped into {location} and stood across the square from {building} for a while, getting the measure of who came and went.', vars, 'manifestation-log'),
      ]),
      success: false,
      aspect: 'creativity',
    };
  }
  const vars = { location: locDisplay };
  return {
    text: pickLine(ctx, [
      tr('Arrived at {location} and set down their pack with the slow care of someone planning to stay a while.', vars, 'manifestation-log'),
      tr('Reached {location} as the light was turning and stood at the edge for a long moment.', vars, 'manifestation-log'),
      tr('Walked into {location} by the long way and grinned at the path they had taken.', vars, 'manifestation-log'),
      tr('Arrived at {location} barefoot, having traded their boots somewhere on the road for a meal and a story.', vars, 'manifestation-log'),
      tr('Reached {location} ahead of a thunderstorm and found shelter under the broadest tree at the edge of the path.', vars, 'manifestation-log'),
      tr('Stepped into {location} singing under their breath and earned a few curious looks from the locals on the way through.', vars, 'manifestation-log'),
      tr('Arrived at {location} on a road they had taken once before, surprised by how much of it they had forgotten.', vars, 'manifestation-log'),
      tr('Reached {location} with a stray dog at their heel and shared the last of a meat bun with it before going in.', vars, 'manifestation-log'),
      tr('Walked into {location} during a quiet evening and the silence of the place felt earned, lived-in.', vars, 'manifestation-log'),
      tr('Arrived at {location} after three days of hard walking and sat in the dirt at the gate to catch their breath.', vars, 'manifestation-log'),
    ]),
    success: false,
    aspect: 'creativity',
  };
};
