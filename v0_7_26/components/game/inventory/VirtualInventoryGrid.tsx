import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, PanInfo } from 'motion/react';
import { Item } from '../../../types/item';
import type { VirtualInventoryGridProps } from '../../../types/inventoryHelpers';
import { RealmGroupHeader } from '../RealmGroupHeader';
import { InventorySlot, InventorySlotHandle } from './InventorySlot';
import {
  computeGridLayout,
  getVisibleItems,
  calculateMaxSlots,
  CELL_HEIGHT,
  ItemLayoutEntry,
  ITEMS_PER_ROW,
} from './inventoryGridLayout';

/** Process multiple rows of items per animation frame during scroll */
const ITEMS_PER_FRAME = ITEMS_PER_ROW * 10;
/** Smaller batches during initial open so items appear row-by-row */
const INITIAL_ITEMS_PER_FRAME = ITEMS_PER_ROW * 3;

interface PendingSlotUpdate {
  slotIndex: number;
  item: Item;
  itemKey: string;
  x: number;
  y: number;
}

export const VirtualInventoryGrid: React.FC<VirtualInventoryGridProps> = ({
  groupedItems,
}) => {
  const dragConstraintRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(0);

  // Gesture scrolling state
  const lastScrollY = useRef(0);
  const isDragging = useRef(false);
  const momentumRafId = useRef(0);

  const handleDragStart = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, _info: PanInfo) => {
      if (scrollContainerRef.current) {
        lastScrollY.current = scrollContainerRef.current.scrollTop;
        isDragging.current = true;
        // Cancel any in-flight momentum animation
        if (momentumRafId.current) {
          cancelAnimationFrame(momentumRafId.current);
          momentumRafId.current = 0;
        }
      }
    },
    [],
  );

  const handleDrag = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (scrollContainerRef.current && isDragging.current) {
        scrollContainerRef.current.scrollTop = lastScrollY.current - info.offset.y;
      }
    },
    [],
  );

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      isDragging.current = false;

      // Apply momentum scrolling based on velocity
      if (scrollContainerRef.current && Math.abs(info.velocity.y) > 200) {
        const momentumDistance =
          Math.sign(-info.velocity.y) * Math.min(Math.abs(info.velocity.y) * 0.5, 1000);
        const currentScroll = scrollContainerRef.current.scrollTop;
        const targetScroll = currentScroll + momentumDistance;
        const startTime = performance.now();
        const duration = 500;

        const animateScroll = (time: number) => {
          const elapsed = time - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeProgress = 1 - (1 - progress) * (1 - progress);

          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop =
              currentScroll + (targetScroll - currentScroll) * easeProgress;
          }

          if (progress < 1) {
            momentumRafId.current = requestAnimationFrame(animateScroll);
          } else {
            momentumRafId.current = 0;
          }
        };

        momentumRafId.current = requestAnimationFrame(animateScroll);
      }
    },
    [],
  );

  // Track container height via ResizeObserver
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });

    observer.observe(container);
    setContainerHeight(container.clientHeight);

    return () => observer.disconnect();
  }, []);

  // Calculate max slots from container height
  const maxSlots = useMemo(() => {
    if (containerHeight <= 0) return 0;
    return calculateMaxSlots(containerHeight);
  }, [containerHeight]);

  // Compute layout from grouped items
  const layout = useMemo(() => computeGridLayout(groupedItems), [groupedItems]);
  const previousLayout = useRef<ItemLayoutEntry[] | null>(null);

  // Slot imperative handles for direct DOM updates
  const slotHandles = useRef<(InventorySlotHandle | null)[]>([]);

  // Tracks what item key each slot ACTUALLY displays (after setItem was called)
  const committedSlotKeys = useRef<Map<number, string>>(new Map());

  // Progressive loading queue
  const pendingQueue = useRef<PendingSlotUpdate[]>([]);
  const queueRafId = useRef(0);

  // True until the first batch of items has been fully loaded.
  // During initial load we use smaller batches so the inventory chrome
  // (header, equipment, tabs) paints instantly and items appear row-by-row.
  const isFirstLoad = useRef(true);
  const initialLoadActive = useRef(false);

  // Refs for latest values (accessible in callbacks without dependencies)
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const containerHeightRef = useRef(containerHeight);
  containerHeightRef.current = containerHeight;

  const maxSlotsRef = useRef(maxSlots);
  maxSlotsRef.current = maxSlots;

  // Process queued item updates in batches across frames
  const processQueue = useCallback(() => {
    const batchSize = initialLoadActive.current ? INITIAL_ITEMS_PER_FRAME : ITEMS_PER_FRAME;
    const batch = pendingQueue.current.splice(0, batchSize);
    for (const update of batch) {
      const handle = slotHandles.current[update.slotIndex];
      if (handle) {
        handle.setItem(update.item);
        handle.setTransform(update.x, update.y);
        // Don't call setLoaded here — the slot's useLayoutEffect will
        // reveal content after React commits the new item, preventing
        // the old item from flashing at the new position.
        committedSlotKeys.current.set(update.slotIndex, update.itemKey);
      }
    }
    if (pendingQueue.current.length > 0) {
      queueRafId.current = requestAnimationFrame(processQueue);
    } else {
      queueRafId.current = 0;
      initialLoadActive.current = false;
    }
  }, []);

  /**
   * Core slot update. Computes visible items and assigns them to slots.
   * - Items already in a slot from last frame: instant position update via DOM ref
   * - New items entering viewport:
   *   - immediate=true: setItem synchronously (layout changes, initial load)
   *   - immediate=false: hide slot, queue setItem across frames (scroll)
   */
  const updateSlots = useCallback(
    (immediate: boolean) => {
      const currentLayout = layoutRef.current;
      const height = containerHeightRef.current;
      const slots = maxSlotsRef.current;

      if (height <= 0 || slots <= 0) return;

      // Cancel any in-flight queue
      if (queueRafId.current) {
        cancelAnimationFrame(queueRafId.current);
        queueRafId.current = 0;
      }
      pendingQueue.current = [];

      const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
      const visibleItems = getVisibleItems(currentLayout, scrollTop, height);

      // Build map from committed item keys to slot indices
      const keyToSlot = new Map<string, number>();
      for (const [slotIdx, itemKey] of committedSlotKeys.current) {
        keyToSlot.set(itemKey, slotIdx);
      }

      const occupiedSlots = new Set<number>();
      const needsNewSlot: ItemLayoutEntry[] = [];

      // Phase 1: Reuse committed slots for items still on screen.
      // Always call setItem so that data changes (e.g. stacks) are reflected even
      // when the item stays in the same slot. InventorySlot.setItem short-circuits
      // when the reference is identical, so there's no unnecessary React render.
      // Do NOT call setLoaded here — if a slot has a pending React render (from
      // processQueue), calling setLoaded(true) would reveal the OLD item content.
      // The slot's useLayoutEffect handles revealing content after React commits.
      for (const entry of visibleItems) {
        const existingSlot = keyToSlot.get(entry.itemKey);
        if (
          existingSlot !== undefined &&
          existingSlot < slots &&
          !occupiedSlots.has(existingSlot)
        ) {
          occupiedSlots.add(existingSlot);
          const handle = slotHandles.current[existingSlot];
          if (handle) {
            handle.setItem(entry.item);
            handle.setTransform(entry.x, entry.y);
            handle.setVisible(true);
          }
        } else {
          needsNewSlot.push(entry);
        }
      }

      // Phase 2: Assign new items to free slots
      const newUpdates: PendingSlotUpdate[] = [];
      let freeIdx = 0;
      for (const entry of needsNewSlot) {
        while (freeIdx < slots && occupiedSlots.has(freeIdx)) {
          freeIdx++;
        }
        if (freeIdx >= slots) break;

        occupiedSlots.add(freeIdx);
        const handle = slotHandles.current[freeIdx];
        if (handle && !immediate) {
          // Show grey placeholder at position while item loads
          handle.setTransform(entry.x, entry.y);
          handle.setVisible(true);
          handle.setLoaded(false);
        }
        newUpdates.push({
          slotIndex: freeIdx,
          item: entry.item,
          itemKey: entry.itemKey,
          x: entry.x,
          y: entry.y,
        });
        freeIdx++;
      }

      // Phase 3: Hide unused slots and clear their committed keys
      for (let i = 0; i < slots; i++) {
        if (!occupiedSlots.has(i)) {
          const handle = slotHandles.current[i];
          if (handle) {
            handle.setVisible(false);
          }
          committedSlotKeys.current.delete(i);
        }
      }

      // Phase 4: Apply item updates
      if (immediate) {
        // Synchronous: layout changes, initial load, filter changes
        for (const update of newUpdates) {
          const handle = slotHandles.current[update.slotIndex];
          if (handle) {
            handle.setItem(update.item);
            handle.setTransform(update.x, update.y);
            handle.setVisible(true);
            handle.setLoaded(true);
            committedSlotKeys.current.set(update.slotIndex, update.itemKey);
          }
        }
      } else if (newUpdates.length > 0) {
        // Progressive: spread across frames during scroll
        pendingQueue.current = newUpdates;
        queueRafId.current = requestAnimationFrame(processQueue);
      }
    },
    [processQueue],
  );

  // On first meaningful render, use progressive loading so the inventory
  // chrome (header, equipment, tabs) paints instantly and items appear
  // row-by-row after. Subsequent layout changes (filter, category) are
  // applied synchronously to avoid flicker.
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    const previousItems = previousLayout.current;

    if (container && previousItems) {
      const scrollTop = container.scrollTop;
      const nextItemsByKey = new Map(
        layout.items.map((entry) => [`${entry.itemKey}|${entry.item.realm ?? ''}`, entry]),
      );
      const anchor = previousItems.find(
        (entry) =>
          entry.y + CELL_HEIGHT > scrollTop &&
          nextItemsByKey.has(`${entry.itemKey}|${entry.item.realm ?? ''}`),
      );
      if (anchor) {
        const nextAnchor = nextItemsByKey.get(`${anchor.itemKey}|${anchor.item.realm ?? ''}`);
        if (nextAnchor) {
          container.scrollTop = nextAnchor.y + (scrollTop - anchor.y);
        }
      }
    }

    previousLayout.current = layout.items;

    if (isFirstLoad.current) {
      if (maxSlots > 0) {
        isFirstLoad.current = false;
        initialLoadActive.current = true;
        updateSlots(false);
      }
      return;
    }
    updateSlots(true);
  }, [layout, maxSlots, updateSlots]);

  // Passive scroll listener with RAF throttle
  const rafId = useRef(0);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const onScroll = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(() => updateSlots(false));
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', onScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
      if (queueRafId.current) cancelAnimationFrame(queueRafId.current);
      if (momentumRafId.current) cancelAnimationFrame(momentumRafId.current);
    };
  }, [updateSlots]);

  // Stable slot indices array (only changes when maxSlots changes)
  const slotIndices = useMemo(() => Array.from({ length: maxSlots }, (_, i) => i), [maxSlots]);

  // Stable ref callbacks so slots don't reattach refs on parent re-render
  const refCallbacks = useMemo(
    () =>
      slotIndices.map((i) => (handle: InventorySlotHandle | null) => {
        slotHandles.current[i] = handle;
      }),
    [slotIndices],
  );

  return (
    <div
      ref={dragConstraintRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        overflow: 'hidden',
      }}
    >
      <motion.div
        data-controller-grid
        data-controller-region="items"
        ref={scrollContainerRef}
        drag="y"
        dragConstraints={dragConstraintRef}
        dragElastic={0}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{
          width: '100%',
          height: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
          overflowAnchor: 'none',
          willChange: 'scroll-position',
          touchAction: 'pan-y',
          overscrollBehavior: 'contain',
        }}
      >
        <div style={{ position: 'relative' }}>
          {/* Group wrappers in normal flow — establishes scroll height and
              lets RealmGroupHeader's own position:sticky work correctly */}
          {layout.headers.map((header) => (
            <div key={header.realm} style={{ height: header.sectionHeight }}>
              <RealmGroupHeader realm={header.realm} />
            </div>
          ))}

          {/* Pooled item slots — absolutely positioned so translate(x,y) is
              relative to the content top, not after the flow-layout group wrappers */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
            {slotIndices.map((i) => (
              <InventorySlot
                key={`slot-${i}`}
                ref={refCallbacks[i]}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
