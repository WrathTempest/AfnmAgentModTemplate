import type { StoredStance } from '../../../types/entity';

export const STANCE_DRAG_TYPE = 'Stance';

export interface StanceDragItem {
  id: string;
  index: number;
  count: number;
  lastMoveDirection?: 'up' | 'down';
  lastMoveClientY?: number;
}

export interface StanceDropResult {
  accepted: true;
}

/** Directional midpoint gate used to keep adjacent live previews from bouncing. */
export const hasCrossedStanceDropMidpoint = (
  dragIndex: number,
  hoverIndex: number,
  hoverY: number,
  height: number,
): boolean => (dragIndex < hoverIndex ? hoverY >= height * 0.5 : hoverY <= height * 0.5);

const REVERSE_DRAG_HYSTERESIS_PX = 12;

/** Prevent layout reflow beneath a stationary pointer from reversing a preview move. */
export const canReverseStancePreview = (
  item: StanceDragItem,
  targetIndex: number,
  clientY: number,
): boolean => {
  if (item.lastMoveDirection === undefined || item.lastMoveClientY === undefined) return true;
  const direction = targetIndex > item.index ? 'down' : 'up';
  if (direction === item.lastMoveDirection) return true;
  return item.lastMoveDirection === 'down'
    ? clientY <= item.lastMoveClientY - REVERSE_DRAG_HYSTERESIS_PX
    : clientY >= item.lastMoveClientY + REVERSE_DRAG_HYSTERESIS_PX;
};

export const recordStancePreviewMove = (
  item: StanceDragItem,
  newIndex: number,
  clientY: number,
): void => {
  if (newIndex === item.index) return;
  item.lastMoveDirection = newIndex > item.index ? 'down' : 'up';
  item.lastMoveClientY = clientY;
  item.index = newIndex;
};

let nextStanceDragId = 0;
const stanceDragIds = new WeakMap<StoredStance, string>();

/** Stable across local reordering, including duplicate-named stances. */
export const getStanceDragId = (stance: StoredStance): string => {
  const existing = stanceDragIds.get(stance);
  if (existing) return existing;
  const id = `stance-drag-${nextStanceDragId++}`;
  stanceDragIds.set(stance, id);
  return id;
};
