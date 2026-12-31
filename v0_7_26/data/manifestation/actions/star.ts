import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickLine, rollCritical, rollSuccess } from './shared';

export const starAction: ManifestationAction = {
  kind: 'star',
  aspect: 'agency',
  weight: 1.3,
  precheck: (ctx) => !!ctx.fallenStar.activeSites[ctx.location.name],
  resolve(ctx): ManifestationActionResult | null {
    const site = ctx.fallenStar.activeSites[ctx.location.name];
    if (!site) return null;
    const success = rollSuccess(ctx, 'agency');
    const critical = success && rollCritical(ctx, 'agency');
    const location = ctx.location.displayName ?? ctx.location.name;
    const vars = { location };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Cut all the way down into the molten heart of the {location} star and walked out with a glowing core fragment in their gauntlet.', vars, 'manifestation-log'),
              tr('Cleared the {location} star of three creatures in a single descent and emerged with the rarest shard kind known to the realm.', vars, 'manifestation-log'),
              tr('Mapped the {location} star inside and out in a single hard day and brought back enough material for a master-craft order.', vars, 'manifestation-log'),
              tr('Fought to the deepest chamber of the {location} star and pulled out a shard that hummed quietly in the dark of their pack on the way home.', vars, 'manifestation-log'),
              tr('Ended the {location} star\'s active phase entirely, walking out with an armful of high-grade shards under a sky going cold.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Cut a path into the fallen star at {location} and pulled something burning back into the open air.', vars, 'manifestation-log'),
              tr('Climbed alone into the crater at {location} and came out the other side with a shard the size of a fist.', vars, 'manifestation-log'),
              tr('Faced down a creature crawling out of the {location} star and put it back where it came from.', vars, 'manifestation-log'),
              tr('Held the edge of the {location} star for an hour and got the measure of it before walking in.', vars, 'manifestation-log'),
              tr('Broke through a wall of glassy slag at the {location} star and stepped into a chamber that still rang with the impact.', vars, 'manifestation-log'),
              tr('Timed their run on the {location} star to the slow pulse of its heat and reached the core during a single cold beat.', vars, 'manifestation-log'),
              tr('Wrestled a shard free from the {location} star\'s heart with a length of green-treated rope and dragged it out a span at a time.', vars, 'manifestation-log'),
              tr('Drew off three lesser creatures from the {location} star and let the bait do the work while they slipped past to the prize.', vars, 'manifestation-log'),
              tr('Mapped the safe corridors of the {location} star in a single afternoon and walked back out the way an honest road would have run.', vars, 'manifestation-log'),
              tr('Cracked open a sealed pocket of the {location} star and let the pressure vent across the rim before stepping inside.', vars, 'manifestation-log'),
            ]
          : [
              tr('Circled the fallen star at {location} for a day and turned away when every approach offered only a hard end.', vars, 'manifestation-log'),
              tr('Pushed too far into the {location} star and pulled back with a burn across one forearm.', vars, 'manifestation-log'),
              tr('Was driven off the {location} star by something that brushed them aside and kept walking.', vars, 'manifestation-log'),
              tr('Got close enough to the {location} star to feel the heat through their teeth and called it for now.', vars, 'manifestation-log'),
              tr('Triggered a collapse in a tunnel of the {location} star and clawed back to daylight with empty hands and a ringing skull.', vars, 'manifestation-log'),
              tr('Lost a piece of armour to the heat of the {location} star and limped home half-undressed and singed.', vars, 'manifestation-log'),
              tr('Mistook a quiet stretch of the {location} star for a safe one and learned the truth from a wave of needle-fine slag.', vars, 'manifestation-log'),
              tr('Got tangled in a creature\'s sticky tendrils at the {location} star and burnt the bindings off with a torch they could not afford to lose.', vars, 'manifestation-log'),
              tr('Ran out of water two hours into the {location} star and turned back at the third intersection, tongue thick.', vars, 'manifestation-log'),
              tr('Faced down a second creature at the {location} star and gave ground when the first scrambled back up at their flank.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'agency',
    };
  },
};
