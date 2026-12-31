import React, {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Item } from '../../../types/item';
import { MemoInventoryItem } from './InventoryItem';

export interface InventorySlotHandle {
  setItem: (item: Item) => void;
  setTransform: (x: number, y: number) => void;
  setVisible: (visible: boolean) => void;
  setLoaded: (loaded: boolean) => void;
}

/**
 * A single pooled slot that wraps an InventoryItem.
 * Position and visibility are managed imperatively via refs (no re-render).
 * Only re-renders when the assigned item changes via setItem().
 *
 * MemoInventoryItem is deferred — not rendered until the slot receives its
 * first real item via setItem(). This avoids mounting 100+ heavy component
 * trees (each with Redux subscriptions, DOM nodes, hooks) for slots that
 * may never be visible.
 *
 * Three visual states:
 * - Hidden (setVisible false): slot not on screen at all
 * - Placeholder (setVisible true, setLoaded false): grey square while item loads
 * - Loaded (setVisible true, setLoaded true): real InventoryItem content
 */
const InventorySlotInner = forwardRef<InventorySlotHandle>(
  (_, ref) => {
    const [item, setItem] = useState<Item | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const placeholderRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    // When true, useLayoutEffect will reveal content after React commits the new item
    const pendingReveal = useRef(false);
    // Track current item ref so we can detect same-reference reassignment
    const itemRef = useRef<Item | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        setItem: (newItem: Item) => {
          if (Object.is(newItem, itemRef.current)) {
            if (pendingReveal.current) {
              // React hasn't committed this assigned item yet.
              return;
            }
            // Same item reference reassigned to this slot — content is already
            // correct, so reveal directly without waiting for a React render
            // (setState with the same reference is a no-op and won't trigger
            // useLayoutEffect).
            pendingReveal.current = false;
            if (placeholderRef.current) {
              placeholderRef.current.style.display = 'none';
            }
            if (contentRef.current) {
              contentRef.current.style.display = '';
            }
          } else {
            pendingReveal.current = true;
            if (placeholderRef.current) {
              placeholderRef.current.style.display = '';
            }
            if (contentRef.current) {
              contentRef.current.style.display = 'none';
            }
            setItem(newItem);
          }
          itemRef.current = newItem;
        },
        setTransform: (x: number, y: number) => {
          if (wrapperRef.current) {
            wrapperRef.current.style.transform = `translate(${x}px, ${y}px)`;
          }
        },
        setVisible: (visible: boolean) => {
          if (wrapperRef.current) {
            wrapperRef.current.style.display = visible ? '' : 'none';
          }
        },
        setLoaded: (loaded: boolean) => {
          if (loaded && pendingReveal.current) {
            // Keep the placeholder visible until the new item has committed.
            return;
          }

          if (loaded) pendingReveal.current = false;
          if (placeholderRef.current) placeholderRef.current.style.display = loaded ? 'none' : '';
          if (contentRef.current) contentRef.current.style.display = loaded ? '' : 'none';
        },
      }),
      [],
    );

    // After React commits the new item, reveal content at the correct position
    useLayoutEffect(() => {
      if (pendingReveal.current) {
        pendingReveal.current = false;
        if (placeholderRef.current) {
          placeholderRef.current.style.display = 'none';
        }
        if (contentRef.current) {
          contentRef.current.style.display = '';
        }
      }
    }, [item]);

    return (
      <div ref={wrapperRef} style={{ position: 'absolute', display: 'none' }}>
        <div ref={placeholderRef}>
          <div
            style={{
              marginLeft: 8,
              marginBottom: 8,
              width: 75,
              height: 75,
              background: 'rgba(40, 40, 40, 0.6)',
              border: '5px outset rgba(60, 60, 60, 0.4)',
            }}
          />
        </div>
        <div ref={contentRef} style={{ display: 'none' }}>
          {item !== null && <MemoInventoryItem item={item} />}
        </div>
      </div>
    );
  },
);

InventorySlotInner.displayName = 'InventorySlot';

export const InventorySlot = React.memo(InventorySlotInner);
