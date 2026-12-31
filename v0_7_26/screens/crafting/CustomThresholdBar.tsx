import React from 'react';
import type { CraftCustomThreshold } from '../../types/crafting';
import { t, tr } from '../../util/translation';
import { MemoTitledBar } from './TitledBar';
import { craftThresholdProgress } from './craftThresholdProgress';

/** Colour of a craft that has already banked the tiers the mark asks for. */
const CLEARED = 'rgba(255, 200, 40, 1)';
/** Colour of a craft that has yet to reach the mark. */
const SHORT = 'rgba(201, 122, 74, 1)';

/** Used when the threshold names no tooltip of its own. */
const DEFAULT_TOOLTIP = tr(
  'This craft needs <num>{needed}</num> quality tiers to satisfy {name}. Quality tiers come off Perfection, and the first crossings are spent reaching the perfect and sublime results.',
);

/**
 * A named quality mark, sitting with the Completion and Perfection bars and built from
 * the same bar so it reads as one of them.
 *
 * Perfection is what the player works, but the mark is counted in quality tiers, and the
 * two read nothing like each other: whole thresholds are spent before the first tier
 * lands. Without this the player has no way to tell a craft that is clearing the mark
 * from one that is missing it until the lid comes off. A full bar has cleared it, the
 * flashing band is the tier currently in reach, and the bar keeps filling past the mark
 * because tiers past it are still worth having.
 */
export const CustomThresholdBar: React.FC<{
  customThreshold: CraftCustomThreshold;
  perfection: { guaranteed: number; bonusChance: number };
  hasSublimeItem: boolean;
}> = ({ customThreshold, perfection, hasSublimeItem }) => {
  const progress = craftThresholdProgress(perfection, hasSublimeItem, customThreshold.threshold);
  const title = t(customThreshold.name);

  return (
    <MemoTitledBar
      title={title}
      tooltip={t(customThreshold.tooltip ?? DEFAULT_TOOLTIP, {
        needed: progress.needed,
        name: title,
      })}
      contents={t('{made} / {needed} quality', {
        made: String(progress.sure),
        needed: String(progress.needed),
      })}
      percentage={progress.percent}
      previewPercentage={progress.previewPercent}
      colour={progress.cleared ? CLEARED : SHORT}
      dontAvoid
    />
  );
};
