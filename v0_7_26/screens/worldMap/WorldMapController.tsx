import { Box } from '@mui/material';
import { useCallback, useContext, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useDispatch } from 'react-redux';
import { useStoreApi, type Viewport } from 'reactflow';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { useControllerActions } from '../../components/controller/useControllerActions';
import type { ControllerAnalogInput } from '../../components/controller/controllerTypes';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { locationMap } from '../../data/locations/locations';
import type { GameLocation } from '../../types/location';
import { t } from '../../util/translation';
import { getMapCursorTarget } from './worldMapControllerMath';
import { applyWorldMapControllerInput } from './applyWorldMapControllerInput';

export function WorldMapController({
  mapRef,
  locations,
  disabled,
  onQuickAccess,
}: {
  mapRef: RefObject<HTMLDivElement | null>;
  locations: readonly GameLocation[];
  disabled: boolean;
  onQuickAccess: () => void;
}) {
  const { active } = useContext(ControllerContext);
  const store = useStoreApi();
  const dispatch = useDispatch();
  const cursorRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<string | undefined>(undefined);
  const highlighted = useRef<HTMLElement | undefined>(undefined);
  const [target, setTarget] = useState<string | undefined>(undefined);
  const center = useCallback(() => {
    // React Flow already tracks these dimensions. Reading clientWidth here
    // forces layout after each camera transform during held-stick movement.
    const { width, height } = store.getState();
    return { x: width / 2, y: height / 2 };
  }, [store]);
  const refreshTarget = useCallback(
    (viewport: Viewport) => {
      const name = getMapCursorTarget(locations, viewport, center());
      if (targetRef.current !== name) {
        targetRef.current = name;
        setTarget(name);
      }
      // Keep a mounted marker without scanning the DOM on every stick update.
      if (highlighted.current?.isConnected && highlighted.current.dataset.id === name) return;
      const node = name
        ? Array.from(
            mapRef.current?.querySelectorAll<HTMLElement>('.react-flow__node-location') ?? [],
          ).find((element) => element.dataset.id === name)
        : undefined;
      if (highlighted.current !== node) {
        highlighted.current?.removeAttribute('data-controller-map-target');
        if (node) node.dataset.controllerMapTarget = 'true';
        highlighted.current = node;
      }
    },
    [locations, center, mapRef],
  );
  useLayoutEffect(() => {
    if (!active) {
      targetRef.current = undefined;
      setTarget(undefined);
      return;
    }
    const update = () => {
      const [x, y, zoom] = store.getState().transform;
      refreshTarget({ x, y, zoom });
    };
    // Camera movement needs a new hit test, not a React render of the cursor.
    // React Flow also reports dimensions and newly mounted location markers.
    const unsubscribe = store.subscribe((state, previous) => {
      if (
        state.transform !== previous.transform ||
        state.width !== previous.width ||
        state.height !== previous.height ||
        state.nodeInternals !== previous.nodeInternals
      )
        update();
    });
    update();
    return () => {
      unsubscribe();
      highlighted.current?.removeAttribute('data-controller-map-target');
      highlighted.current = undefined;
    };
  }, [active, store, refreshTarget]);
  const moveCursor = (input: ControllerAnalogInput) => {
    if (disabled) return false;
    if (cursorRef.current && document.activeElement !== cursorRef.current)
      cursorRef.current.focus({ preventScroll: true });
    return applyWorldMapControllerInput(store.getState(), input, center());
  };
  const movementHints = disabled ? {} : { moveLabel: t('Move'), scrollLabel: t('Zoom') };
  const quickAccess = disabled ? undefined : { label: t('Quick Access'), run: onQuickAccess };
  useControllerActions(mapRef, { analog: moveCursor, ...movementHints, alternate: quickAccess });
  useControllerActions(cursorRef, {
    analog: moveCursor,
    ...movementHints,
    alternate: quickAccess,
    confirm:
      target && !disabled
        ? {
            label: t('View location'),
            run: () => {
              if (targetRef.current) dispatch(setSelectedLocation(targetRef.current));
            },
          }
        : undefined,
  });
  const location = target ? locationMap[target] : undefined;
  return (
    <Box
      ref={cursorRef}
      role="region"
      tabIndex={active ? 0 : -1}
      data-controller-focusable
      data-controller-default="true"
      data-controller-map-cursor
      data-controller-map-location={target}
      aria-label={location ? t(location.displayName ?? location.name) : t('World map cursor')}
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        pointerEvents: 'none',
        '&[data-controller-focus="true"]': {
          outline: 'none !important',
          boxShadow: 'none !important',
        },
      }}
    >
      {active && (
        <>
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              color: target ? '#ffe68b' : '#fff8df',
              filter: 'drop-shadow(0 2px 2px #19120d)',
            }}
          >
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
              <path
                d="M15 7H7V15M29 7H37V15M7 29V37H15M37 29V37H29"
                fill="none"
                stroke="#241a10"
                strokeWidth="5"
              />
              <path
                d="M15 7H7V15M29 7H37V15M7 29V37H15M37 29V37H29"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="22" cy="22" r="2" fill="currentColor" />
            </svg>
            {location && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 50,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  whiteSpace: 'nowrap',
                  px: 1.25,
                  py: 0.5,
                  background: '#21190ee8',
                  border: '1px solid #b39a62',
                  borderRadius: 1,
                  fontSize: 14,
                }}
              >
                {t(location.displayName ?? location.name)}
              </Box>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
