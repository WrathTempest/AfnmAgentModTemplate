import { useTheme } from '@mui/material/styles';
import { inlineDimension } from '../../util/inlineStyles';
import React, { useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useControllerActions } from '../controller/useControllerActions';
import { t } from '../../util/translation';
import { buildKeybindingFromEvent } from '../../types/keybindings';

// Visually-hidden style for the screen-reader live region.

export interface BeamGridA11yLayerProps {
  /** aria-label for the grid container. */
  gridLabel: string;
  navigationRegion?: boolean;
  /** Optional aria-rowcount / aria-colcount announcing the grid shape. */
  rowCount?: number;
  colCount?: number;
  /** Cell coordinates in grid space (the "x-y" cell ids, parsed). */
  cells: { x: number; y: number }[];
  /** Map a grid coordinate to its absolute on-screen offset within the
   *  (already pan/zoom transformed) container the layer is mounted in. */
  cellLeft: (x: number) => number;
  cellTop: (y: number) => number;
  tileSize: number;
  /** Plain-language description of a cell, used as its aria-label and the
   *  spoken text on focus. */
  describeCell: (x: number, y: number) => string;
  /** Persistent status line for the live region (e.g. the held node and any
   *  progress counter). Owned by the host grid. */
  liveStatus: string;
  /** Latest transient announcement (placements, rotations, etc.). Owned by the
   *  host grid so it can also be emitted from the mouse interaction path. */
  announcement: string;
  /** Emit a transient announcement (used here for focus changes). */
  announce: (message: string) => void;
  /** Enter / Space on a cell. */
  onActivate: (x: number, y: number, ctrl: boolean) => void;
  /** R on a cell (rotate the held or placed node, host's choice). */
  onRotate: (x: number, y: number) => void;
  /** User-bound mirror key on a cell (mirror the held or placed node). */
  onMirror?: (x: number, y: number) => void;
  mirrorKey?: string;
  /** Escape (cancel the held node). */
  onCancel: () => void;
  canCancel?: boolean;
  canRepeat?: boolean;
  canRotate?: boolean | ((x: number, y: number) => boolean);
  onToggleSelection?: (x: number, y: number) => void;
  canSelect?: (x: number, y: number) => boolean;
  isSelected?: (x: number, y: number) => boolean;
  onFocusCell?: (x: number, y: number, element: HTMLElement) => void;
}

// Self-contained screen-reader / keyboard layer for the beam-routing grids
// (formations, pillar grids). Mounted only in screen-reader mode, so normal
// play renders none of this. It owns focus and arrow-key navigation; all
// puzzle mutations are delegated back to the host grid through the callbacks,
// keeping the two grids' differing placement logic out of this component.
//
// Pointer events are disabled throughout so the mouse still drives the visual
// cells underneath; these cells exist purely for focus and ARIA description.
export const BeamGridA11yLayer: React.FC<BeamGridA11yLayerProps> = ({
  gridLabel,
  navigationRegion = true,
  rowCount,
  colCount,
  cells,
  cellLeft,
  cellTop,
  tileSize,
  describeCell,
  liveStatus,
  announcement,
  announce,
  onActivate,
  onRotate,
  onMirror,
  mirrorKey,
  onCancel,
  canCancel = true,
  canRepeat = true,
  canRotate = true,
  onToggleSelection,
  canSelect,
  isSelected,
  onFocusCell,
}) => {
  const inlineStyleTheme = useTheme();

  const [focusedCell, setFocusedCell] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const cellRefs = useRef<Map<string, HTMLElement>>(new Map());
  const gridRef = useRef<HTMLDivElement>(null);
  const selected = focusedCell ?? cells[0];
  useControllerActions(gridRef, {
    confirm: {
      label: t('Place or pick up'),
      run: () => {
        if (selected) onActivate(selected.x, selected.y, false);
      },
    },
    alternate:
      selected && canSelect?.(selected.x, selected.y) && onToggleSelection
        ? {
            label: isSelected?.(selected.x, selected.y) ? t('Deselect') : t('Select shard'),
            run: () => onToggleSelection(selected.x, selected.y),
          }
        : (
              typeof canRotate === 'boolean'
                ? canRotate
                : selected && canRotate(selected.x, selected.y)
            )
          ? {
              label: t('Rotate'),
              run: () => {
                if (selected) onRotate(selected.x, selected.y);
              },
            }
          : undefined,
    leftTrigger: canRepeat
      ? {
          label: t('Place another'),
          run: () => {
            if (selected) onActivate(selected.x, selected.y, true);
          },
        }
      : undefined,
    back: canCancel ? { label: t('Cancel placement'), run: onCancel } : undefined,
  });

  // Reading order (top-to-bottom, left-to-right) drives the roving tab order
  // and the row grouping.
  const ordered = useMemo(() => [...cells].sort((a, b) => a.y - b.y || a.x - b.x), [cells]);
  const firstId = ordered.length ? `${ordered[0].x}-${ordered[0].y}` : null;
  const centerX = ordered.length
    ? (Math.min(...ordered.map((cell) => cell.x)) + Math.max(...ordered.map((cell) => cell.x))) / 2
    : 0;
  const centerY = ordered.length
    ? (Math.min(...ordered.map((cell) => cell.y)) + Math.max(...ordered.map((cell) => cell.y))) / 2
    : 0;
  const defaultCell = ordered.reduce<(typeof ordered)[number] | undefined>(
    (nearest, cell) =>
      !nearest ||
      Math.hypot(cell.x - centerX, cell.y - centerY) <
        Math.hypot(nearest.x - centerX, nearest.y - centerY)
        ? cell
        : nearest,
    undefined,
  );

  const rows = useMemo(() => {
    const map = new Map<number, { x: number; y: number }[]>();
    for (const c of ordered) {
      const list = map.get(c.y);
      if (list) list.push(c);
      else map.set(c.y, [c]);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [ordered]);

  const moveFocusTo = (x: number, y: number) => {
    const el = cellRefs.current.get(`${x}-${y}`);
    if (el) el.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent, x: number, y: number) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
      e.preventDefault();
      e.stopPropagation();
      const dx = k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0;
      const dy = k === 'arrowup' ? -1 : k === 'arrowdown' ? 1 : 0;
      moveFocusTo(x + dx, y + dy);
    } else if (k === 'enter' || k === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onActivate(x, y, e.ctrlKey);
    } else if (
      onMirror &&
      mirrorKey &&
      buildKeybindingFromEvent(e.nativeEvent) === mirrorKey
    ) {
      e.preventDefault();
      e.stopPropagation();
      onMirror(x, y);
    } else if (k === 'r') {
      e.preventDefault();
      e.stopPropagation();
      onRotate(x, y);
    } else if (k === 'escape') {
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    }
  };

  return (
    <>
      <Box
        ref={gridRef}
        data-controller-region={navigationRegion ? 'beam-grid' : undefined}
        role="grid"
        aria-label={gridLabel}
        aria-rowcount={rowCount}
        aria-colcount={colCount}
        sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {rows.map(([rowY, rowCells], rowIdx) => (
          <Box
            key={`a-row-${rowY}`}
            role="row"
            aria-rowindex={rowIdx + 1}
            sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            {rowCells.map((c) => {
              const id = `${c.x}-${c.y}`;
              const isFocused = focusedCell?.x === c.x && focusedCell?.y === c.y;
              const label = describeCell(c.x, c.y);
              return (
                <Box
                  key={`a-cell-${id}`}
                  ref={(el: HTMLElement | null) => {
                    if (el) cellRefs.current.set(id, el);
                    else cellRefs.current.delete(id);
                  }}
                  role="gridcell"
                  data-controller-focusable
                  data-controller-beam-cell
                  data-controller-key={`cell-${id}`}
                  data-controller-default={c === defaultCell ? 'true' : undefined}
                  tabIndex={isFocused || (!focusedCell && id === firstId) ? 0 : -1}
                  aria-label={label}
                  onFocus={(event) => {
                    setFocusedCell({ x: c.x, y: c.y });
                    announce(label);
                    onFocusCell?.(c.x, c.y, event.currentTarget);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, c.x, c.y)}
                  style={{
                    outline: isFocused ? '2px solid #ffd54a' : undefined,
                    outlineOffset: isFocused ? '2px' : undefined,
                    left: cellLeft(c.x),
                    top: cellTop(c.y),
                    width: inlineDimension(tileSize),
                    height: inlineDimension(tileSize),
                  }}
                  sx={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    borderRadius: '50%',
                  }}
                />
              );
            })}
          </Box>
        ))}
      </Box>

      {/* Polite live region: persistent status plus the latest announcement. */}
      <Box
        aria-live="polite"
        aria-atomic="true"
        role="status"
        sx={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
        style={{
          margin: inlineStyleTheme.spacing(-1),
        }}
      >
        {liveStatus}
        {announcement ? ` ${announcement}` : ''}
      </Box>
    </>
  );
};
