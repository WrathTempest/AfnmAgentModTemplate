import React, { useMemo } from 'react';
import { getHarmonyOrder, getUnlockedHarmonies, harmonyConfigs } from '../../harmony';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import {
  BOARD_FIGURE_SIZE,
  BOARD_ICON_SIZE,
  HARMONY_BOARD_HEIGHT,
} from './bracketConstants';
import { type HarmonyComplexity } from '../../data/tournament/tournamentCraftRound';
import {
  UNTAUGHT_COLOUR,
  UNTAUGHT_OPACITY,
  complexityColour,
  complexitySigned,
  complexityTone,
} from './complexityTone';

/**
 * The judges' board for one crafting round, carried inside that round's nameplate.
 *
 * It lives in the plate rather than on the board floor because the fighters' standees stand
 * up through the whole top of a column, and because a header that floats off its panel reads
 * as a separate thing; the plate grows to hold this instead.
 *
 * Every harmony carries a complexity drawn for this round alone, and the whole round turns on
 * it: the quality asked for is the same whichever harmony is taken, so all the board decides is
 * how much Completion and Perfection reaching it costs. The cheapest working is lit green and
 * the dearest red, so the shape of a round is legible at a glance from the overview camera.
 *
 * A harmony the player has never been taught is faded out, exactly as it is on the bench, and
 * nothing else on the board fades. An expensive harmony is still one you could take.
 */
export const HarmonyBoard: React.FC<{
  complexity: HarmonyComplexity;
}> = ({ complexity }) => {
  const { flags } = useGameFlags();
  const unlocked = useMemo(() => new Set(getUnlockedHarmonies(flags)), [flags]);
  const harmonyOrder = getHarmonyOrder();
  return (
  <div
    style={{
      width: '100%',
      height: HARMONY_BOARD_HEIGHT,
      flex: '0 0 auto',
      display: 'flex',
      justifyContent: 'space-evenly',
      alignItems: 'flex-end',
      pointerEvents: 'none',
    }}
  >
    {harmonyOrder.map((harmony) => {
      const config = harmonyConfigs[harmony];
      const Icon = config.icon;
      const value = complexity[harmony];
      const known = unlocked.has(harmony);
      const simple = complexityTone(value) === 'simple';
      return (
        <div
          key={harmony}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: known ? 1 : UNTAUGHT_OPACITY,
          }}
        >
          <Icon
            style={{
              display: 'block',
              fontSize: BOARD_ICON_SIZE,
              height: BOARD_ICON_SIZE,
              color: config.iconColour,
              stroke: config.iconBorderColour,
              strokeWidth: '1px',
              filter: simple && known ? 'drop-shadow(0 0 10px rgba(255,215,0,.85))' : undefined,
            }}
          />
          <span
            style={{
              fontFamily: 'fancyFont',
              // Set off the reserved height rather than equal to it, so a four character figure
              // fits across the board without the columns touching.
              fontSize: BOARD_FIGURE_SIZE * 0.72,
              whiteSpace: 'nowrap',
              // Pinned so a column is exactly BOARD_ICON_SIZE + BOARD_FIGURE_SIZE tall, which is the band
              // the round panel reserves for it. Any slack here and the board creeps into the
              // nameplate above it.
              lineHeight: `${BOARD_FIGURE_SIZE}px`,
              height: BOARD_FIGURE_SIZE,
              color: known ? complexityColour(value) : UNTAUGHT_COLOUR,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {complexitySigned(value)}
          </span>
        </div>
      );
    })}
  </div>
  );
};
