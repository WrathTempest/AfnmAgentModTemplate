import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, rollCritical, rollSuccess } from './shared';

export const escortAction: ManifestationAction = {
  kind: 'escort',
  aspect: 'empathy',
  weight: 0.7,
  precheck: (ctx) => ctx.characters.some((c) => c.relationship !== 'Hostile'),
  resolve(ctx): ManifestationActionResult | null {
    const friendly = ctx.characters.filter((c) => c.relationship !== 'Hostile');
    if (friendly.length === 0) return null;
    const target = pickFrom(ctx.rng, friendly);
    if (!target) return null;
    const success = rollSuccess(ctx, 'empathy');
    const critical = success && rollCritical(ctx, 'empathy');
    const targetName = target.character.displayName ?? target.character.name;
    const vars = { target: targetName };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Brought {target} through a stretch of road known for ambushes and arrived at the next gate with both of them whistling.', vars, 'manifestation-log'),
              tr('Guided {target} across a storm-swollen pass that had killed two travellers the year before, dry under the cloak the whole way.', vars, 'manifestation-log'),
              tr('Carried {target} on their shoulders the last three li through a snow drift and laid them down warm at the inn door.', vars, 'manifestation-log'),
              tr('Talked {target} through a long, dangerous river crossing and was met on the far side by a small celebration.', vars, 'manifestation-log'),
              tr('Routed {target} around a known bandit camp at night, every step muted by careful placing, and saw them home before the moon set.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Walked beside {target} all the way to the next ridge and filled the hour with small talk.', vars, 'manifestation-log'),
              tr('Kept the wolves off {target}\'s back at the treeline and slipped away while {target} kept walking.', vars, 'manifestation-log'),
              tr('Carried half of {target}\'s pack the long way home and waved off the thanks at the gate.', vars, 'manifestation-log'),
              tr('Saw {target} safely to where they were going and turned back at the bend, eyes set on the road home.', vars, 'manifestation-log'),
              tr('Carried {target} on their back across a flood-fast creek and set them down on dry stone, both of them dripping and laughing.', vars, 'manifestation-log'),
              tr('Stood between {target} and a band of road thieves on a dim mountain path and watched the bandits decide elsewhere was safer.', vars, 'manifestation-log'),
              tr('Guided {target} through a fog so thick the trees vanished, voice steady the whole way.', vars, 'manifestation-log'),
              tr('Navigated {target} around a flooded bridge by a goat track they had memorised the season before.', vars, 'manifestation-log'),
              tr('Talked {target} through a long, cold night under a lean-to and had a fire going at first light without ceremony.', vars, 'manifestation-log'),
              tr('Got {target} to their elderly mother\'s door an hour before the storm broke and earned a hot bowl for the trouble.', vars, 'manifestation-log'),
            ]
          : [
              tr('Offered to walk {target} home and was politely told the road was already known.', vars, 'manifestation-log'),
              tr('Took the wrong fork escorting {target} and added an extra hour to both their days.', vars, 'manifestation-log'),
              tr('Walked {target} into a small disaster and helped them out of it again, apologising the whole way.', vars, 'manifestation-log'),
              tr('Fell behind escorting {target} and arrived after they had already gone in.', vars, 'manifestation-log'),
              tr('Got {target}\'s mule spooked on a narrow shelf and spent the better part of an hour walking it back from the edge.', vars, 'manifestation-log'),
              tr('Chose the scenic route to escort {target} and watched the sky turn against them at the worst possible bend.', vars, 'manifestation-log'),
              tr('Dropped {target}\'s pack into a stream crossing it and pulled out a wet, ruined bundle on the other bank.', vars, 'manifestation-log'),
              tr('Lost the lantern halfway home escorting {target} and finished the walk by feel along a fence line.', vars, 'manifestation-log'),
              tr('Got into a needless argument with {target} on the road home and was left to walk back alone from the next village.', vars, 'manifestation-log'),
              tr('Mistook a side road for the main path and led {target} half a day off their route before realising the mistake.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'empathy',
    };
  },
};
