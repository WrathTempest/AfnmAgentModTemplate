import { PropsWithChildren, useCallback, useMemo } from 'react';
import { useStickyState } from '../../hooks/useStickyState';
import { BuffPanelPosition, CombatContext, CombatContextProps, CombatSpeed } from './combatContext';

export const CombatContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [speed, rawSetSpeed] = useStickyState<CombatSpeed>('Normal', 'CombatSpeed');
  const [previousSpeed, setPreviousSpeed] = useStickyState<CombatSpeed>('Normal', 'CombatSpeedPrevious');
  // Persisted: a panel left open (and wherever it was dragged to) stays open
  // into the next combat, same as every other combat UI preference here.
  const [openBuffPanelKeys, setOpenBuffPanelKeys] = useStickyState<string[]>(
    [],
    'CombatOpenBuffPanelKeys',
  );
  const [buffPanelPositions, setBuffPanelPositions] = useStickyState<
    Record<string, BuffPanelPosition>
  >({}, 'CombatBuffPanelPositions');

  // Opening a never-before-placed panel cascades its default position off the
  // last-opened one so simultaneously opened panels don't stack exactly on top
  // of each other. A previously placed panel (even if since closed) keeps its
  // remembered spot.
  const toggleBuffPanel = useCallback(
    (key: string) => {
      if (openBuffPanelKeys.includes(key)) {
        setOpenBuffPanelKeys(openBuffPanelKeys.filter((k) => k !== key));
        return;
      }
      if (!(key in buffPanelPositions)) {
        const cascade = openBuffPanelKeys.length * 28;
        setBuffPanelPositions({ ...buffPanelPositions, [key]: { x: cascade, y: cascade } });
      }
      setOpenBuffPanelKeys([...openBuffPanelKeys, key]);
    },
    [openBuffPanelKeys, buffPanelPositions],
  );

  const closeBuffPanel = useCallback(
    (key: string) => setOpenBuffPanelKeys((prev) => prev.filter((k) => k !== key)),
    [],
  );

  // Committed once at drag-end (not per mousemove), so this rarely fires and
  // never turns dragging into a whole-context re-render storm.
  const moveBuffPanel = useCallback(
    (key: string, position: BuffPanelPosition) =>
      setBuffPanelPositions((prev) => ({ ...prev, [key]: position })),
    [],
  );

  const bringBuffPanelToFront = useCallback(
    (key: string) =>
      setOpenBuffPanelKeys((prev) =>
        prev.length > 0 && prev[prev.length - 1] === key
          ? prev
          : [...prev.filter((k) => k !== key), key],
      ),
    [],
  );

  // Entering Manual captures the speed we are leaving so the toggle hotkey
  // can restore it later. Other speed changes leave previousSpeed alone.
  const setSpeed = useCallback(
    (newSpeed: CombatSpeed) => {
      if (newSpeed === 'Manual' && speed !== 'Manual') {
        setPreviousSpeed(speed);
      }
      rawSetSpeed(newSpeed);
    },
    [speed, setPreviousSpeed, rawSetSpeed],
  );

  const multFromSpeed = useMemo((): number => {
    switch (speed) {
      case 'Very Slow':
        return 3;
      case 'Slow':
        return 1.5;
      case 'Manual':
      case 'Normal':
        return 1;
      case 'Fast':
        return 0.5;
      case 'Very Fast':
        return 0;
      case 'Instant (Animated)':
        return 1;
      case 'Instant':
        return -1;
    }

    return 1;
  }, [speed]);

  const contextValue: CombatContextProps = useMemo(
    () => ({
      speed,
      setSpeed,
      previousSpeed,
      speedMult: multFromSpeed,
      openBuffPanelKeys,
      buffPanelPositions,
      toggleBuffPanel,
      closeBuffPanel,
      moveBuffPanel,
      bringBuffPanelToFront,
    }),
    [
      speed,
      setSpeed,
      previousSpeed,
      multFromSpeed,
      openBuffPanelKeys,
      buffPanelPositions,
      toggleBuffPanel,
      closeBuffPanel,
      moveBuffPanel,
      bringBuffPanelToFront,
    ],
  );

  return <CombatContext.Provider value={contextValue}>{props.children}</CombatContext.Provider>;
};
