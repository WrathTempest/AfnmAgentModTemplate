import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, realmIndex, rollCritical, rollSuccess } from './shared';

export const fightAction: ManifestationAction = {
  kind: 'fight',
  aspect: 'agency',
  weight: 1.2,
  precheck: (ctx) => (ctx.location.enemies?.length ?? 0) > 0,
  resolve(ctx): ManifestationActionResult | null {
    const enemies = ctx.location.enemies ?? [];
    if (enemies.length === 0) return null;
    const pick = pickFrom(ctx.rng, enemies);
    if (!pick) return null;
    const opponentRealm = realmIndex(pick.enemy.realm);
    const success = rollSuccess(ctx, 'agency', opponentRealm);
    const critical = success && rollCritical(ctx, 'agency');
    const enemy = pick.enemy.name;
    const location = ctx.location.displayName ?? ctx.location.name;
    const vars = { enemy, location };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Cut a path through three {enemy} at {location} while the first was still falling, every motion exact.', vars, 'manifestation-log'),
              tr('Faced a pack of {enemy} at {location} and walked out across the clearing with the only set of standing footprints.', vars, 'manifestation-log'),
              tr('Broke a {enemy} apart at {location} in one extended motion that left even the watching ravens silent.', vars, 'manifestation-log'),
              tr('Read a {enemy} attack three beats ahead at {location} and ended it as the strike began to form.', vars, 'manifestation-log'),
              tr('Ended a {enemy} at {location} so fast the second moved up uncertain, then bolted back into the trees.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Tracked a {enemy} through the brush at {location} and brought it down at the first opening.', vars, 'manifestation-log'),
              tr('Met a {enemy} at the edge of {location} and walked away with a story and a torn sleeve.', vars, 'manifestation-log'),
              tr('Ran a {enemy} ragged across {location} until it stopped to breathe and ended the chase there.', vars, 'manifestation-log'),
              tr('Took a {enemy} apart in three exchanges at {location} and stood over it for a moment, almost surprised.', vars, 'manifestation-log'),
              tr('Baited a {enemy} into the open at {location} with a stone tossed across the ravine and finished it in the bright noon sun.', vars, 'manifestation-log'),
              tr('Caught a {enemy} mid-leap at {location} and brought it down so cleanly the carcass barely scuffed the dirt.', vars, 'manifestation-log'),
              tr('Drove a {enemy} into a narrow defile at {location} and ended the fight against a wall it could not climb.', vars, 'manifestation-log'),
              tr('Stood their ground when a pair of {enemy} came on at {location} and put both down before the second had committed.', vars, 'manifestation-log'),
              tr('Read a {enemy}\'s lunge a beat before it landed at {location} and slipped a clean strike under its guard for the finish.', vars, 'manifestation-log'),
              tr('Chased a {enemy} into a flooded paddy at {location} and ended the fight knee-deep in mud, victorious and filthy.', vars, 'manifestation-log'),
              tr('Stalked a {enemy} for half a morning through the brush at {location} and ended it from cover with one clean shot.', vars, 'manifestation-log'),
              tr('Set a snare across a {enemy} game trail at {location} and finished it on the trigger with the cord still drawn tight.', vars, 'manifestation-log'),
              tr('Climbed a ridge above {location}, marked a {enemy} below, and brought it down with a thrown spear on the second try.', vars, 'manifestation-log'),
              tr('Drew a {enemy} away from a pair of cubs at {location} and put it down well clear of the den.', vars, 'manifestation-log'),
              tr('Chased a {enemy} across an iced creek at {location} and finished it where the {enemy} sprawled on the slick stone.', vars, 'manifestation-log'),
              tr('Caught a {enemy} drinking at a pool at {location} and ended the fight while the water still held a clean reflection of the sky.', vars, 'manifestation-log'),
              tr('Trapped a {enemy} between two boulders at {location} and worked it down with patient strikes from outside its reach.', vars, 'manifestation-log'),
              tr('Faced a {enemy} at {location} that had taken down a wandering cultivator the week before and ended it on the same patch of mossy stone.', vars, 'manifestation-log'),
              tr('Met a {enemy} in pouring rain at {location} and slipped a strike home as it shook water from its hide.', vars, 'manifestation-log'),
              tr('Walked away from a {enemy} fight at {location} with a steaming claw mark down one arm and the kill secured behind them.', vars, 'manifestation-log'),
            ]
          : [
              tr('Crossed a {enemy} at {location} and pulled back bruised when it broke off the chase first.', vars, 'manifestation-log'),
              tr('Fought a {enemy} all the way across {location} and lost the trail in the trees, empty-handed.', vars, 'manifestation-log'),
              tr('Took two bad hits from a {enemy} at {location} and limped to a stream to wash the blood off.', vars, 'manifestation-log'),
              tr('Squared up with a {enemy} at {location} and ended the day sitting on a rock, counting losses.', vars, 'manifestation-log'),
              tr('Caught a {enemy} unawares at {location} and watched it turn the moment around in a single, ugly motion.', vars, 'manifestation-log'),
              tr('Broke a weapon clean across a {enemy}\'s spine at {location} and had to flee on bare hands when reinforcements appeared.', vars, 'manifestation-log'),
              tr('Chased a {enemy} into rougher ground at {location} and rolled an ankle the moment the footing changed.', vars, 'manifestation-log'),
              tr('Got cornered by a {enemy} in a blind hollow at {location} and clawed their way out with a story and two cracked ribs.', vars, 'manifestation-log'),
              tr('Faced a {enemy} pack at {location} and pulled back at the second wave, bleeding from a shoulder gash.', vars, 'manifestation-log'),
              tr('Took a {enemy}\'s strike on a guard that should have held at {location}, and tasted the dirt for the trouble.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
