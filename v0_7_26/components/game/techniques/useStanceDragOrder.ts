import { useCallback, useRef, useState } from 'react';
import { moveStanceBlock } from '../../../util/stanceGrouping';

interface StanceDragOrder<T> {
  displayedItems: T[];
  isDragging: boolean;
  beginDrag: () => void;
  previewReorder: (fromIndex: number, count: number, hoverIndex: number) => number;
  finishDrag: (commit: boolean) => void;
}

/**
 * Maintains a local drag preview and writes the final order once on drop.
 * Individual stances and contiguous groups deliberately share this path.
 */
export const useStanceDragOrder = <T>(
  items: T[],
  onCommit: (items: T[]) => void,
): StanceDragOrder<T> => {
  const [preview, setPreview] = useState<T[] | undefined>();
  const [isDragging, setIsDragging] = useState(false);
  const previewRef = useRef<T[] | undefined>(undefined);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const previewReorder = useCallback(
    (fromIndex: number, count: number, hoverIndex: number): number => {
      const current = previewRef.current ?? itemsRef.current;
      const moved = moveStanceBlock(current, fromIndex, count, hoverIndex);
      if (moved.list !== current) {
        previewRef.current = moved.list;
        setPreview(moved.list);
      }
      return moved.startIndex;
    },
    [],
  );

  const beginDrag = useCallback(() => {
    previewRef.current = undefined;
    setPreview(undefined);
    setIsDragging(true);
  }, []);

  const finishDrag = useCallback(
    (commit: boolean) => {
      const finalOrder = previewRef.current;
      previewRef.current = undefined;
      if (commit && finalOrder) onCommit(finalOrder);
      setPreview(undefined);
      setIsDragging(false);
    },
    [onCommit],
  );

  return {
    displayedItems: preview ?? items,
    isDragging,
    beginDrag,
    previewReorder,
    finishDrag,
  };
};
