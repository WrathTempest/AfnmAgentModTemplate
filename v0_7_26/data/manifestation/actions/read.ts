import { tr } from '../../../util/translation';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { buildingNameFor, findBuilding, pickLine, rollCritical, rollSuccess } from './shared';

export const readAction: ManifestationAction = {
  kind: 'read',
  aspect: 'creativity',
  weight: 0.9,
  precheck: (ctx) =>
    !!(
      findBuilding(ctx.location, 'library') ??
      findBuilding(ctx.location, 'manual') ??
      findBuilding(ctx.location, 'compendium') ??
      findBuilding(ctx.location, 'recipe')
    ),
  resolve(ctx): ManifestationActionResult | null {
    const candidate =
      findBuilding(ctx.location, 'library') ??
      findBuilding(ctx.location, 'manual') ??
      findBuilding(ctx.location, 'compendium') ??
      findBuilding(ctx.location, 'recipe');
    if (!candidate) return null;
    const success = rollSuccess(ctx, 'creativity');
    const critical = success && rollCritical(ctx, 'creativity');
    const building = buildingNameFor(candidate, 'a reading hall');
    const vars = { building };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Cross-referenced two scrolls at {building} and uncovered a footnote about a technique the master had thought lost for generations.', vars, 'manifestation-log'),
              tr('Found the missing chapter of a treatise at {building} bound into the wrong volume, and read it through twice while the keepers were elsewhere.', vars, 'manifestation-log'),
              tr('Decoded a margin cipher at {building} that the librarians had passed over for decades and pocketed the meaning whole.', vars, 'manifestation-log'),
              tr('Read a single line at {building} that snapped a long-confused tangle of theory into place behind their eyes.', vars, 'manifestation-log'),
              tr('Traced a citation at {building} all the way back to its original source and corrected a teaching error a hundred years deep.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Read at {building} until the lamps burnt low and walked out with a quiet idea that felt brand new in their head.', vars, 'manifestation-log'),
              tr('Found a margin note in an old scroll at {building} and spent the rest of the week wondering who had written it.', vars, 'manifestation-log'),
              tr('Copied two pages from {building} by hand to set the lines down properly in the bones.', vars, 'manifestation-log'),
              tr('Lost the whole afternoon at {building} to a single paragraph and counted it well spent.', vars, 'manifestation-log'),
              tr('Cross-checked three texts at {building} and caught a contradiction that earned them a long, careful look from the head archivist.', vars, 'manifestation-log'),
              tr('Chased a footnote at {building} through four other volumes and came out the far side with a small private revelation.', vars, 'manifestation-log'),
              tr('Memorised a difficult passage from {building} on the way home and recited it word-perfect at the gate.', vars, 'manifestation-log'),
              tr('Found a half-burnt fragment tucked into a binder at {building} and read it carefully enough to mend the gist.', vars, 'manifestation-log'),
              tr('Sat at {building} through a thunderstorm and watched the lightning illuminate the verse they had been struggling with for hours.', vars, 'manifestation-log'),
              tr('Translated a difficult line at {building} for a stranger reading at the next desk and earned a meal in trade.', vars, 'manifestation-log'),
            ]
          : [
              tr('Sat at {building} all morning while every word slid off the page like rain on stone.', vars, 'manifestation-log'),
              tr('Put a scroll back on the wrong shelf at {building} and slipped out into the courtyard while the keepers were elsewhere.', vars, 'manifestation-log'),
              tr('Fell asleep over a heavy book at {building} and woke with the keeper standing over them, amused.', vars, 'manifestation-log'),
              tr('Tried three texts at {building} and gave up on all of them by midday.', vars, 'manifestation-log'),
              tr('Spilled tea over the open page at {building} and spent the rest of the hour blotting parchment for an unhappy archivist.', vars, 'manifestation-log'),
              tr('Reached for a high shelf at {building} and brought down an avalanche of scrolls onto their own shoulders.', vars, 'manifestation-log'),
              tr('Mistook a copy for the original at {building} and walked out repeating an apprentice\'s mistake all the way home.', vars, 'manifestation-log'),
              tr('Caught a hard cold at {building} from a draughty corner and lost the next day of study to bedrest.', vars, 'manifestation-log'),
              tr('Got drawn into a long, ranging conversation with another reader at {building} and walked out with sore jaw and no notes.', vars, 'manifestation-log'),
              tr('Stared at a single character at {building} for the better part of the morning and went home angrier than they had arrived.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
