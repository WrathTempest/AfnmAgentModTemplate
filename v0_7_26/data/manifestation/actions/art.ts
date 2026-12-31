import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickLine, rollCritical, rollSuccess } from './shared';

export const artAction: ManifestationAction = {
  kind: 'art',
  aspect: 'creativity',
  weight: 0.6,
  precheck: () => true,
  resolve(ctx): ManifestationActionResult | null {
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const location = ctx.location.displayName ?? ctx.location.name;
    const vars = { location };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Finished a single perfect verse about {location} and a passing scholar copied it onto their own scroll on the spot.', vars, 'manifestation-log'),
              tr('Sculpted a tiny figure of {location} that drew three travellers off the road to ask after the artist.', vars, 'manifestation-log'),
              tr('Painted {location} in light alone, three quick strokes that a master in the crowd asked to buy on the spot.', vars, 'manifestation-log'),
              tr('Composed a song about {location} so true that the locals adopted it as their own by the second verse.', vars, 'manifestation-log'),
              tr('Carved a panel of {location} into a temple beam and the priest left a coin pouch at the foot of the carving by way of thanks.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Caught the long shadow of {location} on a folded square of paper and surprised themselves with how true it came out.', vars, 'manifestation-log'),
              tr('Sang a wandering line about {location} until they could remember the whole verse.', vars, 'manifestation-log'),
              tr('Chalked a small figure of {location} onto a flat stone and walked off as the first drops began to fall.', vars, 'manifestation-log'),
              tr('Carved a stranger\'s name and the date into a piece of bone outside {location}, slow and deliberate.', vars, 'manifestation-log'),
              tr('Painted the dawn over {location} in three quick strokes that landed exactly where they had aimed.', vars, 'manifestation-log'),
              tr('Sketched the crooked silhouette of {location} on the back of a borrowed letter and pocketed the page.', vars, 'manifestation-log'),
              tr('Cut a story of {location} into willow bark and watched a passing child copy them across the lane.', vars, 'manifestation-log'),
              tr('Recited a poem about {location} aloud and two listeners stopped to commit it to memory beside them.', vars, 'manifestation-log'),
              tr('Blew a tune about {location} on a bone whistle and a passing rider reined in to listen all the way to the end.', vars, 'manifestation-log'),
              tr('Shaped a small clay figure of a {location} traveller and gave it to the next child who asked, palms still wet.', vars, 'manifestation-log'),
              tr('Tied a strip of dyed cloth to a fencepost at {location} and sketched the ridgeline across it in the last clean hour of afternoon light.', vars, 'manifestation-log'),
              tr('Carved a short story of {location} along the side of a fallen log and left the chisel marks bright against the dark wood.', vars, 'manifestation-log'),
              tr('Sang an old harvest song at the {location} campfire and finished it to a quiet circle who had stopped their conversations to listen.', vars, 'manifestation-log'),
              tr('Ground a pinch of red earth from {location} into a pigment and used it to mark a clean line on the back of a borrowed page.', vars, 'manifestation-log'),
              tr('Held two cupped hands against a lantern at {location} and threw a rabbit\'s shape onto the wall sharp enough that a child gasped.', vars, 'manifestation-log'),
              tr('Folded a paper {location} traveller from a worn map sheet and handed it to a passing apprentice on the road.', vars, 'manifestation-log'),
              tr('Sat at {location} and wrote out a list of small joys until the page was full on both sides.', vars, 'manifestation-log'),
              tr('Tapped two flat stones against a hollow reed at {location} and got a rhythm that two passersby joined in clapping.', vars, 'manifestation-log'),
              tr('Pulled a stick of charcoal from the {location} cookfire and drew a complete face onto a smoothed plank in a single sitting.', vars, 'manifestation-log'),
              tr('Practiced calligraphy in the dust outside {location} with a borrowed brush, the strokes drying on the wind as fast as they were made.', vars, 'manifestation-log'),
            ]
          : [
              tr('Tried to set {location} down in ink and ended up with stained hands and a torn sheet.', vars, 'manifestation-log'),
              tr('Hummed at {location} for an hour and gave up on the tune halfway through.', vars, 'manifestation-log'),
              tr('Broke three brushes at {location} and packed up as the last good light slid off the rocks.', vars, 'manifestation-log'),
              tr('Started a poem about {location} and crossed every line out before they reached the third.', vars, 'manifestation-log'),
              tr('Carved a figure of {location} into soft wood and watched the grain split clean through it.', vars, 'manifestation-log'),
              tr('Mixed too much water into the ink at {location} and left a smeared grey mess across the page.', vars, 'manifestation-log'),
              tr('Played a wrong note in the {location} tune and a passing dog yowled back at them in flat disagreement.', vars, 'manifestation-log'),
              tr('Tried to whistle along with the wind at {location} and only managed a thin, wet sputter.', vars, 'manifestation-log'),
              tr('Sketched {location} from the wrong angle and the lines tangled into a knot they could only laugh at.', vars, 'manifestation-log'),
              tr('Sat down to write at {location} and forgot every word they had wanted to put to paper.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
