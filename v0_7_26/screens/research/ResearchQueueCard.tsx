import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { Identifier, XYCoord } from 'dnd-core';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { itemMap } from '../../data/items/items';
import { getResearchableRecipe, researchDaysForName } from '../../data/research/researchConfig';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { ResearchQueueEntry } from '../../types/reduxState';
import {
  GameDate,
  entryCanBeCancelled,
  entryDiscovered,
  researchResultItem,
} from './researchUtils';
import { useVaultDragging } from './useVaultDragging';
import {
  HIDDEN_TILE_FILL,
  HIDDEN_TILE_SHAPE,
  READY_TILE_FILL,
  READY_TILE_SHAPE,
  RESEARCH_GOLD,
  RESEARCH_GOLD_DIM,
  RESEARCH_GOLD_TEXT,
  RESEARCH_QUEUE_DRAG_TYPE,
  TILE_SIZE,
} from './researchTheme';

interface QueueDragItem {
  id: string;
  index: number;
}

/** How far along a segment's own research is: uncovered and waiting to be
 *  collected, part-way through, or untouched. */
interface Segment {
  recipe: string;
  progress: number;
  ready: boolean;
  /** Calendar days this one costs at the vault's current speed. */
  days: number;
}

/**
 * One sub-recipe, drawn in the same bevelled frame the Research Log uses for an
 * unknown recipe. The result's own icon is masked into the tile so its outline
 * shows without giving the item away, and the frame turns gold once the vault
 * has uncovered it and it can be taken.
 */
const QueueSegment: React.FC<{ segment: Segment; onCollect: () => void }> = ({
  segment,
  onCollect,
}) => {
  const recipe = getResearchableRecipe(segment.recipe);
  const result = recipe ? researchResultItem(recipe) : undefined;
  const dragging = useVaultDragging();
  const { ready, progress } = segment;

  return (
    <GameTooltip
      disabled={dragging}
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '150%',
            }}
          >
            {ready ? t('Ready to unveil') : t('Still hidden')}
          </Typography>
          <TooltipLine>
            {ready
              ? t('Click to unveil what the vault has uncovered')
              : parseTooltipLine(
                  t(
                    '<num>{days}</num> [[{days} | 1 : day | days]], <num>{percent}%</num> of the way through',
                    {
                      days: segment.days,
                      percent: Math.floor(progress * 100),
                    },
                  ),
                )}
          </TooltipLine>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={
          ready
            ? (e) => {
                e.stopPropagation();
                onCollect();
              }
            : undefined
        }
        style={{
          boxShadow: ready ? '0 0 14px rgba(255, 215, 100, 0.85)' : undefined,
          cursor: ready ? 'pointer' : 'default',
          border: `5px outset ${ready ? 'gold' : getItemBorderCol('recipe')}`,
          background: ready ? READY_TILE_FILL : HIDDEN_TILE_FILL,
          animation: ready ? 'researchCollectPulse 1.9s ease-in-out infinite' : undefined,
        }}
        sx={{
          position: 'relative',
          width: `${TILE_SIZE}px`,
          height: `${TILE_SIZE}px`,
          flexShrink: 0,

          '@keyframes researchCollectPulse': {
            '0%, 100%': { boxShadow: '0 0 10px rgba(255, 215, 100, 0.6)' },
            '50%': { boxShadow: '0 0 22px 5px rgba(255, 215, 100, 0.95)' },
          },
        }}
      >
        {result ? (
          <Box
            style={{
              inset: ready ? '7px' : '5px 7px 22px 7px',
              background: ready ? READY_TILE_SHAPE : HIDDEN_TILE_SHAPE,
              WebkitMaskImage: `url(${safeUrlEncode(result.icon)})`,
              maskImage: `url(${safeUrlEncode(result.icon)})`,
            }}
            sx={{
              position: 'absolute',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        ) : (
          <Typography
            sx={{
              color: HIDDEN_TILE_SHAPE,
              textAlign: 'center',
              lineHeight: `${TILE_SIZE - 10}px`,
              fontSize: '300%',
              fontFamily: 'unknown',
            }}
          >
            {t('?')}
          </Typography>
        )}

        {/* Day cost sits along the base, with the progress of the stage under
            study filling in behind it. An uncovered result has no cost left to
            state, so its band is dropped. */}
        {!ready && (
          <Box
            style={{
              borderTop: `1px solid ${RESEARCH_GOLD_DIM}`,
            }}
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: '19px',
              overflow: 'hidden',
              background: 'rgba(0, 0, 0, 0.72)',
            }}
          >
            <Box
              style={{
                boxShadow: progress > 0 ? '0 0 8px rgba(255, 208, 96, 0.85)' : 'none',
                width: `${progress * 100}%`,
              }}
              sx={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                background: 'linear-gradient(90deg, #8a5800 0%, #c8920a 100%)',
              }}
            />
            <Typography
              sx={{
                color: RESEARCH_GOLD_TEXT,
                position: 'relative',
                textAlign: 'center',
                fontSize: '100%',
                lineHeight: '18px',
                textShadow: '0 1px 2px #000',
              }}
            >
              {t('{days}d', { days: segment.days })}
            </Typography>
          </Box>
        )}
      </Box>
    </GameTooltip>
  );
};

interface ResearchQueueCardProps {
  queueLength?: number;
  entry: ResearchQueueEntry;
  index: number;
  /** Calendar date the last recipe of this entry lands on. */
  endDate: GameDate;
  spanDays: number;
  /** Research days bought per calendar day by the inscribed glyphs. */
  speed: number;
  isHead: boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: () => void;
  onCollect: () => void;
  /** Renders the sliding placeholder: same card, no interaction. */
  preview?: boolean;
}

export const ResearchQueueCard: React.FC<ResearchQueueCardProps> = ({
  entry,
  index,
  endDate,
  spanDays,
  speed,
  isHead,
  onReorder,
  onRemove,
  onCollect,
  preview,
  queueLength = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const material = itemMap[entry.material];
  const dragging = useVaultDragging();

  // A finished entry, or one with an uncovered recipe, is waiting for the
  // player's unveiling. It must not be withdrawn and silently lose that work.
  const canCancel = entryCanBeCancelled(entry);
  const move = (offset: number) => {
    const destination = index + offset;
    if (!preview && canCancel && destination >= 0 && destination < queueLength)
      onReorder(index, destination);
  };
  useControllerActions(ref, {
    confirm:
      !preview && entryDiscovered(entry).length > 0
        ? { label: t('Unveil Discoveries'), run: onCollect }
        : undefined,
    alternate:
      !preview && canCancel ? { label: t('Withdraw', undefined, 'research'), run: onRemove } : undefined,
    leftTrigger:
      !preview && canCancel && index > 0
        ? { label: t('Move earlier'), run: () => move(-1) }
        : undefined,
    rightTrigger:
      !preview && canCancel && index < queueLength - 1
        ? { label: t('Move later'), run: () => move(1) }
        : undefined,
  });

  // Only queue cards are accepted here. A material dragged in from the list is
  // handled by the row, which owns the whole insertion so the ghost cannot
  // reshuffle the cards under the cursor and oscillate.
  const [{ handlerId }, drop] = useDrop<QueueDragItem, void, { handlerId: Identifier | null }>(
    {
      accept: RESEARCH_QUEUE_DRAG_TYPE,
      collect(monitor) {
        return { handlerId: monitor.getHandlerId() };
      },
      hover(item, monitor) {
        if (!ref.current) return;

        const dragIndex = item.index;
        const hoverIndex = index;
        if (dragIndex === hoverIndex) return;

        const hoverBoundingRect = ref.current.getBoundingClientRect();
        const width = hoverBoundingRect.right - hoverBoundingRect.left;
        const clientOffset = monitor.getClientOffset();
        const hoverClientX = (clientOffset as XYCoord).x - hoverBoundingRect.left;

        if (dragIndex < hoverIndex && hoverClientX < width * 0.25) return;
        if (dragIndex > hoverIndex && hoverClientX > width * 0.75) return;

        onReorder(dragIndex, hoverIndex);
        item.index = hoverIndex;
      },
    },
    [index, onReorder],
  );

  const [{ isDragging }, drag] = useDrag(
    {
      type: RESEARCH_QUEUE_DRAG_TYPE,
      item: () => ({ id: entry.material, index }),
      collect: (monitor) => ({
        isDragging: monitor.getItem()?.id === entry.material,
      }),
      // An entry with a pending discovery must be unveiled before it can be
      // withdrawn, just like a finished entry.
      canDrag: canCancel,
      // Dragged clear of the queue row entirely: withdraw it and hand the
      // material back. Dropping anywhere inside the row is handled there.
      end: (_item, monitor) => {
        if (!monitor.didDrop()) {
          onRemove();
        }
      },
    },
    [entry.material, index, onRemove, canCancel],
  );

  // GameTooltip injects its own ref into its single child, so the drag/drop ref
  // has to live on this wrapper rather than on a tile the tooltip wraps.
  if (!preview) {
    drag(drop(ref));
  }

  const materialName = t(material?.displayName ?? entry.material);
  const discovered = entryDiscovered(entry);
  const done = entry.remaining.length === 0;

  // Segments run in the order the vault works through them: everything already
  // uncovered, then the one under study, then the rest still untouched. Only
  // the frontmost entry accrues progress, so every other entry's leading
  // segment shows an empty tile.
  const headDays = researchDaysForName(entry.remaining[0]);
  const segments: Segment[] = [
    ...discovered.map((recipe) => ({
      recipe,
      progress: 1,
      ready: true,
      days: 0,
    })),
    ...entry.remaining.map((recipe, i) => {
      const researchDays = researchDaysForName(recipe);
      const spent = isHead && i === 0 ? entry.progress : 0;
      return {
        recipe,
        progress: isHead && i === 0 && headDays > 0 ? Math.min(1, entry.progress / headDays) : 0,
        ready: false,
        days: Math.max(1, Math.ceil((researchDays - spent) / speed)),
      };
    }),
  ];

  return (
    <Box
      ref={ref}
      data-controller-item
      data-controller-focusable
      data-controller-ignore={preview ? true : undefined}
      aria-label={materialName}
      tabIndex={-1}
      data-controller-key={entry.material}
      data-handler-id={handlerId}
      // The row measures these to work out where an incoming material lands.
      // The ghost is excluded so the measurement never includes itself.
      data-queue-card={preview ? undefined : ''}
      style={cssVariableStyle({
        '--afnm-researchqueuecard-10-0': preview || isDragging ? 0.3 : 1,
        cursor: preview || !canCancel ? 'default' : 'grab',
        pointerEvents: preview ? 'none' : undefined,
      })}
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        flexShrink: 0,
        opacity: 'var(--afnm-researchqueuecard-10-0)',
        '&:hover .research-withdraw': { opacity: 1 },
      }}
    >
      <GameTooltip
        disabled={dragging}
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '150%',
              }}
            >
              {materialName}
            </Typography>
            <TooltipLine>
              {parseTooltipLine(
                t('<num>{count}</num> [[{count} | 1 : recipe | recipes]] left to uncover', {
                  count: entry.remaining.length,
                }),
              )}
            </TooltipLine>
            {!done && (
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    'Done in <num>{days}</num> [[{days} | 1 : day | days]], Year <num>{year}</num> Month <num>{month}</num>',
                    {
                      days: spanDays,
                      year: endDate.year,
                      month: endDate.month,
                    },
                  ),
                )}
              </TooltipLine>
            )}
            <TooltipLine>
              {done
                ? t('Uncovered and waiting to be unveiled')
                : isHead
                  ? t('Being studied now')
                  : t('Waiting its turn')}
            </TooltipLine>
            <TooltipLine>
              {t('The vault returns the material after you unveil the last discovery')}
            </TooltipLine>
            <TooltipLine>
              {done
                ? t('Click an uncovered tile to unveil its discovery')
                : discovered.length > 0
                  ? t('Unveil the discovery before withdrawing')
                  : t('Drag to reorder, click the cross to withdraw')}
            </TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Box
          data-controller-item-tooltip
          style={{
            filter: isHead || done ? 'drop-shadow(0 0 10px rgba(255, 208, 96, 0.75))' : undefined,
          }}
          sx={{
            position: 'relative',
            display: 'flex',
            flexShrink: 0,
          }}
        >
          <ItemComponent item={material} equipped={false} size={`${TILE_SIZE}px`} removeOverlays />
          <Box
            style={{
              border: `1px solid ${RESEARCH_GOLD}`,
              background:
                isHead || done
                  ? 'radial-gradient(circle, #ffe18a 0%, #c8920a 70%, #5a3a00 100%)'
                  : 'radial-gradient(circle, #2b2820 0%, #0c0a06 100%)',
            }}
            sx={{
              position: 'absolute',
              top: -5,
              left: -5,
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              borderRadius: '50%',
            }}
          >
            <Typography
              style={{
                color: isHead || done ? '#2a1c05' : RESEARCH_GOLD_TEXT,
              }}
              sx={{
                fontSize: '100%',
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {index + 1}
            </Typography>
          </Box>
          {canCancel && (
            <Box
              role="button"
              tabIndex={0}
              className="research-withdraw"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              style={cssVariableStyle({
                border: `1px solid ${RESEARCH_GOLD}`,
                '--afnm-ring-researchqueuecard-23-1': RESEARCH_GOLD_TEXT,
              })}
              sx={{
                position: 'absolute',
                top: -5,
                right: -5,
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                opacity: 0,
                transition: 'opacity 0.15s ease',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #2b2820 0%, #0c0a06 100%)',
                color: 'var(--afnm-ring-researchqueuecard-23-1)',
                '&:hover': { color: '#ff8a7a', borderColor: '#ff8a7a' },
              }}
            >
              <Close sx={{ fontSize: '16px' }} />
            </Box>
          )}
        </Box>
      </GameTooltip>

      {segments.map((segment) => (
        <QueueSegment key={segment.recipe} segment={segment} onCollect={onCollect} />
      ))}
    </Box>
  );
};
