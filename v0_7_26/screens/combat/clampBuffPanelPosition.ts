import { BuffPanelPosition } from '../../components/contexts/combat/combatContext';

/**
 * Clamp the drag offset of an `ExpandedBuffsPanel` so the panel (and its title
 * bar / close button) stays inside the player-visible viewport.
 *
 * The panel is anchored at the viewport centre (`top: 50%; left: 50%`) and
 * translated by `position.x` / `position.y`. The panel rect in viewport space
 * is therefore:
 *
 *   left   = viewportWidth  / 2 + position.x - panelWidth  / 2
 *   right  = viewportWidth  / 2 + position.x + panelWidth  / 2
 *   top    = viewportHeight / 2 + position.y - panelHeight / 2
 *   bottom = viewportHeight / 2 + position.y + panelHeight / 2
 *
 * Keeping the entire panel on-screen requires all four to be within
 * `[0, viewportWidth]` and `[0, viewportHeight]`, which gives:
 *
 *   x in [ (panelWidth  - viewportWidth)  / 2,  (viewportWidth  - panelWidth)  / 2 ]
 *   y in [ (panelHeight - viewportHeight) / 2,  (viewportHeight - panelHeight) / 2 ]
 *
 * A panel larger than the viewport on an axis has no valid range on that axis,
 * so it is pinned centred rather than clamped to a negative range.
 *
 * The caller passes the panel's MEASURED size and re-clamps whenever that size
 * changes (buffs gained mid-fight) or the viewport changes, rather than
 * clamping once against a worst-case size: the panel is only as tall as its
 * current buff count, and a stale worst-case bound would stop the player
 * parking a short panel near the top or bottom edge.
 */
export const clampBuffPanelPosition = (
  position: BuffPanelPosition,
  panelWidth: number,
  panelHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): BuffPanelPosition => {
  const xMax = Math.max(0, (viewportWidth - panelWidth) / 2);
  const xMin = -xMax;
  const yMax = Math.max(0, (viewportHeight - panelHeight) / 2);
  const yMin = -yMax;
  return {
    x: Math.max(xMin, Math.min(xMax, position.x)),
    y: Math.max(yMin, Math.min(yMax, position.y)),
  };
};
