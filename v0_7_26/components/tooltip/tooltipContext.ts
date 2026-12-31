import React from 'react';

export interface GameTooltipContextProps {
  secondaryContainer: HTMLElement | undefined;
  auxContainer: HTMLElement | undefined;
  mainContainer: HTMLElement | undefined;
  // When true, GameTooltipBox renders its children inline instead of portaling
  // into the slot containers. Used by the screen-reader copy of tooltip content
  // so aria-describedby can resolve to text inside the trigger's referenced node.
  inline?: boolean;
}

export const GameTooltipContext = React.createContext<GameTooltipContextProps>(
  {} as GameTooltipContextProps,
);

/**
 * Context value that makes every GameTooltipBox render its children inline
 * rather than portaling them into the hover slots, so the whole tooltip tree
 * (main box plus every aux box) exists in one place. Used by the
 * screen-reader copy in GameTooltip and by the search-text extractor in
 * tooltipSearchText. Module-level so its identity never changes between
 * renders and inner components do not see context churn.
 */
export const INLINE_TOOLTIP_CONTEXT: GameTooltipContextProps = {
  mainContainer: undefined,
  secondaryContainer: undefined,
  auxContainer: undefined,
  inline: true,
};
