import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Portal } from '@mui/material';
import type { RootState } from '../../../store';
import type { BugReportQueueRequest } from '../../../types/electron';
import { getActiveWorldMapReactFlow } from '../../../mod/worldMapViewportRegistry';
import { determineCurrentScreen } from '../../../util/determineCurrentScreen';
import { getStickyValue } from '../../../util/stickyState';
import { summarizePerformanceFrames } from '../../../util/performanceFrames';
import { t } from '../../../util/translation';
import { BUG_REPORT_BUTTON_Z_INDEX } from '../../../util/topLayerZIndex';
import { getAnalyticsService } from '../../hooks/analytics/AnalyticsService';
import { useKeybinding } from '../../hooks/keybinding/useKeybinding';
import { GameButton } from '../../mui/GameButton';
import { useToast } from '../../game/useToast';
import { VfxContext } from '../vfx/vfxContext';
import { IsDebugContext } from '../isDebug/IsDebugContext';
import { BugReportBattleScreenContext, BugReportContext } from './BugReportContext';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Checks the portions of Redux state read by determineCurrentScreen. */
const isRootState = (value: unknown): value is RootState => {
  if (!isRecord(value)) return false;

  const requiredSlices = [
    'gameEvent',
    'combat',
    'crafting',
    'auction',
    'newGame',
    'screen',
    'house',
    'location',
  ];
  if (!requiredSlices.every((slice) => isRecord(value[slice]))) return false;

  const newGame = value.newGame;
  const screen = value.screen;
  return (
    isRecord(newGame) &&
    typeof newGame.characterCreated === 'boolean' &&
    isRecord(screen) &&
    typeof screen.screen === 'string'
  );
};

const getCaptureState = (): RootState | undefined => {
  if (!window.hasRedux) return undefined;
  const state = window.gameStore?.getState();
  return isRootState(state) ? state : undefined;
};

function FpsCounter() {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    let frame = 0;
    let started: number | undefined;
    let count = 0;
    const sample = (now: number) => {
      if (started === undefined) {
        started = now;
      } else {
        count++;
        const elapsed = now - started;
        if (elapsed >= 1000) {
          setFps(Math.round((count * 1000) / elapsed));
          started = now;
          count = 0;
        }
      }
      frame = requestAnimationFrame(sample);
    };
    frame = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderRadius: 1,
        px: 1,
        py: 0.5,
        minWidth: '8ch',
        textAlign: 'center',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {fps ?? '--'} FPS
    </Box>
  );
}

export function DevFpsCounter() {
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const isBattleScreen = useContext(BugReportBattleScreenContext);
  if (!isDebug && !isDebugOverride) return null;

  return (
    <Portal container={document.body}>
      <Box
        style={{
          position: 'fixed',
          top: 12,
          right: isBattleScreen ? 280 : 16,
          zIndex: BUG_REPORT_BUTTON_Z_INDEX,
          pointerEvents: 'none',
        }}
      >
        <FpsCounter />
      </Box>
    </Portal>
  );
}

/** Mounted only by profiling builds, including before a save is loaded. */
export function PerformanceCaptureReporter() {
  const isBattleScreen = useContext(BugReportBattleScreenContext);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const { reportQueued } = useContext(BugReportContext);
  const { showToast } = useToast();
  const busy = useRef(false);
  const [phase, setPhase] = useState<'idle' | 'starting' | 'recording' | 'saving'>('idle');

  const capture = useCallback(async () => {
    if (busy.current || !window.performanceCaptureAPI) return;
    busy.current = true;
    setPhase('starting');
    let frame = 0;
    let observer: PerformanceObserver | undefined;
    try {
      const analytics = getAnalyticsService();
      const identity = analytics?.getReportContext();
      const snapshot = () => {
        const state = getCaptureState();
        const map = getActiveWorldMapReactFlow();
        return {
          screen: state ? determineCurrentScreen(state) : 'menu',
          location: state?.location.current ?? 'unknown',
          viewport: map?.getViewport() ?? state?.worldMapViewport,
          nodes: map?.getNodes().length,
          edges: map?.getEdges().length,
          documentVisible: document.visibilityState,
          focused: document.hasFocus(),
        };
      };
      const startContext = snapshot();
      const state = getCaptureState();
      const stateJson = state ? JSON.stringify(state) : null;
      const started = await window.performanceCaptureAPI.start();
      setPhase('recording');
      const start = performance.now();
      let previous: number | undefined;
      const intervals: number[] = [];
      const longTasks: { startTime: number; duration: number }[] = [];
      const addTasks = (entries: PerformanceEntry[]) => {
        for (const entry of entries)
          longTasks.push({ startTime: entry.startTime - start, duration: entry.duration });
      };
      if (
        typeof PerformanceObserver !== 'undefined' &&
        PerformanceObserver.supportedEntryTypes.includes('longtask')
      ) {
        observer = new PerformanceObserver((list) => addTasks(list.getEntries()));
        observer.observe({ type: 'longtask' });
      }
      const sample = (now: number) => {
        // RAF timestamps share a frame clock and can precede performance.now()
        // or include capture startup. Measure only between presented frames.
        if (previous !== undefined && intervals.length < 20_000) intervals.push(now - previous);
        previous = now;
        frame = requestAnimationFrame(sample);
      };
      frame = requestAnimationFrame(sample);
      performance.mark('performance-capture-start');
      await new Promise((resolve) => setTimeout(resolve, started.durationMs));
      cancelAnimationFrame(frame);
      if (observer) addTasks(observer.takeRecords());
      observer?.disconnect();
      const elapsedMs = performance.now() - start;
      const summary = summarizePerformanceFrames(intervals);
      performance.mark('performance-capture-end');
      performance.clearMarks('performance-capture-start');
      performance.clearMarks('performance-capture-end');
      setPhase('saving');
      // Save serialization and screenshot capture happen after tracing ends.
      const screenshot = (await window.bugReportAPI?.captureScreenshot().catch(() => null)) ?? null;
      const request: BugReportQueueRequest = {
        screenshot,
        screenshotExt: 'jpg',
        stateJson,
        meta: {
          timestamp: Date.now(),
          category: 'performance',
          screen: startContext.screen,
          // UUID first, before the first period, preserves every capture through monitor deduplication.
          description:
            `Performance capture ${started.id} on ${startContext.screen}.\n` +
            `Location: ${startContext.location}\nVFX: ${quality}\n` +
            `Frame timings: ${JSON.stringify(summary)}\n` +
            '20-second button or controller-triggered capture. Includes Chromium CPU/rendering trace, frame intervals, save and graphics diagnostics.',
          language: getStickyValue<string>('GameLanguage', 'en'),
          characterId: identity?.characterId ?? 'unknown',
          sessionId: identity?.sessionId ?? 'unknown',
          postToDiscord: false,
        },
      };
      await window.performanceCaptureAPI.finish(
        started.id,
        {
          elapsedMs,
          frameIntervalsMs: intervals,
          longTasks,
          context: {
            start: startContext,
            end: snapshot(),
            summary,
            quality,
            accessibilityMode,
            viewportSize: { width: innerWidth, height: innerHeight, devicePixelRatio },
            userAgent: navigator.userAgent,
            controllers: Array.from(navigator.getGamepads?.() ?? []).flatMap((pad) =>
              pad ? [{ id: pad.id, mapping: pad.mapping }] : [],
            ),
          },
        },
        request,
      );
      reportQueued?.();
      showToast(t('Performance capture saved. Submitting to the issue tracker.'), 5000, 'success');
    } catch (error) {
      console.error('Performance capture failed:', error);
      showToast(t('Performance capture failed. Check the game log for details.'), 6000, 'error');
    } finally {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      busy.current = false;
      setPhase('idle');
    }
  }, [quality, accessibilityMode, reportQueued, showToast]);

  const keys = useMemo(
    () => ({ performanceCapture: () => void capture(), F9: () => void capture() }),
    [capture],
  );
  useKeybinding(-1, keys);

  return (
    <Portal container={document.body}>
      <Box
        style={{
          position: 'fixed',
          top: 12,
          right: isBattleScreen ? 280 : 16,
          zIndex: BUG_REPORT_BUTTON_Z_INDEX,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <FpsCounter />
        <GameButton onClick={() => void capture()} disabled={phase !== 'idle'}>
          {phase === 'idle'
            ? t('R3 / F9: Record and submit performance')
            : phase === 'recording'
              ? t('Recording performance for 20 seconds. Keep playing.')
              : phase === 'starting'
                ? t('Starting performance capture...')
                : t('Saving performance capture...')}
        </GameButton>
      </Box>
    </Portal>
  );
}
