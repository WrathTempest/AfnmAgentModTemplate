import { Box, Divider, Typography } from '@mui/material';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDrop } from 'react-dnd';
import { t } from '../../util/translation';
import { CalendarState, ResearchQueueEntry } from '../../types/reduxState';
import { ResearchQueueCard } from './ResearchQueueCard';
import { dateAfterDays, entryCalendarDays } from './researchUtils';
import { RESEARCH_MATERIAL_DRAG_TYPE, RESEARCH_QUEUE_DRAG_TYPE, TILE_SIZE } from './researchTheme';

interface MaterialDragItem {
  material: string;
  recipes: string[];
}

interface ResearchQueueProps {
  queue: ResearchQueueEntry[];
  calendar: CalendarState;
  /** Research days bought per calendar day by the inscribed glyphs. */
  speed: number;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (material: string) => void;
  /** Adds a material to the queue at `index`, or at the end when omitted. */
  onDropMaterial: (material: string, recipes: string[], index?: number) => void;
  onCollect: () => void;
}

export const ResearchQueue: React.FC<ResearchQueueProps> = ({
  queue,
  calendar,
  speed,
  onReorder,
  onRemove,
  onDropMaterial,
  onCollect,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  // Where a dragged material would land. A ghost card sits at this index while
  // the drag is live, so the row slides exactly as it does when reordering.
  const [insertIndex, setInsertIndex] = useState<number | undefined>(undefined);

  // Centre of each real card, captured the first time a material is dragged
  // over the row. Inserting the ghost shifts the cards, so hit-testing against
  // their live positions would flip the target back and forth every frame;
  // measuring once keeps the cursor mapped to a stable set of slots. Keep the
  // measurements in scroll-content coordinates so they remain valid while
  // the row auto-scrolls.
  const slotCentresRef = useRef<number[] | null>(null);
  const insertIndexRef = useRef<number | undefined>(undefined);
  const draggingMaterialRef = useRef(false);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);

  const updateInsertIndex = useCallback((clientX: number) => {
    const row = rowRef.current;
    if (!row) return;

    if (!slotCentresRef.current) {
      const rowLeft = row.getBoundingClientRect().left;
      slotCentresRef.current = Array.from(row.querySelectorAll('[data-queue-card]')).map(
        (el) => {
          const rect = el.getBoundingClientRect();
          return rect.left - rowLeft + row.scrollLeft + rect.width / 2;
        },
      );
    }

    const rowLeft = row.getBoundingClientRect().left;
    const contentX = clientX - rowLeft + row.scrollLeft;
    const found = slotCentresRef.current.findIndex((centre) => contentX < centre);
    const target = found < 0 ? slotCentresRef.current.length : found;
    insertIndexRef.current = target;
    setInsertIndex(target);
  }, []);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollTimerRef.current !== null) {
      window.clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    if (autoScrollTimerRef.current !== null) return;

    const scroll = () => {
      const row = rowRef.current;
      const pointer = pointerRef.current;
      if (!row || !pointer) {
        stopAutoScroll();
        return;
      }
      const rect = row.getBoundingClientRect();
      if (pointer.y < rect.top || pointer.y > rect.bottom) {
        stopAutoScroll();
        return;
      }

      const edgeSize = Math.min(64, rect.width / 4);
      const leftDistance = pointer.x - rect.left;
      const rightDistance = rect.right - pointer.x;
      const direction =
        leftDistance < edgeSize
          ? -1
          : rightDistance < edgeSize
            ? 1
            : 0;
      const edgeDistance = direction < 0 ? leftDistance : rightDistance;
      if (direction === 0) {
        stopAutoScroll();
        return;
      }

      const proximity = Math.min(1, Math.max(0, 1 - edgeDistance / edgeSize));
      const scrollStep = direction * Math.max(1, Math.ceil(24 * proximity));

      const previousScrollLeft = row.scrollLeft;
      row.scrollLeft += scrollStep;
      if (row.scrollLeft === previousScrollLeft) {
        stopAutoScroll();
        return;
      }

      if (draggingMaterialRef.current) updateInsertIndex(pointer.x);
    };

    autoScrollTimerRef.current = window.setInterval(scroll, 16);
  }, [stopAutoScroll, updateInsertIndex]);

  const clearDrag = useCallback(() => {
    stopAutoScroll();
    draggingMaterialRef.current = false;
    pointerRef.current = null;
    slotCentresRef.current = null;
    insertIndexRef.current = undefined;
    setInsertIndex(undefined);
  }, [stopAutoScroll]);

  useEffect(() => {
    // Track the native cursor position while reordering moves the drag preview.
    const handleDragOver = (event: DragEvent) => {
      const row = rowRef.current;
      if (!row) return;

      const rect = row.getBoundingClientRect();
      const pointerInside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!pointerInside) {
        if (pointerRef.current) clearDrag();
        return;
      }
      pointerRef.current = { x: event.clientX, y: event.clientY };
      if (draggingMaterialRef.current) updateInsertIndex(event.clientX);
    };
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', clearDrag);
    window.addEventListener('dragend', clearDrag);
    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', clearDrag);
      window.removeEventListener('dragend', clearDrag);
    };
  }, [clearDrag, updateInsertIndex]);

  const [{ draggedMaterial }, drop] = useDrop<
    MaterialDragItem,
    void,
    { draggedMaterial: MaterialDragItem | null }
  >(
    {
      // Queue cards are accepted so a card dropped anywhere inside the row
      // counts as handled; only a drop clear of the row withdraws it.
      accept: [RESEARCH_MATERIAL_DRAG_TYPE, RESEARCH_QUEUE_DRAG_TYPE],
      collect: (monitor) =>
        monitor.getItemType() === RESEARCH_MATERIAL_DRAG_TYPE && monitor.isOver()
          ? { draggedMaterial: monitor.getItem() }
          : { draggedMaterial: null },
      hover: (_item, monitor) => {
        const row = rowRef.current;
        const offset = monitor.getClientOffset();
        if (!row || !offset) return;

        draggingMaterialRef.current = monitor.getItemType() === RESEARCH_MATERIAL_DRAG_TYPE;
        if (draggingMaterialRef.current) {
          updateInsertIndex(offset.x);
        }
        startAutoScroll();
      },
      drop: (item, monitor) => {
        const target = insertIndexRef.current;
        clearDrag();
        if (monitor.getItemType() !== RESEARCH_MATERIAL_DRAG_TYPE) return;
        onDropMaterial(item.material, item.recipes, target);
      },
    },
    [onDropMaterial, clearDrag, startAutoScroll, updateInsertIndex],
  );
  drop(rowRef);

  // The frontmost entry that still has recipes left is the one being studied.
  const headIndex = queue.findIndex((entry) => entry.remaining.length > 0);

  let cursorDays = 0;
  const laid = queue.map((entry, index) => {
    const span = entryCalendarDays(entry, speed);
    cursorDays += span;
    return { entry, index, span, endDate: dateAfterDays(calendar, cursorDays) };
  });
  const endDate = dateAfterDays(calendar, cursorDays);

  const cards = laid.map(({ entry, index, span, endDate: entryEnd }) => (
    <ResearchQueueCard
      key={entry.material}
      entry={entry}
      queueLength={queue.length}
      index={index}
      endDate={entryEnd}
      spanDays={span}
      speed={speed}
      isHead={index === headIndex}
      onReorder={onReorder}
      onRemove={() => onRemove(entry.material)}
      onCollect={onCollect}
    />
  ));

  // The ghost is a real card, so adding a material previews exactly like the
  // half-faded card left behind when reordering.
  if (draggedMaterial && insertIndex !== undefined) {
    cards.splice(
      Math.min(insertIndex, cards.length),
      0,
      <ResearchQueueCard
        key="research-queue-ghost"
        entry={{
          material: draggedMaterial.material,
          remaining: draggedMaterial.recipes,
          discovered: [],
          progress: 0,
        }}
        index={insertIndex}
        endDate={endDate}
        spanDays={0}
        speed={speed}
        isHead={false}
        onReorder={onReorder}
        onRemove={() => undefined}
        onCollect={onCollect}
        preview
      />,
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
      }}
    >
      <Box
        ref={rowRef}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          minHeight: `${TILE_SIZE + 26}px`,
          pt: 0.5,
          px: 1.5,
          overflowX: 'auto',
          overflowY: 'hidden',
        }}
      >
        {cards.length === 0 && insertIndex === undefined && (
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '140%',
              color: 'text.secondary',
              letterSpacing: '3px',
              textShadow: '0 1px 2px #000',
              pl: 1,
            }}
          >
            {t('The vault stands idle')}
          </Typography>
        )}
        {cards.map((card, i) => (
          <React.Fragment key={card.key}>
            {i > 0 && <Divider orientation="vertical" flexItem sx={{ my: 1 }} />}
            {card}
          </React.Fragment>
        ))}
      </Box>

      {cursorDays > 0 && (
        <Typography
          sx={{
            fontSize: '100%',
            color: 'text.secondary',
          }}
        >
          {t('Queue runs {days} [[{days} | 1 : day | days]], clear by Year {year} Month {month}', {
            days: String(cursorDays),
            year: String(endDate.year),
            month: String(endDate.month),
          })}
        </Typography>
      )}
    </Box>
  );
};
