// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useStanceDragOrder } from './useStanceDragOrder';

describe('useStanceDragOrder', () => {
  it('previews item and group moves locally, then commits once on drop', () => {
    const onCommit = vi.fn<(items: string[]) => void>();
    const { result } = renderHook(() => useStanceDragOrder(['A', 'B', 'C', 'D', 'E'], onCommit));

    act(() => {
      result.current.beginDrag();
      expect(result.current.previewReorder(0, 1, 2)).toBe(2);
    });
    expect(result.current.isDragging).toBe(true);
    expect(result.current.displayedItems).toEqual(['B', 'C', 'A', 'D', 'E']);
    expect(onCommit).not.toHaveBeenCalled();

    act(() => {
      expect(result.current.previewReorder(3, 2, 0)).toBe(0);
    });
    expect(result.current.displayedItems).toEqual(['D', 'E', 'B', 'C', 'A']);
    expect(onCommit).not.toHaveBeenCalled();

    act(() => result.current.finishDrag(true));
    expect(result.current.isDragging).toBe(false);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith(['D', 'E', 'B', 'C', 'A']);
  });

  it('discards the preview when the drag ends outside a drop target', () => {
    const original = ['A', 'B', 'C'];
    const onCommit = vi.fn<(items: string[]) => void>();
    const { result } = renderHook(() => useStanceDragOrder(original, onCommit));

    act(() => {
      result.current.beginDrag();
      result.current.previewReorder(0, 1, 2);
    });
    expect(result.current.displayedItems).toEqual(['B', 'C', 'A']);

    act(() => result.current.finishDrag(false));
    expect(result.current.isDragging).toBe(false);
    expect(result.current.displayedItems).toBe(original);
    expect(onCommit).not.toHaveBeenCalled();
  });
});
