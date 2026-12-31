import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const observeAction: ManifestationAction = {
  kind: 'observe',
  aspect: 'creativity',
  weight: 0.7,
  precheck: (ctx) => ctx.characters.length > 0,
  resolve(ctx): ManifestationActionResult | null {
    if (ctx.characters.length === 0) return null;
    const target = pickFrom(ctx.rng, ctx.characters);
    if (!target) return null;
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const targetName = target.character.displayName ?? target.character.name;
    const vars = { target: targetName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Watched {target} make a single small choice and understood, all at once, the shape of an entire technique they used.', vars, 'manifestation-log'),
              tr('Caught {target} demonstrating a piece of footwork to a child and saw the missing key to a long-held question of their own.', vars, 'manifestation-log'),
              tr('Sat with {target} through a difficult conversation and learned the foundation of empathy that {target} had carried in silence.', vars, 'manifestation-log'),
              tr('Watched {target} hesitate before crossing a threshold and read the whole history of their family in the pause.', vars, 'manifestation-log'),
              tr('Observed {target} for a single quiet hour and walked away with notes that would shape the next month of their own practice.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Watched {target} work for an hour and learned three details that only watching could teach.', vars, 'manifestation-log'),
              tr('Sat across the square from {target} in silence and walked away thinking about hands.', vars, 'manifestation-log'),
              tr('Followed {target} at a distance and learned what kind of person they were from how they crossed a bridge.', vars, 'manifestation-log'),
              tr('Watched {target} make the same small choice twice and understood why on the third.', vars, 'manifestation-log'),
              tr('Caught {target} talking to a child the way they spoke to elders and realised something quiet about the whole town.', vars, 'manifestation-log'),
              tr('Watched {target} settle a dispute among strangers with a single sentence and committed the sentence to memory.', vars, 'manifestation-log'),
              tr('Tracked {target} through a market crowd from a balcony and learned how a careful person reads a street.', vars, 'manifestation-log'),
              tr('Sat beside {target} on a long ride and learned more about the road from {target}\'s posture than from any map.', vars, 'manifestation-log'),
              tr('Watched {target} eat a small meal at a roadside stall and learned what a calm person looked like up close.', vars, 'manifestation-log'),
              tr('Stood at the back of a room with {target} for an evening and watched the whole party turn slowly toward them, one guest at a time.', vars, 'manifestation-log'),
              tr('Watched {target} repair a broken cart wheel by the side of the road and learned three small tricks worth keeping.', vars, 'manifestation-log'),
              tr('Stood at a teahouse counter behind {target} and learned more about how a request gets refused gracefully than from any tutor.', vars, 'manifestation-log'),
              tr('Followed {target} through the morning market and watched how they chose between two stalls selling the same thing.', vars, 'manifestation-log'),
              tr('Caught {target} writing a letter at a window seat and watched their hand pause at the same word three times before it landed.', vars, 'manifestation-log'),
              tr('Sat beside a fountain while {target} fed scraps to half a dozen stray cats and noted which one {target} preferred.', vars, 'manifestation-log'),
              tr('Watched {target} tend a small altar at the roadside and learned a step of the offering they had been doing wrong for years.', vars, 'manifestation-log'),
              tr('Followed {target} into a quiet courtyard and watched them practice a single technique alone for an hour, the form sharpening with each pass.', vars, 'manifestation-log'),
              tr('Sat near {target} on a bench at dusk and learned how a tired person holds their shoulders to keep the day off them.', vars, 'manifestation-log'),
              tr('Watched {target} count out copper coins for a beggar and remembered the careful, unhurried pace of it for a long time afterward.', vars, 'manifestation-log'),
              tr('Stood at a railing above {target} as they crossed a busy street and tracked how their path opened the crowd before them.', vars, 'manifestation-log'),
            ]
          : [
              tr('Watched {target} for a long time and walked off with the lesson stuck behind their teeth.', vars, 'manifestation-log'),
              tr('Lost {target} in the crowd just as the moment they had been waiting for arrived.', vars, 'manifestation-log'),
              tr('Stared too long at {target} and was waved off with a sharp, friendly word.', vars, 'manifestation-log'),
              tr('Thought they were learning something from {target} and realised at dusk they had only been daydreaming.', vars, 'manifestation-log'),
              tr('Mistook the back of {target}\'s coat for someone else and followed the wrong figure half a li before catching themselves.', vars, 'manifestation-log'),
              tr('Watched {target} from a teahouse window for hours and was charged for three pots before the lesson made any sense.', vars, 'manifestation-log'),
              tr('Was spotted shadowing {target} by {target}\'s small dog, which barked them out of the alley.', vars, 'manifestation-log'),
              tr('Fell asleep waiting for {target} to come back outside and missed the very thing they had stayed to watch.', vars, 'manifestation-log'),
              tr('Watched {target} for an afternoon and walked home with a wrong impression that took weeks to undo.', vars, 'manifestation-log'),
              tr('Sat in the rain to keep eyes on {target} and caught a cold that finished the lesson before it had begun.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
