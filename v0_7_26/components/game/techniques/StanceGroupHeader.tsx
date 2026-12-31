import { DragIndicator, ExpandLess, ExpandMore } from '@mui/icons-material';
import { Box, IconButton, Typography } from '@mui/material';
import type { Identifier, XYCoord } from 'dnd-core';
import React, { useEffect, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { useControllerReorder } from '../../controller/useControllerReorder';
import {
  canReverseStancePreview,
  hasCrossedStanceDropMidpoint,
  recordStancePreviewMove,
  STANCE_DRAG_TYPE,
  StanceDragItem,
  StanceDropResult,
} from './stanceDrag';

interface StanceGroupHeaderProps {
  id: string;
  title: string;
  startIndex: number;
  count: number;
  collapsed: boolean;
  onToggle: () => void;
  onReorder: (fromIndex: number, count: number, hoverIndex: number) => number;
  onDragStart: () => void;
  onDragEnd: (commit: boolean) => void;
}

/** Compact collapse control and drag handle for one contiguous stance group. */
export const StanceGroupHeader: React.FC<StanceGroupHeaderProps> = ({
  id,
  title,
  startIndex,
  count,
  collapsed,
  onToggle,
  onReorder,
  onDragStart,
  onDragEnd,
}) => {
  const playSfx = usePlaySfx();
  const ref = useRef<HTMLDivElement>(null);
  useControllerReorder(ref, (offset) => {
    const destination = startIndex + (offset < 0 ? -1 : count);
    if (destination < 0) return;
    onDragStart();
    onReorder(startIndex, count, destination);
    onDragEnd(true);
  });

  const [{ handlerId, isOver }, drop] = useDrop<
    StanceDragItem,
    StanceDropResult,
    { handlerId: Identifier | null; isOver: boolean }
  >({
    accept: STANCE_DRAG_TYPE,
    collect: (monitor) => ({
      handlerId: monitor.getHandlerId(),
      isOver: monitor.isOver({ shallow: true }) && monitor.getItem()?.id !== id,
    }),
    hover(item, monitor) {
      if (!ref.current) return;
      if (item.index === startIndex) {
        return;
      }

      const bounds = ref.current.getBoundingClientRect();
      const clientOffset = monitor.getClientOffset() as XYCoord | null;
      if (!clientOffset) return;
      const hoverY = clientOffset.y - bounds.top;
      if (collapsed) {
        // The middle of a collapsed header is a deliberate pause zone. Its
        // timer expands the group; crossing the outer quarter moves past the
        // group without opening it.
        if (
          (item.index < startIndex && hoverY < bounds.height * 0.75) ||
          (item.index > startIndex && hoverY > bounds.height * 0.25)
        ) {
          return;
        }
      } else {
        if (!hasCrossedStanceDropMidpoint(item.index, startIndex, hoverY, bounds.height)) {
          return;
        }
      }

      // A group header represents the whole target block. Crossing it moves
      // the dragged item before or after that block instead of accidentally
      // inserting into its first row.
      const targetIndex = item.index < startIndex ? startIndex + count - 1 : startIndex;
      if (!canReverseStancePreview(item, targetIndex, clientOffset.y)) return;
      const newIndex = onReorder(item.index, item.count, targetIndex);
      recordStancePreviewMove(item, newIndex, clientOffset.y);
    },
    drop: () => ({ accepted: true }),
  });

  const [{ isDragging }, drag] = useDrag(
    {
      type: STANCE_DRAG_TYPE,
      item: (): StanceDragItem => {
        onDragStart();
        return { id, index: startIndex, count };
      },
      end: (_item: StanceDragItem, monitor) => onDragEnd(monitor.didDrop()),
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    },
    [id, startIndex, count, onDragStart, onDragEnd],
  );

  useEffect(() => {
    if (!collapsed || !isOver) return;

    const timer = setTimeout(() => {
      onToggle();
      playSfx('ChangeTab');
    }, 650);
    return () => clearTimeout(timer);
  }, [collapsed, isOver, onToggle, playSfx]);

  drag(drop(ref));

  return (
    <Box
      role="button"
      tabIndex={0}
      ref={ref}
      data-handler-id={handlerId}
      onClick={() => {
        onToggle();
        playSfx('ChangeTab');
      }}
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        minHeight: "26px",
        mt: 0.5,
        px: 0.5,
        cursor: 'grab',
        userSelect: 'none',
        background: 'rgba(0,0,0,0.25)',
        border: '1px solid rgba(0,0,0,0.35)',
        borderRadius: '4px 4px 0 0',
        '&:hover': { background: 'rgba(0,0,0,0.35)' }
      }}>
      <DragIndicator sx={{ width: '18px', height: '18px', opacity: 0.35, mr: 0.25 }} />
      <IconButton
        size="small"
        aria-label={collapsed ? 'expand group' : 'collapse group'}
        sx={{ pointerEvents: 'none', p: 0.125 }}
      >
        {collapsed ? <ExpandMore fontSize="small" /> : <ExpandLess fontSize="small" />}
      </IconButton>
      <Typography
        noWrap
        sx={{
          fontWeight: 600,
          fontSize: "95%"
        }}>
        {title}
      </Typography>
      <Typography
        sx={{
          fontSize: "80%",
          ml: 0.75,
          opacity: 0.55
        }}>
        ({count})
      </Typography>
    </Box>
  );
};
