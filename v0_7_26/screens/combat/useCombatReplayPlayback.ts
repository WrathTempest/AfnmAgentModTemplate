import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { CombatReplay } from '../../combat/combatReplay';
import { CombatContext, type CombatSpeed } from '../../components/contexts/combat/combatContext';
import type { CurrentCombatState } from '../../types/combat';

interface ReplayCursor {
  timeline: ReturnType<CombatReplay['getTimeline']>;
  /** The scrubber counts visible actions. Logs and snapshots use the raw recording index. */
  position: number;
  index: number;
  state: CurrentCombatState;
  previous?: CurrentCombatState;
  animate: boolean;
}

const replayDurations: Partial<Record<CombatSpeed, number>> = {
  'Very Slow': 3,
  Slow: 1.5,
  Fast: 0.5,
  'Very Fast': 0.25,
  'Instant (Animated)': 0.25,
};

export function useCombatReplayPlayback(
  replay: CombatReplay,
  finalState: CurrentCombatState,
  isometricCombat: boolean,
) {
  const live = useContext(CombatContext);
  const [cursor, setCursor] = useState<ReplayCursor | null>(null);
  const [speed, setSpeed] = useState<CombatSpeed>('Manual');
  const [previousSpeed, setPreviousSpeed] = useState<CombatSpeed>('Normal');
  const [playing, setPlaying] = useState(false);
  const [arenaBusy, setArenaBusy] = useState(false);
  const deathPosition = cursor && finalState.defeatReason === 'death' ? replay.playerDeathPosition : null;
  const [drag, setDrag] = useState<number | null>(null);
  const pending = useRef<number | null>(null);
  const raf = useRef<number | undefined>(undefined);
  const last = (cursor?.timeline.frames.length ?? 1) - 1;
  const position = cursor?.position ?? 0;
  const pace = speed === 'Manual' ? previousSpeed : speed;
  const duration = replayDurations[pace] ?? 1;

  const move = useCallback(
    (position: number, animate: boolean) => {
      setCursor((current) => {
        if (!current || (current.position === position && current.animate === animate))
          return current;
        const index = current.timeline.frames[position];
        if (index === undefined) return current;
        // Read in timeline order so both poses share the forward simulation cache.
        const previous = !animate && index > 0 ? replay.getFrame(index - 1) : undefined;
        return {
          timeline: current.timeline,
          position,
          index,
          state: replay.getFrame(index),
          animate,
          previous,
        };
      });
    },
    [replay],
  );

  function selectSpeed(next: CombatSpeed) {
    if (next === 'Manual') {
      setPlaying(false);
      if (!isometricCombat && cursor?.animate) move(position, false);
    } else {
      setPreviousSpeed(next);
    }
    setSpeed(next);
  }

  useEffect(() => {
    if (!isometricCombat) setArenaBusy(false);
  }, [isometricCombat]);

  useEffect(() => {
    if (!cursor || !playing || position >= last || arenaBusy || drag !== null) return;
    const delay =
      pace === 'Instant' ? 0 : Math.max(450, cursor.state.roundState?.delay ?? 800) * duration;
    const timer = setTimeout(() => {
      move(position + 1, pace !== 'Instant');
      if (position + 1 === last) {
        setPlaying(false);
        setSpeed('Manual');
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [arenaBusy, cursor, drag, duration, position, last, move, pace, playing]);

  function cancelDrag() {
    if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    pending.current = null;
    setDrag(null);
  }
  useEffect(
    () => () => {
      if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    },
    [],
  );

  function seek(position: number) {
    cancelDrag();
    setArenaBusy(false);
    move(position, false);
    if (position === last) {
      setPlaying(false);
      setSpeed('Manual');
    }
  }

  function scrub(value: number, commit: boolean) {
    if (commit) {
      seek(pending.current ?? value);
    } else {
      pending.current = value;
      setDrag(value);
      if (raf.current === undefined)
        raf.current = requestAnimationFrame(() => {
          raf.current = undefined;
          if (pending.current !== null) move(pending.current, false);
        });
    }
  }

  function stop() {
    cancelDrag();
    setPlaying(false);
    setCursor(null);
    setArenaBusy(false);
  }
  function seekManually(position: number) {
    setPlaying(false);
    setSpeed('Manual');
    seek(position);
  }
  function step(offset: -1 | 1) {
    seekManually(Math.max(0, Math.min(last, position + offset)));
  }
  function toggle() {
    if (playing) {
      selectSpeed('Manual');
    } else if (last > 0) {
      if (position === last) seek(0);
      setSpeed(pace);
      setPlaying(true);
    }
  }
  function jumpToDeath() {
    if (deathPosition !== null) seekManually(deathPosition);
  }
  function jumpToQueuedStep(queueIndex: number) {
    if (!cursor) return;
    const position = replay.getTimelinePositionForQueuedAction(cursor.index, queueIndex);
    if (position !== null) seekManually(position);
  }
  return {
    cursor,
    step,
    rounds: cursor?.timeline.rounds ?? [],
    currentRound: cursor?.timeline.rounds.findLast((start) => start.position <= position),
    jumpToRound: seekManually,
    deathPosition,
    jumpToDeath,
    jumpToQueuedStep,
    toggle,
    playing,
    position: drag ?? position,
    scrub,
    last,
    setArenaBusy,
    stop,
    playbackRate:
      drag === null && (playing || (position === last && cursor?.animate)) ? 1 / duration : 0,
    context: cursor
      ? { ...live, speed, previousSpeed, speedMult: duration, setSpeed: selectSpeed }
      : live,
    start() {
      const timeline = replay.getTimeline();
      const position = timeline.rounds[0]?.position ?? 0;
      const index = timeline.frames[position];
      if (index === undefined) return;
      const preferred = live.speed === 'Manual' ? live.previousSpeed : live.speed;
      setPreviousSpeed(
        preferred === 'Manual' || preferred.startsWith('Instant') ? 'Normal' : preferred,
      );
      setSpeed('Manual');
      setPlaying(false);
      cancelDrag();
      setArenaBusy(false);
      setCursor({ timeline, position, index, state: replay.getFrame(index), animate: false });
    },
  };
}
