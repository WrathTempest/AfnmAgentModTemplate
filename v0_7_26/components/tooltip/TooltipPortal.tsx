import { cssVariableStyle } from '../../util/inlineStyles';
import React, {
  PropsWithChildren,
  createRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Box, LinearProgress, Portal } from '@mui/material';
import { Lock, LockOpen } from '@mui/icons-material';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { useKeybindings } from '../contexts/keybindings/KeybindingsContext';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { getStickyValue, setStickyValue } from '../../util/stickyState';
import { t } from '../../util/translation';
import { TooltipAvoidContext, TooltipAvoidContextProps } from './TooltipAvoidContext';
import {
  TooltipSystemContext,
  TooltipSystemContextProps,
  TooltipSlotRefs,
} from './TooltipSystemContext';
import { computeTooltipAvoidPlacement, computeTooltipColumnTops } from './tooltipPlacement';
import { ControllerContext } from '../controller/ControllerContext';

const MAX_DEPTH = 6;
const LOCK_WAIT_MS = 500;

type LockState = 'none' | 'waiting' | 'loading' | 'locked';

export const TooltipPortal: React.FC<PropsWithChildren> = ({ children }) => {
  const { tooltipLockTimeMs, setTooltipLockTimeMs } = useContext(GameSettings);
  const controller = useContext(ControllerContext);
  const [overflowsViewport, setOverflowsViewport] = useState(false);
  const timedLockEnabled = overflowsViewport && tooltipLockTimeMs > 0;
  const lockTimeMsRef = useRef(tooltipLockTimeMs);
  lockTimeMsRef.current = tooltipLockTimeMs;

  // Backward-compat tooltip avoidance context
  const tooltipAvoidSet = useRef<Set<React.MutableRefObject<HTMLElement | undefined>>>(new Set());
  const tooltipAvoidContextValue: TooltipAvoidContextProps = useMemo(
    () => ({ registered: tooltipAvoidSet.current }),
    [],
  );

  // Pre-allocated slot divs: depth x 2 columns (main, aux)
  const mainSlots = useMemo(
    () => Array.from({ length: MAX_DEPTH }, () => createRef<HTMLDivElement>()),
    [],
  );
  const auxSlots = useMemo(
    () => Array.from({ length: MAX_DEPTH }, () => createRef<HTMLDivElement>()),
    [],
  );

  // Column containers
  const mainColRef = useRef<HTMLDivElement>(null);
  const auxColRef = useRef<HTMLDivElement>(null);

  const layoutRef = useRef<HTMLDivElement>(null);

  // Active tooltips: id -> depth
  const activeTooltipsRef = useRef<Map<string, number>>(new Map());
  const [activeTooltipIds, setActiveTooltipIds] = useState<ReadonlySet<string>>(new Set<string>());
  // Anchor element for the current root (depth 0) tooltip. The layout is
  // positioned above or below this element so it does not cover it.
  const anchorElRef = useRef<HTMLElement | null>(null);
  // Placement preference for the current root tooltip. 'avoid' repositions the
  // layout to one side of the anchor (above/below/left/right, largest free area
  // first) so it never covers the anchor element. undefined keeps the default
  // cursor-anchored placement.
  const placementRef = useRef<'avoid' | undefined>(undefined);

  // Mouse position -- ref always current, state drives layout re-computation
  const mousePosRef = useRef({ x: 0, y: 0 });
  // Snapshot of the cursor position at the moment the current tooltip session
  // anchored. Subsequent reposition calls (e.g. ResizeObserver firing because
  // the lock indicator grew) use this frozen value so the layout doesn't chase
  // the cursor mid-session.
  const layoutMousePosRef = useRef({ x: 0, y: 0 });
  const [layoutPos, setLayoutPos] = useState({
    mainTop: 0,
    mainLeft: 0,
    mainMaxH: 0,
    auxTop: 0,
    auxMaxH: 0,
    // True when aux sits on the right side of main (and grows rightward),
    // false when aux sits on the left side of main (and grows leftward).
    auxOnRight: true,
    // x-coord of aux's edge that sits adjacent to main.
    auxAnchorX: 0,
  });

  // Column widths for overflow-arrow x-positioning
  const [colWidths, setColWidths] = useState({ aux: 0, main: 0 });

  // True once computeLayoutPos has run with measured columns. Gates opacity to
  // avoid showing the layout at (0,0) for one frame before the first measure.
  const [positioned, setPositioned] = useState(false);

  // Directional scroll affordance per column: whether there is hidden content
  // above (can scroll up) and/or below (can scroll down) the visible region.
  // Drives the top/bottom scroll indicators so they only show in a direction
  // that can actually be scrolled. When the column is unlocked (clipped, not
  // scrollable) scrollTop stays 0, so only `down` lights up.
  const [mainScroll, setMainScroll] = useState({ up: false, down: false });
  const [auxScroll, setAuxScroll] = useState({ up: false, down: false });

  // Lock state
  const [lockState, setLockState] = useState<LockState>('none');
  const [lockProgress, setLockProgress] = useState(0);
  const lockWaitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockLoadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lockStartTimeRef = useRef(0);

  // Stable ref so callbacks read current lock state without stale closures
  const isLockedRef = useRef(false);
  isLockedRef.current = lockState === 'locked';

  const isLocked = lockState === 'locked';
  const hasAnyActive = activeTooltipIds.size > 0;
  const isVisible = hasAnyActive || isLocked;

  const stopLockTimers = useCallback(() => {
    if (lockWaitTimerRef.current) {
      clearTimeout(lockWaitTimerRef.current);
      lockWaitTimerRef.current = null;
    }
    if (lockLoadIntervalRef.current) {
      clearInterval(lockLoadIntervalRef.current);
      lockLoadIntervalRef.current = null;
    }
  }, []);

  const computeLayoutPos = useCallback((pos: { x: number; y: number }) => {
    const auxW = auxColRef.current?.offsetWidth ?? 0;
    const mainW = mainColRef.current?.offsetWidth ?? 0;
    const mainScrollH = mainColRef.current?.scrollHeight ?? 0;
    const auxScrollH = auxColRef.current?.scrollHeight ?? 0;
    const COL_GAP = 4;
    const LOCK_INDICATOR_H = 54;
    // Vertical gap between the main column and the lock indicator (matches the
    // layout Box `gap` below), plus a margin keeping the indicator off the
    // screen's bottom edge. The indicator sits beneath the scrollable main
    // column, so we both grow the column's needed height to position the layout
    // AND subtract the reservation from the scroll box's max height. Otherwise a
    // viewport-filling column pushes the lock message off the bottom edge.
    const LOCK_GAP = 4;
    const LOCK_BOTTOM_PAD = 12;
    const overflowingNow = Math.max(mainScrollH, auxScrollH) > window.innerHeight;
    setOverflowsViewport(overflowingNow);
    if (isLockedRef.current) return;
    const lockReserve =
      mainScrollH > 0 && overflowingNow ? LOCK_INDICATOR_H + LOCK_GAP + LOCK_BOTTOM_PAD : 0;
    const mainNeededH = mainScrollH + lockReserve;

    const anchor = anchorElRef.current?.getBoundingClientRect();
    const hasAnchor = !!anchor && anchor.height > 0;
    // 'avoid' repositions the whole layout to one side of the anchor so it does
    // not cover it; without an anchor there is nothing to avoid, so fall back to
    // the default cursor-anchored placement.
    const useAvoid = placementRef.current === 'avoid' && hasAnchor;

    // Main column horizontal + vertical origin.
    let mainLeft: number;
    let placementTop: number | undefined;
    if (useAvoid && anchor) {
      // Place the main column on the free side of the anchor with the largest
      // area that fits it. The aux column follows via the flip logic below.
      const place = computeTooltipAvoidPlacement({
        anchorTop: anchor.top,
        anchorLeft: anchor.left,
        anchorWidth: anchor.width,
        anchorHeight: anchor.height,
        contentW: mainW,
        contentH: Math.max(mainNeededH, auxScrollH),
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
        gap: COL_GAP,
      });
      mainLeft = place.left;
      placementTop = place.top;
    } else {
      // Column order: main is adjacent to cursor, aux on the far side.
      const cursorOnLeft = pos.x < window.innerWidth / 2;
      // Main horizontal: cursor anchored to main's cursor-side edge.
      mainLeft = cursorOnLeft ? pos.x : pos.x - mainW;
      mainLeft = Math.max(0, Math.min(mainLeft, window.innerWidth - mainW));
    }
    const { mainTop, auxTop } = computeTooltipColumnTops({
      anchorTop: hasAnchor && anchor ? anchor.top : pos.y,
      mouseY: pos.y,
      mainContentH: mainNeededH,
      auxContentH: auxScrollH,
      viewportH: window.innerHeight,
      placementTop,
    });
    // Size ordinary tooltips to their measured content. Comparisons can add
    // cards to either column before the next ResizeObserver delivery.
    const mainSpace = window.innerHeight - mainTop;
    const mainMaxH = auxW > 0 ? mainSpace : Math.min(mainNeededH, mainSpace);
    const auxMaxH = Math.max(0, window.innerHeight - auxTop);

    // Aux goes to whichever side of main has more horizontal space available.
    // Crucially, this is independent of aux's measured width -- so the flip
    // decision doesn't change as aux's content loads, avoiding the 1-frame
    // wrong-side flicker that a width-based decision would cause.
    const spaceOnRight = window.innerWidth - (mainLeft + mainW) - COL_GAP;
    const spaceOnLeft = mainLeft - COL_GAP;
    const auxOnRight = spaceOnRight >= spaceOnLeft;
    // Anchor x of aux's edge that sits adjacent to main:
    //   auxOnRight=true  -> aux's LEFT edge (aux extends rightward)
    //   auxOnRight=false -> aux's RIGHT edge (aux extends leftward)
    const auxAnchorX = auxOnRight ? mainLeft + mainW + COL_GAP : mainLeft - COL_GAP;

    if (mainW <= 0 && auxW <= 0) {
      return;
    }
    setLayoutPos({
      mainTop,
      mainLeft,
      mainMaxH: Math.max(0, mainMaxH - lockReserve),
      auxTop,
      auxMaxH,
      auxOnRight,
      auxAnchorX,
    });
    setColWidths({ aux: auxW, main: mainW });
    setPositioned(true);
  }, []);

  // Recompute which scroll directions are available per column. Short columns
  // fit in the viewport and never need a directional indicator.
  const updateScrollState = useCallback(() => {
    const compute = (
      ref: React.RefObject<HTMLDivElement | null>,
    ): { up: boolean; down: boolean } => {
      const el = ref.current;
      if (!el || el.scrollHeight <= el.clientHeight + 1) return { up: false, down: false };
      const up = el.scrollTop > 1;
      const down = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      return { up, down };
    };
    setMainScroll(compute(mainColRef));
    setAuxScroll(compute(auxColRef));
  }, []);

  // Track cursor position so we can anchor the layout when a tooltip activates.
  // We deliberately do NOT reposition on every mousemove -- tooltips should
  // appear at the cursor and stay there, not chase it (chasing causes flicker
  // and jitter as content sizes change).
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Anchor the layout once when active tooltips change. useLayoutEffect runs
  // after portal commits but before paint, so column measurements are accurate.
  useLayoutEffect(() => {
    if (!hasAnyActive) return;
    if (isLockedRef.current) return;
    setPositioned(false);
    layoutMousePosRef.current = mousePosRef.current;
    computeLayoutPos(layoutMousePosRef.current);
  }, [activeTooltipIds, hasAnyActive, computeLayoutPos]);

  // Safety net: when the first compute happens before content has portaled
  // into the slots (data is set in a useEffect that runs after the initial
  // useLayoutEffect), `positioned` stays false. Retry on every render until
  // a measurement succeeds. computeLayoutPos's early-exit makes this a no-op
  // when there is no content, so it won't loop.
  useLayoutEffect(() => {
    if (!hasAnyActive) return;
    if (isLockedRef.current) return;
    if (positioned) return;
    computeLayoutPos(layoutMousePosRef.current);
  });

  // Detect tooltip size changes so the layout and scroll indicators stay current.
  useEffect(() => {
    if (!hasAnyActive) {
      setOverflowsViewport(false);
      setMainScroll({ up: false, down: false });
      setAuxScroll({ up: false, down: false });
      setPositioned(false);
      return;
    }

    const observer = new ResizeObserver(() => {
      updateScrollState();
      computeLayoutPos(layoutMousePosRef.current);
    });

    if (mainColRef.current) observer.observe(mainColRef.current);
    if (auxColRef.current) observer.observe(auxColRef.current);

    // Content can grow inside a column whose max-height is already fixed.
    for (const slot of [...mainSlots, ...auxSlots]) {
      if (slot.current) observer.observe(slot.current);
    }

    const onResize = () => {
      computeLayoutPos(layoutMousePosRef.current);
    };
    window.addEventListener('resize', onResize);
    updateScrollState();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [hasAnyActive, updateScrollState, computeLayoutPos, mainSlots, auxSlots]);

  // Recompute scroll affordance as the user scrolls a locked column, and once
  // more whenever the lock state flips (locking turns overflowY:hidden into
  // auto, which can change clientHeight/scrollability).
  useEffect(() => {
    const main = mainColRef.current;
    const aux = auxColRef.current;
    const onScroll = () => updateScrollState();
    main?.addEventListener('scroll', onScroll, { passive: true });
    aux?.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
    return () => {
      main?.removeEventListener('scroll', onScroll);
      aux?.removeEventListener('scroll', onScroll);
    };
  }, [updateScrollState, isLocked, layoutPos]);

  // Lock state machine
  useEffect(() => {
    if (isLocked && overflowsViewport) return;

    if (!hasAnyActive || !timedLockEnabled) {
      if (lockState !== 'none') {
        stopLockTimers();
        setLockState('none');
        setLockProgress(0);
      }
      return;
    }

    if (lockState === 'none') {
      setLockState('waiting');
      lockWaitTimerRef.current = setTimeout(() => {
        setLockState('loading');
        lockStartTimeRef.current = Date.now();
        lockLoadIntervalRef.current = setInterval(() => {
          const elapsed = Date.now() - lockStartTimeRef.current;
          const progress = Math.min(1, elapsed / lockTimeMsRef.current);
          setLockProgress(progress);
          if (progress >= 1) {
            stopLockTimers();
            setLockState('locked');
          }
        }, 16);
      }, LOCK_WAIT_MS);
    }
  }, [hasAnyActive, isLocked, lockState, overflowsViewport, stopLockTimers, timedLockEnabled]);

  // Click-to-clear in locked mode
  const clearAll = useCallback(() => {
    stopLockTimers();
    setLockState('none');
    setLockProgress(0);
    activeTooltipsRef.current.clear();
    setActiveTooltipIds(new Set<string>());
    anchorElRef.current = null;
    placementRef.current = undefined;
    if (mainColRef.current) mainColRef.current.scrollTop = 0;
    if (auxColRef.current) auxColRef.current.scrollTop = 0;
  }, [stopLockTimers]);

  useEffect(() => {
    if (!isLocked) return;
    const handleClick = () => clearAll();
    window.addEventListener('click', handleClick, { capture: true });
    return () => window.removeEventListener('click', handleClick, { capture: true });
  }, [isLocked, clearAll]);

  // Register / unregister callbacks
  const onTooltipActive = useCallback(
    (id: string, depth: number, anchorEl?: HTMLElement, placement?: 'avoid') => {
      activeTooltipsRef.current.set(id, depth);
      // Track the root tooltip's anchor element so we can position the layout
      // to one side of it rather than over it.
      if (depth === 0 && anchorEl) {
        anchorElRef.current = anchorEl;
        placementRef.current = placement;
      }
      setActiveTooltipIds(new Set(activeTooltipsRef.current.keys()));
    },
    [],
  );

  const onTooltipInactive = useCallback(
    (id: string) => {
      if (isLockedRef.current) {
        // Anchor gone (menu closed via Escape while locked) means no
        // tooltip can render, so the lock UI would be stranded. Clear it.
        const anchor = anchorElRef.current;
        if (!anchor || !anchor.isConnected) {
          clearAll();
        }
        return;
      }
      activeTooltipsRef.current.delete(id);
      const next = new Set(activeTooltipsRef.current.keys());
      setActiveTooltipIds(next);
      if (next.size === 0) {
        stopLockTimers();
        setLockState('none');
        setLockProgress(0);
      }
    },
    [stopLockTimers, clearAll],
  );

  const getSlotRefs = useCallback(
    (depth: number): TooltipSlotRefs | null => {
      if (depth < 0 || depth >= MAX_DEPTH) return null;
      return {
        main: mainSlots[depth],
        aux: auxSlots[depth],
      };
    },
    [mainSlots, auxSlots],
  );

  // Wheel handlers: in locked mode the column has overflowY:auto so the
  // browser scrolls natively. We just stop bubbling so the page below does
  // not also scroll. No manual scrollTop -- that double-scrolls and jitters.
  const handleWheelStop = useCallback((e: React.WheelEvent) => {
    if (isLockedRef.current) e.stopPropagation();
  }, []);

  const contextValue: TooltipSystemContextProps = useMemo(
    () => ({
      getSlotRefs,
      isLocked,
      activeTooltipIds,
      onTooltipActive,
      onTooltipInactive,
    }),
    [getSlotRefs, isLocked, activeTooltipIds, onTooltipActive, onTooltipInactive],
  );

  const canManuallyLock = overflowsViewport && hasAnyActive && !isLocked && !controller.active;
  const showLockIndicator = canManuallyLock || (overflowsViewport && isLocked);

  // Read the user-bound key for the lockTooltip action (defaults to 'l',
  // user-rebindable through the keybinding settings).
  const { bindings } = useKeybindings();
  const lockKeybinding = bindings.lockTooltip ?? 'l';

  const autoLockKeybinding = bindings.toggleTooltipAutoLock ?? 'a';

  // Register a keybinding that immediately transitions to the locked state,
  // skipping the wait + loading-bar fill. The handler is registered under the
  // default key 'l'; the keybinding system translates the user's rebind so
  // pressing the bound key triggers this handler. The negative priority keeps
  // the tooltip shortcut available without blocking the active screen's keys.
  useKeybinding(
    -1,
    canManuallyLock
      ? {
          a: () => {
            if (timedLockEnabled) {
              setStickyValue('LastTooltipLockTimeMs', tooltipLockTimeMs);
              setTooltipLockTimeMs(0);
            } else {
              setTooltipLockTimeMs(getStickyValue<number>('LastTooltipLockTimeMs', 1500));
            }
          },
          l: () => {
            stopLockTimers();
            setLockState('locked');
            setLockProgress(1);
          },
        }
      : undefined,
  );

  const auxCenterX = layoutPos.auxOnRight
    ? layoutPos.auxAnchorX + colWidths.aux / 2
    : layoutPos.auxAnchorX - colWidths.aux / 2;
  const mainCenterX = layoutPos.mainLeft + colWidths.main / 2;

  // Dark gradient that fades a column edge into darkness so the bouncing scroll
  // arrow reads clearly as "there is more this way". Inset horizontally by the
  // tooltip card's mx margin (theme spacing 1 = 8px each side) so the fade
  // matches the card width. One variant per direction.
  const FADE_H = 48;
  const CARD_MX = 8;

  // Card-aligned horizontal geometry for each column's fade overlays.
  const auxColLeft =
    (layoutPos.auxOnRight ? layoutPos.auxAnchorX : layoutPos.auxAnchorX - colWidths.aux) + CARD_MX;
  const auxColWidth = colWidths.aux - CARD_MX * 2;
  const mainColLeft = layoutPos.mainLeft + CARD_MX;
  const mainColWidth = colWidths.main - CARD_MX * 2;

  return (
    <TooltipSystemContext.Provider value={contextValue}>
      <TooltipAvoidContext.Provider value={tooltipAvoidContextValue}>
        {children}
      </TooltipAvoidContext.Provider>

      <Portal container={document.body}>
        {/* Dark overlay in locked mode */}
        {isLocked && (
          <Box
            sx={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              zIndex: 999990,
              cursor: 'pointer',
              animation: 'ttFadeIn 0.3s ease-out',
              '@keyframes ttFadeIn': { from: { opacity: 0 }, to: { opacity: 1 } },
            }}
          />
        )}

        {/* Aux column: independently positioned. Anchored by its near-to-main
            edge so it grows AWAY from main as content size becomes known. */}
        <Box
          id="aux-tooltip-column"
          ref={auxColRef}
          onWheel={handleWheelStop}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            '& > :empty': { display: 'none' },
            '& > :not(:empty)': { display: 'flex' },
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            position: 'fixed',
            zIndex: 999999,
            userSelect: 'none',
          }}
          style={{
            overflowY: isLocked ? 'auto' : 'hidden',
            pointerEvents: isLocked ? 'all' : 'none',
            maxHeight: `${layoutPos.auxMaxH}px`,
            opacity: isVisible && positioned ? 1 : 0,
            ...(layoutPos.auxOnRight
              ? { top: layoutPos.auxTop, left: layoutPos.auxAnchorX }
              : {
                  top: layoutPos.auxTop,
                  right: window.innerWidth - layoutPos.auxAnchorX,
                }),
          }}
        >
          {auxSlots.map((slotRef, i) => (
            <div
              key={i}
              ref={slotRef}
              style={{ flexDirection: 'column', flexShrink: 0, gap: '6px' }}
            />
          ))}
        </Box>

        {/* Main column + lock indicator: independently positioned next to
            the cursor. */}
        <Box
          ref={layoutRef}
          sx={{
            position: 'fixed',
            zIndex: 999999,
            display: 'flex',
            gap: '4px',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          style={{
            flexDirection:
              layoutPos.mainTop < window.innerHeight * 0.5 ? 'column' : 'column-reverse',
            opacity: isVisible && positioned ? 1 : 0,
            top: layoutPos.mainTop,
            left: layoutPos.mainLeft,
          }}
        >
          <Box
            ref={mainColRef}
            onWheel={handleWheelStop}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              '& > :empty': { display: 'none' },
              '& > :not(:empty)': { display: 'flex' },
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
              maxHeight: 'var(--afnm-finish-tooltipportal-7-0)',
            }}
            style={{
              overflowY: isLocked ? 'auto' : 'hidden',
              pointerEvents: isLocked ? 'all' : 'none',
              ...cssVariableStyle({
                '--afnm-finish-tooltipportal-7-0': `${layoutPos.mainMaxH}px`,
              }),
            }}
          >
            {mainSlots.map((slotRef, i) => (
              <div
                key={i}
                ref={slotRef}
                style={{ flexDirection: 'column', flexShrink: 0, gap: '6px' }}
              />
            ))}
          </Box>

          {showLockIndicator && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                backgroundColor: 'rgba(20,16,12,0.94)',
                borderRadius: '4px',
                border: '1px solid rgba(120,80,40,0.5)',
                color: 'rgba(210,165,90,1)',
                pointerEvents: 'none',
                minWidth: '180px',
              }}
            >
              {isLocked ? <Lock /> : <LockOpen />}
              <Box sx={{ flex: 1, position: 'relative', textAlign: 'center', fontSize: '110%' }}>
                {isLocked
                  ? t('Click anywhere to clear tooltip')
                  : t('Press {key} to lock').replaceAll('{key}', () =>
                      lockKeybinding.toUpperCase(),
                    )}
                {!isLocked && (
                  <div>
                    {(timedLockEnabled
                      ? t('Press {key} to disable auto-lock')
                      : t('Press {key} to enable auto-lock')
                    ).replaceAll('{key}', () => autoLockKeybinding.toUpperCase())}
                  </div>
                )}
                {lockState === 'loading' && (
                  <LinearProgress
                    variant="determinate"
                    value={lockProgress * 100}
                    sx={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: -3,
                      height: '2px',
                      borderRadius: '1px',
                      backgroundColor: 'rgba(60,45,20,0.7)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: 'rgba(210,160,60,1)',
                        borderRadius: '1px',
                      },
                    }}
                  />
                )}
              </Box>
              {isLocked ? <Lock /> : <LockOpen />}
            </Box>
          )}
        </Box>

        {/* Directional scroll indicators (fade + bouncing arrow) per column.
            Each side appears only when there is hidden content in that
            direction, so the bottom cue disappears once scrolled to the end and
            a top cue appears once scrolled away from the start. */}
        {auxScroll.up && (
          <>
            <Box
              sx={{
                position: 'fixed',
                zIndex: 999999,
                pointerEvents: 'none',
                borderRadius: '4px 4px 0 0',
                background:
                  'linear-gradient(to top, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,1) 100%)',
              }}
              style={{
                left: auxColLeft,
                width: auxColWidth,
                top: layoutPos.auxTop,
                height: FADE_H,
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                zIndex: 1000000,
                pointerEvents: 'none',
                transform: 'translateX(-50%)',
                color: 'rgba(210,160,60,0.9)',
                fontSize: '22px',
                lineHeight: 1,
                top: 6,
                animation: 'ttBounceUp 0.9s ease-in-out infinite',
                '@keyframes ttBounceUp': {
                  '0%, 100%': { transform: 'translateX(-50%) translateY(0)' },
                  '50%': { transform: 'translateX(-50%) translateY(-3px)' },
                },
              }}
              style={{
                left: auxCenterX,
                top: layoutPos.auxTop + 6,
              }}
            >
              &#9650;
            </Box>
          </>
        )}
        {auxScroll.down && (
          <>
            <Box
              sx={{
                position: 'fixed',
                zIndex: 999999,
                pointerEvents: 'none',
                borderRadius: '0 0 4px 4px',
                background:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,1) 100%)',
              }}
              style={{
                left: auxColLeft,
                width: auxColWidth,
                top: layoutPos.auxTop + layoutPos.auxMaxH - FADE_H,
                height: FADE_H,
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                zIndex: 1000000,
                pointerEvents: 'none',
                transform: 'translateX(-50%)',
                color: 'rgba(210,160,60,0.9)',
                fontSize: '22px',
                lineHeight: 1,
                bottom: 6,
                animation: 'ttBounceDown 0.9s ease-in-out infinite',
                '@keyframes ttBounceDown': {
                  '0%, 100%': { transform: 'translateX(-50%) translateY(0)' },
                  '50%': { transform: 'translateX(-50%) translateY(3px)' },
                },
              }}
              style={{
                left: auxCenterX,
                bottom: window.innerHeight - (layoutPos.auxTop + layoutPos.auxMaxH) + 6,
              }}
            >
              &#9660;
            </Box>
          </>
        )}
        {mainScroll.up && (
          <>
            <Box
              sx={{
                position: 'fixed',
                zIndex: 999999,
                pointerEvents: 'none',
                borderRadius: '4px 4px 0 0',
                background:
                  'linear-gradient(to top, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,1) 100%)',
              }}
              style={{
                left: mainColLeft,
                width: mainColWidth,
                top: layoutPos.mainTop,
                height: FADE_H,
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                zIndex: 1000000,
                pointerEvents: 'none',
                transform: 'translateX(-50%)',
                color: 'rgba(210,160,60,0.9)',
                fontSize: '22px',
                lineHeight: 1,
                top: 6,
                animation: 'ttBounceUp 0.9s ease-in-out infinite',
                '@keyframes ttBounceUp': {
                  '0%, 100%': { transform: 'translateX(-50%) translateY(0)' },
                  '50%': { transform: 'translateX(-50%) translateY(-3px)' },
                },
              }}
              style={{
                left: mainCenterX,
                top: layoutPos.mainTop + 6,
              }}
            >
              &#9650;
            </Box>
          </>
        )}
        {mainScroll.down && (
          <>
            <Box
              sx={{
                position: 'fixed',
                zIndex: 999999,
                pointerEvents: 'none',
                borderRadius: '0 0 4px 4px',
                background:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,1) 100%)',
              }}
              style={{
                left: mainColLeft,
                width: mainColWidth,
                top: layoutPos.mainTop + layoutPos.mainMaxH - FADE_H,
                height: FADE_H,
              }}
            />
            <Box
              sx={{
                position: 'fixed',
                zIndex: 1000000,
                pointerEvents: 'none',
                transform: 'translateX(-50%)',
                color: 'rgba(210,160,60,0.9)',
                fontSize: '22px',
                lineHeight: 1,
                bottom: 6,
                animation: 'ttBounceDown 0.9s ease-in-out infinite',
                '@keyframes ttBounceDown': {
                  '0%, 100%': { transform: 'translateX(-50%) translateY(0)' },
                  '50%': { transform: 'translateX(-50%) translateY(3px)' },
                },
              }}
              style={{
                left: mainCenterX,
                bottom: window.innerHeight - (layoutPos.mainTop + layoutPos.mainMaxH) + 6,
              }}
            >
              &#9660;
            </Box>
          </>
        )}
      </Portal>
    </TooltipSystemContext.Provider>
  );
};
