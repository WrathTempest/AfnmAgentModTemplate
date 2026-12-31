import {
  maxSelectorLength,
  collectLiveValues,
  isSaveEligible,
  maxResponseBytes,
  selectorVersion,
} from '../../../../firebase/functions/src/liveAnalyticsSelectors';
import { useContext, useEffect, useSyncExternalStore } from 'react';
import type { Store } from 'redux';
import { z } from 'zod';
import type { RootState } from '../../../store';
import { IsDebugContext } from '../../contexts/isDebug/IsDebugContext';
import { useAnalytics } from './AnalyticsContext';
import { getAnalyticsService } from './AnalyticsService';
import { analyticsConfig, DEBUG_ANALYTICS_ENABLED, isAnalyticsConfigured } from './analyticsConfig';

const requestsSchema = z.array(
  z.object({
    id: z.string().regex(/^[A-Za-z0-9]{20}$/),
    eligibleWhen: z.string().min(1).max(maxSelectorLength).optional(),
    selectors: z.array(z.string().min(1).max(maxSelectorLength)).min(1).max(32),
  }),
);

function post(path: string, body: string, signal: AbortSignal) {
  return fetch(`${analyticsConfig.endpoint}/live/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-Key': analyticsConfig.apiKey },
    body,
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
  });
}

export async function pollLiveAnalytics(
  playerId: string,
  getSave: (() => unknown) | undefined,
  signal: AbortSignal,
) {
  const response = await post('active', JSON.stringify({ selectorVersion }), signal);
  if (!response.ok) throw new Error(`Live analytics discovery returned ${response.status}`);
  if (!getSave) return;
  const requests = requestsSchema.parse(await response.json());
  const save = getSave();
  for (const { id, selectors, eligibleWhen } of requests) {
    if (signal.aborted) return;
    const marker = `analyticsLiveResponse:${playerId}:${id}`;
    if (localStorage.getItem(marker)) continue;
    try {
      if (!isSaveEligible(save, eligibleWhen)) continue;
      const values = collectLiveValues(save, selectors);
      if (new Blob([JSON.stringify(values)]).size > maxResponseBytes) {
        console.warn('Live analytics response exceeds size limit', id);
        continue;
      }
      const body = JSON.stringify({ requestId: id, playerId, values });
      const result = await post('respond', body, signal);
      if (result.ok) localStorage.setItem(marker, '1');
      else console.warn('Live analytics response failed', id, result.status);
    } catch (error) {
      if (!signal.aborted) console.warn('Live analytics response failed', id, error);
    }
  }
}

const emptySubscribe = () => () => {};

export function useLiveAnalytics(store: Store<RootState> | undefined) {
  const { analyticsConsent } = useAnalytics();
  const { isDebug } = useContext(IsDebugContext);
  const ready = useSyncExternalStore(
    store?.subscribe ?? emptySubscribe,
    () => store?.getState().newGame.characterCreated ?? false,
  );

  useEffect(() => {
    if (!analyticsConsent || (isDebug && !DEBUG_ANALYTICS_ENABLED) || !isAnalyticsConfigured())
      return;
    const controller = new AbortController();
    let busy = false;
    const poll = async () => {
      const service = getAnalyticsService();
      if (!service || busy || controller.signal.aborted) return;
      busy = true;
      try {
        await pollLiveAnalytics(
          service.getPlayerId(),
          ready ? store?.getState : undefined,
          controller.signal,
        );
      } catch (error) {
        if (!controller.signal.aborted) console.warn('Live analytics poll failed', error);
      } finally {
        busy = false;
      }
    };
    // The parent provider initializes the analytics service in its mount effect.
    void Promise.resolve().then(poll);
    const timer = setInterval(poll, 60 * 60 * 1000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [analyticsConsent, isDebug, ready, store]);
}
