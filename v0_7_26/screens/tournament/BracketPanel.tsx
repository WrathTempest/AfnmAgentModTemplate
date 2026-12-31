import React from 'react';
import { CORNER_SIZE, cornerStyles } from './bracketConstants';
import { PanelCorner } from './PanelCorner';

interface BracketPanelProps {
  /** Where the panel sits and how big it is. */
  style: React.CSSProperties;
  /** Extra classes on the wrapper, e.g. `completed` to darken a finished round. */
  className?: string;
  /** Filigree size. Shrink it on a small panel so the four corners keep clear of each other. */
  cornerSize?: number;
  /** Extra class on the stone fill, used to swap the stone for a round kind's own colour. */
  fillClassName?: string;
  children?: React.ReactNode;
}

/**
 * The board's framed stone panel: a stone fill, an inner gold rule set in far enough that a band
 * of stone shows between the two lines, the outer gold frame with its glow, and a filigree tucked
 * into each corner. Every framed area on the bracket is built from this one piece, so the round
 * columns and the standings plaques carry the same border.
 */
export const BracketPanel: React.FC<BracketPanelProps> = ({
  style,
  className,
  cornerSize = CORNER_SIZE,
  fillClassName,
  children,
}) => (
  <div className={className ? `bkt-panel ${className}` : 'bkt-panel'} style={style}>
    <div className={fillClassName ? `bkt-panel-fill ${fillClassName}` : 'bkt-panel-fill'} />
    <div className="bkt-panel-inner" />
    <div className="bkt-panel-frame" />
    {cornerStyles(cornerSize).map((c) => (
      <PanelCorner key={c.key} style={c.style} size={cornerSize} />
    ))}
    {children}
  </div>
);
