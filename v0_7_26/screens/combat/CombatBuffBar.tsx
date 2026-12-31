import { Avatar, Badge, Box, Portal, Typography } from '@mui/material';
import { WaterDrop, MoreHoriz } from '@mui/icons-material';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Buff } from '../../types/buff';
import { CombatEntity } from '../../types/entity';
import { BuffIcon } from '../../components/game/BuffIcon';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { useRecentBuffs } from './useRecentBuffs';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { BuffPanelPosition, CombatContext } from '../../components/contexts/combat/combatContext';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { BUFF_PANEL_Z_INDEX_BASE } from '../../util/topLayerZIndex';
import { BuffCategory } from '../../util/buffCategory';
import { GAP_PX, computeBuffSlots } from './computeBuffSlots';
import { clampBuffPanelPosition } from './clampBuffPanelPosition';
import { AnimatedBarFill } from '../../components/game/AnimatedBarFill';

// Mirror CombatStatusFrame's bar colours (its hp gradient at the default,
// unshifted phase hue) so the panel's mini readout matches the main HP bars.
const HP_BAR_GRADIENT =
  'linear-gradient(90deg, hsl(0, 100%, 25%) 0%, hsl(0, 100%, 35%) 30%, hsl(0, 100%, 50%) 70%, hsl(0, 100%, 35%) 100%)';
const BARRIER_BAR_GRADIENT =
  'linear-gradient(90deg, #004B4B 0%, #008B8B 30%, #40E0D0 70%, #008B8B 100%)';
const TEMP_HP_BAR_GRADIENT =
  'linear-gradient(90deg, rgba(180, 130, 0, 0.85) 0%, rgba(218, 165, 32, 0.75) 40%, rgba(255, 215, 0, 0.85) 70%, rgba(218, 165, 32, 0.6) 100%)';

interface BuffRowItem {
  buff: Buff;
  category: BuffCategory;
}

// Stable identity: the panel re-syncs its drag state whenever this prop changes,
// so a fresh object literal per render would loop that effect into an update
// storm for any panel opened without a stored position.
const CENTRED_PANEL_POSITION: BuffPanelPosition = { x: 0, y: 0 };

interface CombatBuffBarProps {
  entity: CombatEntity;
  /** Left-side entities hug the left edge; right-side entities mirror (hug right). */
  left: boolean;
  /** Current combat round, used to decide when a buff has gone static. */
  round: number;
  /** Icon size in px. The number of icons shown follows the measured row width. */
  size?: number;
  /** Stable identifier for this entity (e.g. 'player', 'enemy-party-0'), used to
   *  track which entity's expanded buff panel (if any) is currently pinned. */
  entityKey: string;
  /** Plain resolved name, shown as the expanded panel's title. */
  entityName: string;
}

/**
 * The qi-droplet indicator pinned to the leading (outer) end of the buff row.
 * Styled like a buff icon, with the live droplet count in the corner badge.
 */
const DropletIcon: React.FC<{ count: number; size: number }> = ({ count, size }) => (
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
          <Typography
            sx={{
              mt: 1,
            }}
          >
            {parseTooltipLine(t('Used to activate <name>Droplet Techniques</name>.'))}
          </Typography>
        </Box>
      </GameTooltipBox>
    )}
  >
    <Badge
      badgeContent={
        <Box
          sx={{
            background: 'black',
            color: 'white',
            borderRadius: '50%',
            p: 0.25,
            marginTop: '-15px',
            marginRight: '20px',
            minWidth: '16px',
            height: '16px',
            border: '1px outset gold',
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '90%',
              lineHeight: '12px',
              ml: '-1px',
            }}
          >
            {count}
          </Typography>
        </Box>
      }
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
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
          sx={{ color: 'gold' }}
          style={{
            fontSize: `${size * 0.6}px`,
          }}
        />
      </Avatar>
    </Badge>
  </GameTooltip>
);

/**
 * The expand affordance always shown in the first (outer) buff slot: a square,
 * clearly-clickable button (distinct from the round buff icons) that opens the
 * full effects list. The hidden-count badge only appears once buffs overflow
 * the row, and is non-interactive so it never swallows the click.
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

interface BuffWrapRowProps {
  buffs: Buff[];
  entity: CombatEntity;
  category: BuffCategory;
}

/** An unlabelled, wrapping row of buff icons. Renders nothing when empty, so an
 *  entity with no buffs of a given class leaves no gap between the other rows.
 *  Every icon carries the same category-coloured outline as the compact bar
 *  under the HP readout, so the two surfaces read consistently. */
const BuffWrapRow: React.FC<BuffWrapRowProps> = ({ buffs, entity, category }) => {
  if (buffs.length === 0) {
    return null;
  }
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1.5,
        justifyContent: 'center',
      }}
    >
      {buffs.map((buff) => (
        <BuffIcon
          key={buff.uniqueId ?? buff.name}
          buff={buff}
          entity={entity}
          size={40}
          category={category}
        />
      ))}
    </Box>
  );
};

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

interface MiniStatBarProps {
  pct: number;
  gradient: string;
}

/** A thin, label-free fill bar: no numbers, just how full the pool is. */
const MiniStatBar: React.FC<MiniStatBarProps> = ({ pct, gradient }) => (
  <Box
    sx={{
      width: '100%',
      height: '5px',
      borderRadius: '3px',
      overflow: 'hidden',
      background: 'rgba(0,0,0,0.5)',
      border: '1px solid rgba(212,175,55,0.25)',
    }}
  >
    <AnimatedBarFill
      percentage={Math.max(0, Math.min(100, pct))}
      style={{
        height: '100%',
        background: gradient,
      }}
    />
  </Box>
);

interface ExpandedBuffsPanelProps {
  entity: CombatEntity;
  entityName: string;
  allStatic: Buff[];
  allDynamic: Buff[];
  negative: Buff[];
  /** Last-committed (drag-end) position; only re-read from here on open/close,
   *  never during an in-progress drag (see the local `dragPos` state below). */
  position: BuffPanelPosition;
  zIndex: number;
  onClose: () => void;
  /** Called once, at drag release, with the final position. */
  onMove: (position: BuffPanelPosition) => void;
  onFocus: () => void;
}

/**
 * The persistent, draggable readout an expand button pins to the screen: the
 * entity's name, a trio of thin (number-free) hp/barrier/temp-hp fill bars, then
 * every active buff split into three unlabelled wrapping rows (static, dynamic,
 * afflictions) with no section headers. Several can be open at once, one per
 * entity, each independently draggable.
 */
const ExpandedBuffsPanel: React.FC<ExpandedBuffsPanelProps> = ({
  entity,
  entityName,
  allStatic,
  allDynamic,
  negative,
  position,
  zIndex,
  onClose,
  onMove,
  onFocus,
}) => {
  // Only non-empty groupings render, so a divider is only ever placed between
  // two groupings that both actually exist. Typed explicitly so the category
  // literal narrows to BuffCategory (avoiding 'as const', which is banned).
  const allGroups: { buffs: Buff[]; category: BuffCategory }[] = [
    { buffs: allStatic, category: 'static' },
    { buffs: allDynamic, category: 'dynamic' },
    { buffs: negative, category: 'affliction' },
  ];
  const groups = allGroups.filter((group) => group.buffs.length > 0);

  const variables = getVariablesFromEntity(entity);
  const maxhp = variables.get('maxhp') ?? 0;
  const maxbarrier = variables.get('maxbarrier') ?? 0;
  const hpPct = maxhp > 0 ? (entity.stats.hp / maxhp) * 100 : 0;
  const barrierPct = maxbarrier > 0 ? (entity.stats.barrier / maxbarrier) * 100 : 0;
  const tempPct = maxhp > 0 ? ((entity.stats.temphp ?? 0) / maxhp) * 100 : 0;

  // Local state drives the live drag visual. Only committed to shared (cross-
  // entity) context state via onMove at drag-end, so dragging never turns into
  // a context-wide re-render on every mouse move.
  const [dragPos, setDragPos] = useState(position);
  const latestDragPosRef = useRef(position);
  useEffect(() => {
    setDragPos(position);
    latestDragPosRef.current = position;
  }, [position]);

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
  // in the fight, leaving the panel impossible to close or drag back. Clamping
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
    onFocus();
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
    const clampToViewport = (raw: BuffPanelPosition) =>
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
    // Rendered to document.body: the buff bar sits deep under the combat screen's
    // screenshake transform, which would otherwise turn `position: fixed` into
    // "fixed to that transformed ancestor" instead of the viewport.
    <Portal container={document.body}>
      <Box
        ref={attachPanel}
        onMouseDown={onFocus}
        sx={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          pointerEvents: 'all',
          width: 'min(90vw, 640px)',
          maxHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(20,18,15,0.92)',
          border: '1px solid #d4af37',
          borderRadius: '8px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        }}
        // Dynamic per-frame drag offset: must stay on inline `style` (not `sx`),
        // an `sx` transform would mint a never-evicted emotion class per frame.
        style={{
          zIndex: zIndex,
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
            sx={{ flexGrow: 1, minWidth: 0, cursor: 'grab', userSelect: 'none' }}
          >
            <Typography
              noWrap
              sx={{
                fontSize: '120%',
                fontWeight: 600,
                color: '#f4e4bc',
              }}
            >
              {entityName}
            </Typography>
          </Box>
          <GameCloseButton onClose={onClose} />
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            flexShrink: 0,
            px: 2,
            pt: 1.25,
          }}
        >
          <MiniStatBar pct={hpPct} gradient={HP_BAR_GRADIENT} />
          <MiniStatBar pct={barrierPct} gradient={BARRIER_BAR_GRADIENT} />
          <MiniStatBar pct={tempPct} gradient={TEMP_HP_BAR_GRADIENT} />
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
              <BuffWrapRow buffs={group.buffs} entity={entity} category={group.category} />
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
 * A single-row buff readout sized to the width of the HP bar above it. The outer
 * (leading) end carries fixed indicators: an always-visible expand button sits
 * outermost (opening the full list, badged with a hidden count once buffs
 * overflow the row); the qi-droplet indicator, when unlocked, sits just inside
 * it. Every opponent-applied affliction is shown on the opponent-facing (inner)
 * end; the remaining slots fill with the entity's beneficial buffs.
 *
 * Buffs are split into static and dynamic classes (see useRecentBuffs): dynamic
 * (actively changing) buffs are prioritised for space, static buffs yield their
 * slots first. Within every block the newest-created buff leads, so a fresh buff
 * pushes the oldest one out. Display order is static -> dynamic -> afflictions,
 * mirrored for the enemy.
 */
const CombatBuffBar: React.FC<CombatBuffBarProps> = ({
  entity,
  left,
  round,
  size = 34,
  entityKey,
  entityName,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const {
    openBuffPanelKeys,
    buffPanelPositions,
    toggleBuffPanel,
    closeBuffPanel,
    moveBuffPanel,
    bringBuffPanelToFront,
  } = useContext(CombatContext);
  const panelIndex = openBuffPanelKeys.indexOf(entityKey);
  const isExpanded = panelIndex !== -1;

  useEffect(() => {
    const el = containerRef.current;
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
  }, []);

  const dropletsUnlocked = (entity.maxqiDroplets ?? 0) > 0;
  const dropletCount = entity.stats.qiDroplets ?? 0;

  // Buff icons the measured width allows, after reserving the true widths of the
  // always-visible expand button and the droplet indicator (when unlocked). The
  // hook categorises the buffs and decides which to show within these slots.
  const buffSlots = computeBuffSlots(width, size, dropletsUnlocked);
  const {
    shownEndure,
    shownStatic,
    shownDynamic,
    shownAfflictions,
    allStatic,
    allDynamic,
    negative,
    hidden,
  } = useRecentBuffs(entity.buffs, buffSlots, 0, round);

  // Display order static -> dynamic -> afflictions (afflictions on the inner,
  // opponent-facing end), with endure effects at the outermost end. The enemy
  // mirrors the group order.
  const endureItems: BuffRowItem[] = shownEndure.map((buff) => ({
    buff,
    category: 'static',
  }));
  const staticItems: BuffRowItem[] = shownStatic.map((buff) => ({
    buff,
    category: 'static',
  }));
  const dynamicItems: BuffRowItem[] = shownDynamic.map((buff) => ({
    buff,
    category: 'dynamic',
  }));
  const afflictionItems: BuffRowItem[] = shownAfflictions.map((buff) => ({
    buff,
    category: 'affliction',
  }));
  const ordered: BuffRowItem[] = left
    ? [...endureItems, ...staticItems, ...dynamicItems, ...afflictionItems]
    : [...afflictionItems, ...dynamicItems, ...staticItems, ...endureItems];

  const buffNodes = ordered.map(({ buff, category }) => (
    <Box sx={{ flexShrink: 0, pointerEvents: 'all' }}>
      <BuffIcon buff={buff} entity={entity} size={size} category={category} />
    </Box>
  ));

  const dropletNode = dropletsUnlocked ? (
    <Box key="droplet" sx={{ flexShrink: 0, pointerEvents: 'all' }}>
      <DropletIcon count={dropletCount} size={size} />
    </Box>
  ) : null;

  const expandNode = (
    <Box
      key="expand"
      sx={{
        flexShrink: 0,
        pointerEvents: 'all',
        // Tucks the (larger, 42px) button to the row's outer edge. Its full width
        // is still reserved when budgeting buff slots (see computeBuffSlots), so
        // this purely-visual overhang never lets a buff bleed past the frame.
        // Must follow `left`: this box sits first-in-row for the player but
        // last-in-row for the mirrored enemy, so a fixed `ml` pulled it into the
        // neighbouring buff icon on the enemy side instead of the frame edge.
        ...(left ? { ml: '-15px' } : { mr: '-15px' }),
      }}
    >
      <ExpandButton size={size} hidden={hidden} onClick={() => toggleBuffPanel(entityKey)} />
    </Box>
  );

  return (
    <Box
      ref={containerRef}
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
      style={{
        gap: `${GAP_PX}px`,
        justifyContent: left ? 'flex-start' : 'flex-end',
        minHeight: `${size + 2}px`,
      }}
    >
      {/* Outermost slot is the always-visible expand button, then the droplet
          indicator, then the buffs; mirrored to the right edge for the enemy. */}
      {left && expandNode}
      {left && dropletNode}
      {buffNodes}
      {!left && dropletNode}
      {!left && expandNode}

      {isExpanded && (
        <ExpandedBuffsPanel
          entity={entity}
          entityName={entityName}
          allStatic={allStatic}
          allDynamic={allDynamic}
          negative={negative}
          position={buffPanelPositions[entityKey] ?? CENTRED_PANEL_POSITION}
          zIndex={BUFF_PANEL_Z_INDEX_BASE + panelIndex}
          onClose={() => closeBuffPanel(entityKey)}
          onMove={(pos) => moveBuffPanel(entityKey, pos)}
          onFocus={() => bringBuffPanelToFront(entityKey)}
        />
      )}
    </Box>
  );
};

export const MemoCombatBuffBar = React.memo(CombatBuffBar);
