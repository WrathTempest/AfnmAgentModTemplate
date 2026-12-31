import { Avatar, Box, Portal, Typography, useTheme } from '@mui/material';
import { MoreHoriz, WaterDrop } from '@mui/icons-material';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import type { RootState } from '../../store';
import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingEntity } from '../../types/entity';
import { CraftingRecipeStats } from '../../types/craftingTechnique';
import { ProgressState } from '../../types/craftingState';
import { BuffCategory, getCategoryOutlineSx } from '../../util/buffCategory';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { useStickyState } from '../../components/hooks/useStickyState';
import { useRecentBuffs } from '../combat/useRecentBuffs';
import { CraftingBuffIconSegments } from './CraftingBuffIconSegments';
import { GAP_PX, computeBuffSlots } from '../combat/computeBuffSlots';
import { clampBuffPanelPosition } from '../combat/clampBuffPanelPosition';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../components/tooltip/defaultCraftingState';

interface BuffRowProps {
  buffRef: React.MutableRefObject<HTMLElement | undefined>;
  buffs: CraftingBuff[];
}

/** A buff panel's dragged offset in px from the screen centre. */
interface PanelPosition {
  x: number;
  y: number;
}

const ICON_SIZE = 40;

interface CraftingBuffIconProps {
  buff: CraftingBuff;
  size: number;
  category: BuffCategory;
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progress: ProgressState;
}

/**
 * A single crafting buff: its icon on a category-coloured outline (blue for
 * static, green for actively-changing) with the live stack count in the corner.
 * Shared by the compact row and the expanded popout so the two read the same.
 */
const CraftingBuffIcon: React.FC<CraftingBuffIconProps> = ({
  buff,
  size,
  category,
  entity,
  recipe,
  progress,
}) => (
  <GameTooltip
    provider={() => (
      <CraftingBuffTooltip buff={buff} entity={entity} recipe={recipe} progressState={progress} />
    )}
  >
    <Box
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
      sx={{
        position: 'relative',
        isolation: 'isolate',
        pointerEvents: 'all',
      }}
    >
      <Avatar
        src={buff.icon}
        sx={{
          background: 'rgb(50,50,50)',
        }}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          ...getCategoryOutlineSx(category),
        }}
      />
      <CraftingBuffIconSegments buff={buff} />
      <Box
        sx={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          bottom: '-3px',
          right: '-3px',
          minWidth: '18px',
          width: 'max-content',
          height: '18px',
          px: '3px',
          background: 'rgb(25,25,25)',
          border: '1px outset gold',
          borderRadius: '9px',
        }}
      >
        <Typography
          noWrap
          sx={{
            color: 'white',
            textAlign: 'center',
            fontSize: '80%',
            lineHeight: '16px',
          }}
        >
          {buff.stacks}
        </Typography>
      </Box>
    </Box>
  </GameTooltip>
);

/**
 * The qi-droplet indicator pinned to the leading end of the buff row, styled
 * like a buff icon with the live droplet count in the corner.
 */
const DropletIcon: React.FC<{ count: number; size: number }> = ({ count, size }) => {
  const theme = useTheme();
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
                fontWeight: 600,
              }}
            >
              {t('Qi Droplets', {}, 'stat')}
            </Typography>
            <TooltipLine
              sx={{
                mt: 1,
              }}
            >
              {parseTooltipLine(t('Used to activate <name>Droplet Actions</name>.'))}
            </TooltipLine>
          </Box>
        </GameTooltipBox>
      )}
    >
      <Box
        style={{
          width: `${size}px`,
          height: `${size}px`,
        }}
        sx={{
          position: 'relative',
          pointerEvents: 'all',
        }}
      >
        <Avatar
          sx={{
            border: '1px outset gold',
            background: 'rgb(50,50,50)',
          }}
          style={{
            width: `${size}px`,
            height: `${size}px`,
          }}
        >
          <WaterDrop
            sx={{
              color: 'gold',
              strokeWidth: '1px',
            }}
            style={{
              fontSize: `${size * 0.6}px`,
              stroke: getIconStroke(theme),
            }}
          />
        </Avatar>
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            bottom: '-3px',
            right: '-3px',
            minWidth: '18px',
            width: 'max-content',
            height: '18px',
            px: '3px',
            background: 'rgb(25,25,25)',
            border: '1px outset gold',
            borderRadius: '9px',
          }}
        >
          <Typography
            noWrap
            sx={{
              color: 'white',
              textAlign: 'center',
              fontSize: '80%',
              lineHeight: '16px',
            }}
          >
            {count}
          </Typography>
        </Box>
      </Box>
    </GameTooltip>
  );
};

/**
 * The expand affordance always shown in the first slot: a square, clearly
 * clickable button (distinct from the round buff icons) that toggles the full
 * effects popout. The hidden-count badge only appears once buffs overflow the
 * row (or a mastery marker has been deweighted out of it).
 */
const ExpandButton: React.FC<{
  size: number;
  hidden: number;
  onClick: () => void;
}> = ({ size, hidden, onClick }) => (
  <GameTooltip
    provider={() => (
      <GameTooltipBox>
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t('Show all effects')}
        </Typography>
      </GameTooltipBox>
    )}
  >
    <Box
      sx={{
        position: 'relative',
      }}
    >
      <GameIconButton onClick={onClick} role="button" aria-label={t('Show all effects')}>
        <MoreHoriz
          sx={{ color: '#f4e4bc' }}
          style={{
            fontSize: `${size * 0.7}px`,
          }}
        />
      </GameIconButton>
      {hidden > 0 && (
        <Box
          sx={{
            position: 'absolute',
            bottom: '-5px',
            right: '0',
            pointerEvents: 'none',
            background: 'black',
            color: 'white',
            borderRadius: '8px',
            border: '1px solid #d4af37',
            px: '3px',
            height: '16px',
            minWidth: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '70%',
              lineHeight: '14px',
            }}
          >
            {t('+{count}', { count: hidden })}
          </Typography>
        </Box>
      )}
    </Box>
  </GameTooltip>
);

/** A thin gold-fade rule separating two buff groupings. */
const BuffGroupDivider: React.FC = () => (
  <Box
    sx={{
      height: '1px',
      flexShrink: 0,
      background: 'linear-gradient(90deg, transparent, #d4af37, transparent)',
    }}
  />
);

interface CraftingBuffPanelProps {
  entity: CraftingEntity;
  recipe: CraftingRecipeStats;
  progress: ProgressState;
  allStatic: CraftingBuff[];
  allDynamic: CraftingBuff[];
  position: PanelPosition;
  onClose: () => void;
  onMove: (position: PanelPosition) => void;
}

interface BuffPanelGroup {
  buffs: CraftingBuff[];
  category: BuffCategory;
}

/**
 * The persistent, draggable readout the expand button pins to the screen: every
 * active buff (including the mastery markers hidden from the row) split into two
 * unlabelled wrapping rows, static then dynamic, with a divider between. Dragged
 * by its title bar; its position persists across crafts.
 */
export const CraftingBuffPanel: React.FC<CraftingBuffPanelProps> = ({
  entity,
  recipe,
  progress,
  allStatic,
  allDynamic,
  position,
  onClose,
  onMove,
}) => {
  const allGroups: BuffPanelGroup[] = [
    { buffs: allStatic, category: 'static' },
    { buffs: allDynamic, category: 'dynamic' },
  ];
  const groups = allGroups.filter((group) => group.buffs.length > 0);

  // Local state drives the live drag visual; only committed to the persisted
  // position via onMove at drag-end, so dragging never re-renders on every move.
  const [dragPos, setDragPos] = useState(position);
  const latestDragPosRef = useRef(position);
  useEffect(() => {
    setDragPos(position);
    latestDragPosRef.current = position;
  }, [position]);

  const theme = useTheme();

  const listenersRef = useRef<{
    move: (e: MouseEvent) => void;
    up: () => void;
  } | null>(null);
  useEffect(
    () => () => {
      if (listenersRef.current) {
        window.removeEventListener('mousemove', listenersRef.current.move);
        window.removeEventListener('mouseup', listenersRef.current.up);
      }
    },
    [],
  );

  // Last measured panel size, kept current by the observer below so the drag
  // handler can clamp without reading layout on every mouse move.
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelSizeRef = useRef({ width: 0, height: 0 });

  // onMove is a fresh closure every render; held in a ref so the clamp effect
  // can commit a corrected position without re-subscribing its observers.
  const onMoveRef = useRef(onMove);
  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  // The panel hangs off the viewport centre, so gaining buffs grows it upwards
  // as well as downwards: a spot that sat fine while the panel was short can
  // push the title bar (and the close button it carries) off the top edge later
  // in the craft, leaving the panel impossible to close or drag back. Clamping
  // at drag-time alone cannot cover that, so re-clamp whenever the panel or the
  // window resizes. The observer also fires on open, which heals a position
  // persisted (via useStickyState) from a larger window or an older build.
  const clampIntoView = useCallback(() => {
    const el = panelRef.current;
    if (!el) {
      return;
    }
    panelSizeRef.current = { width: el.offsetWidth, height: el.offsetHeight };
    const current = latestDragPosRef.current;
    const next = clampBuffPanelPosition(
      current,
      panelSizeRef.current.width,
      panelSizeRef.current.height,
      window.innerWidth,
      window.innerHeight,
    );
    if (next.x === current.x && next.y === current.y) {
      return;
    }
    latestDragPosRef.current = next;
    setDragPos(next);
    onMoveRef.current(next);
  }, []);

  // Attached through a callback ref rather than a mount effect: Portal renders
  // nothing on its first commit, so an effect would run while panelRef is still
  // null and, having no reason to re-run, would never observe the panel at all.
  const observerRef = useRef<ResizeObserver | null>(null);
  const attachPanel = useCallback(
    (el: HTMLDivElement | null) => {
      panelRef.current = el;
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (!el) {
        return;
      }
      const observer = new ResizeObserver(clampIntoView);
      observer.observe(el);
      observerRef.current = observer;
    },
    [clampIntoView],
  );

  useEffect(() => {
    window.addEventListener('resize', clampIntoView);
    return () => {
      window.removeEventListener('resize', clampIntoView);
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, [clampIntoView]);

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) {
      return;
    }
    const startX = e.clientX;
    const startY = e.clientY;
    const originX = latestDragPosRef.current.x;
    const originY = latestDragPosRef.current.y;

    // A real ResizeObserver delivers its first observation asynchronously, so
    // re-measure here rather than trusting it to have populated the size.
    if (panelRef.current) {
      panelSizeRef.current = {
        width: panelRef.current.offsetWidth,
        height: panelRef.current.offsetHeight,
      };
    }

    // Clamped against the panel's live measured size, so the player keeps the
    // full drag range a short panel allows. If it grows mid-drag the observer
    // above re-clamps it.
    const clampToViewport = (raw: PanelPosition) =>
      clampBuffPanelPosition(
        raw,
        panelSizeRef.current.width,
        panelSizeRef.current.height,
        window.innerWidth,
        window.innerHeight,
      );

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const next = clampToViewport({
        x: originX + (moveEvent.clientX - startX),
        y: originY + (moveEvent.clientY - startY),
      });
      latestDragPosRef.current = next;
      // Bypass React during the drag so every mousemove does not re-render
      // the whole panel subtree (issue #9300).
      if (panelRef.current) {
        panelRef.current.style.transform = `translate(calc(-50% + ${next.x}px), calc(-50% + ${next.y}px))`;
      }
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      listenersRef.current = null;
      const finalPos = clampToViewport(latestDragPosRef.current);
      latestDragPosRef.current = finalPos;
      setDragPos(finalPos);
      onMove(finalPos);
    };
    listenersRef.current = { move: handleMouseMove, up: handleMouseUp };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <Portal container={document.body}>
      <Box
        ref={attachPanel}
        sx={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          pointerEvents: 'all',
          width: 'min(90vw, 520px)',
          maxHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(20,18,15,0.92)',
          border: '1px solid #d4af37',
          borderRadius: '8px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        }}
        // Dynamic per-frame drag offset stays on inline `style` (not `sx`): an
        // `sx` transform would mint a never-evicted emotion class per frame.
        style={{
          zIndex: theme.zIndex.modal - 1,
          transform: `translate(calc(-50% + ${dragPos.x}px), calc(-50% + ${dragPos.y}px))`,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            borderBottom: '1px solid rgba(212,175,55,0.4)',
            background: 'rgba(212,175,55,0.08)',
            pl: 2,
            pr: 1,
            py: 0.5,
          }}
        >
          <Box
            onMouseDown={handleTitleMouseDown}
            sx={{
              flexGrow: 1,
              minWidth: 0,
              cursor: 'grab',
              userSelect: 'none',
            }}
          >
            <Typography
              noWrap
              sx={{
                fontSize: '120%',
                fontWeight: 600,
                color: '#f4e4bc',
              }}
            >
              {t('Active Effects')}
            </Typography>
          </Box>
          <GameCloseButton onClose={onClose} />
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            p: 3,
            overflowY: 'auto',
          }}
        >
          {groups.map((group, i) => (
            <React.Fragment key={group.category}>
              {i > 0 && <BuffGroupDivider />}
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  justifyContent: 'center',
                }}
              >
                {group.buffs.map((buff) => (
                  <CraftingBuffIcon
                    key={buff.name}
                    buff={buff}
                    size={ICON_SIZE}
                    category={group.category}
                    entity={entity}
                    recipe={recipe}
                    progress={progress}
                  />
                ))}
              </Box>
            </React.Fragment>
          ))}
          {groups.length === 0 && (
            <Typography
              sx={{
                fontSize: '100%',
                color: 'rgba(244,228,188,0.6)',
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              {t('None')}
            </Typography>
          )}
        </Box>
      </Box>
    </Portal>
  );
};

/**
 * A single-row buff readout for crafting, mirroring the combat buff bar: an
 * always-visible expand button (opening a draggable effects popout, badged with
 * a hidden count once buffs overflow), then the qi-droplet indicator, then the
 * entity's buffs. Buffs auto-promote by staleness (see useRecentBuffs): dynamic,
 * actively-changing buffs keep their slots while long-stable buffs yield first,
 * and mastery markers (`deweight`) are hidden from the row entirely, surfacing
 * only in the popout.
 */
const BuffRow: React.FC<BuffRowProps> = ({ buffRef, buffs }) => {
  const craftingEntity = useSelector((state: RootState) => state.crafting.player);
  const recipe = useSelector(
    (state: RootState) => state.crafting.recipeStats ?? defaultRecipeStats,
  );
  const progress = useSelector(
    (state: RootState) => state.crafting.progressState ?? defaultProgressState,
  );

  const [width, setWidth] = useState(0);
  const [panelOpen, setPanelOpen] = useStickyState<boolean>(false, 'CraftingBuffPanelOpen');
  const [panelPos, setPanelPos] = useStickyState<PanelPosition>(
    { x: 0, y: 0 },
    'CraftingBuffPanelPosition',
  );

  useEffect(() => {
    const el = buffRef.current;
    if (!el) {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    setWidth(el.clientWidth);
    return () => observer.disconnect();
  }, [buffRef]);

  const dropletCount = craftingEntity?.stats.qiDroplets ?? 0;
  const dropletsUnlocked = dropletCount > 0;

  const buffSlots = computeBuffSlots(width, ICON_SIZE, dropletsUnlocked);
  const { shownStatic, shownDynamic, allStatic, allDynamic, hidden } = useRecentBuffs(
    buffs,
    buffSlots,
    0,
    progress.step,
  );

  if (!craftingEntity) {
    return null;
  }

  const ordered: { buff: CraftingBuff; category: BuffCategory }[] = [
    ...shownStatic.map((buff) => ({
      buff,
      category: 'static' as BuffCategory,
    })),
    ...shownDynamic.map((buff) => ({
      buff,
      category: 'dynamic' as BuffCategory,
    })),
  ];

  return (
    <Box
      ref={buffRef}
      style={{
        gap: `${GAP_PX}px`,
      }}
      sx={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        mx: 5,
        mb: 1,
        minHeight: '48px',
        pointerEvents: 'none',
      }}
    >
      <Box sx={{ flexShrink: 0, pointerEvents: 'all', ml: '-15px' }}>
        <ExpandButton
          size={ICON_SIZE}
          hidden={hidden}
          onClick={() => setPanelOpen((open) => !open)}
        />
      </Box>
      {dropletsUnlocked && (
        <Box sx={{ flexShrink: 0, pointerEvents: 'all' }}>
          <DropletIcon count={dropletCount} size={ICON_SIZE} />
        </Box>
      )}
      {ordered.map(({ buff, category }) => (
        <Box key={buff.name} sx={{ flexShrink: 0, pointerEvents: 'all' }}>
          <CraftingBuffIcon
            buff={buff}
            size={ICON_SIZE}
            category={category}
            entity={craftingEntity}
            recipe={recipe}
            progress={progress}
          />
        </Box>
      ))}

      {panelOpen && (
        <CraftingBuffPanel
          entity={craftingEntity}
          recipe={recipe}
          progress={progress}
          allStatic={allStatic}
          allDynamic={allDynamic}
          position={panelPos}
          onClose={() => setPanelOpen(false)}
          onMove={setPanelPos}
        />
      )}
    </Box>
  );
};

export default React.memo(BuffRow);
