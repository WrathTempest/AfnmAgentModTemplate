import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, realmIndex, rollCritical, rollSuccess } from './shared';

export const sparAction: ManifestationAction = {
  kind: 'spar',
  aspect: 'empathy',
  weight: 1.1,
  precheck: (ctx) =>
    ctx.characters.some(
      (c) => c.relationship !== 'Hostile' && !!c.character.definitions[0],
    ),
  resolve(ctx): ManifestationActionResult | null {
    const opponents = ctx.characters.filter((c) => {
      const def = c.character.definitions[0];
      if (!def) return false;
      return c.relationship !== 'Hostile';
    });
    if (opponents.length === 0) return null;
    const target = pickFrom(ctx.rng, opponents);
    if (!target) return null;
    const def = target.character.definitions[0];
    const opponentRealm = def ? realmIndex(def.realm) : realmIndex(ctx.playerRealm);
    const success = rollSuccess(ctx, 'empathy', opponentRealm);
    const critical = success && rollCritical(ctx, 'empathy');
    const targetName = target.character.displayName ?? target.character.name;
    const vars = { target: targetName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Sparred {target} in front of the dojo and disarmed them three times in three different ways, the third drawing applause.', vars, 'manifestation-log'),
              tr('Matched {target} stance for stance and finished the bout having taught more than they had set out to learn.', vars, 'manifestation-log'),
              tr('Ended a long bout with {target} on a technique so clean the head instructor walked over to ask where they had learned it.', vars, 'manifestation-log'),
              tr('Sparred {target} through a complete formula of attacks, every counter slipping past them, then bowed and helped them up.', vars, 'manifestation-log'),
              tr('Dominated a three-round bout with {target} so cleanly that the watching students clapped at the end of the second.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Caught {target} on the second exchange and both of them ended up laughing in the dust.', vars, 'manifestation-log'),
              tr('Held their ground against {target} long enough to be invited back next week.', vars, 'manifestation-log'),
              tr('Ended the bout with {target} on a clean draw and the kind of bow that means we will do this again.', vars, 'manifestation-log'),
              tr('Threw {target} on a feint they had been practicing for a month and walked off the mat grinning.', vars, 'manifestation-log'),
              tr('Read {target}\'s favourite opening across the first three exchanges and turned it into the finishing throw.', vars, 'manifestation-log'),
              tr('Sparred {target} through the rain on a stone courtyard and won on a slip that {target} insisted afterward was deliberate.', vars, 'manifestation-log'),
              tr('Traded blows with {target} for a quarter-hour and shared a flask of cold tea on the bench at the end.', vars, 'manifestation-log'),
              tr('Caught {target}\'s wrist mid-strike and held the bout still for a long second before stepping back to bow.', vars, 'manifestation-log'),
              tr('Stood up after a hard exchange with {target} bleeding from the nose and laughing about a technique they had just understood.', vars, 'manifestation-log'),
              tr('Sparred {target} silent and finished the bout with both of them sitting in the dust, breath coming back at last.', vars, 'manifestation-log'),
              tr('Sparred {target} in a forest clearing well after dusk and finished by the light of two oil lanterns set on stumps.', vars, 'manifestation-log'),
              tr('Met {target} at first light on the practice square with dew still on the boards and ended the bout watching the sun come up over the wall.', vars, 'manifestation-log'),
              tr('Borrowed a wooden sword from {target}\'s rack and used it well enough that they offered it back as a keepsake.', vars, 'manifestation-log'),
              tr('Worked {target} from one corner of the dojo to the other across a long bout and stopped when the head instructor rang the bell.', vars, 'manifestation-log'),
              tr('Sparred {target} on a stretch of riverbank at low water and finished on a throw the bank watchers talked about for the rest of the afternoon.', vars, 'manifestation-log'),
              tr('Traded sets with {target} during a festival match and split the prize basket between them after the third round.', vars, 'manifestation-log'),
              tr('Sparred {target} with mismatched weapons, a long spear against their short knives, and found the timing on the third exchange.', vars, 'manifestation-log'),
              tr('Pinned a kick of {target}\'s mid-air on a hooking sweep and walked off the mat with both of them rubbing at the bruise.', vars, 'manifestation-log'),
              tr('Finished a hard bout with {target} sharing a bowl of cold noodles on the dojo step.', vars, 'manifestation-log'),
              tr('Sparred {target} until their knuckles ached, called the draw, and walked back to the bathhouse together.', vars, 'manifestation-log'),
            ]
          : [
              tr('Took three of {target}\'s strikes in a row and ended the bout sitting in the dirt, smiling anyway.', vars, 'manifestation-log'),
              tr('Got an honest beating from {target} and came back the next day to ask why.', vars, 'manifestation-log'),
              tr('Broke off the spar with {target} after the second fall and limped home thinking.', vars, 'manifestation-log'),
              tr('Chased {target} the whole bout and landed only glancing taps, then laughed about it with them after.', vars, 'manifestation-log'),
              tr('Overcommitted on a counter against {target} and went face-first into the mat to a round of polite applause.', vars, 'manifestation-log'),
              tr('Pulled a muscle reaching for a low kick against {target} and yielded the round limping to the bench.', vars, 'manifestation-log'),
              tr('Dropped their guard at the wrong moment with {target} and tasted the practice sword on their chin.', vars, 'manifestation-log'),
              tr('Tried a flashy move on {target} that the village kids had taught them and learned at once it had been a joke.', vars, 'manifestation-log'),
              tr('Lost their footing on a wet stone mid-bout with {target} and finished the spar with mud caked along one cheek.', vars, 'manifestation-log'),
              tr('Got disarmed by {target} on a single textbook move and bowed lower than usual at the end.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
