import type { CombatLogView } from '../../types/combat';
import { t, getGlobalLanguage, getGlobalTranslations } from '../../util/translation';
import { getUseScientificNotation } from '../../util/formatNumber';
import { combatLogMessages } from '../../combat/replayLog';
import { stripCombatLogTags } from '../../components/tooltip/tooltipTagExpander';
import type { ExportRequest } from './combatLogExport.worker';

export async function exportCombatLog(
  log: CombatLogView,
  length = log.length,
  signal?: AbortSignal,
): Promise<Blob> {
  signal?.throwIfAborted();
  const batchSize = 1000;
  if (length > batchSize && typeof Worker !== 'undefined') {
    let worker: Worker | undefined;
    let abort: (() => void) | undefined;
    try {
      const encoder = new Worker(new URL('./combatLogExport.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker = encoder;
      return await new Promise<Blob>((resolve, reject) => {
        abort = () => reject(signal?.reason);
        signal?.addEventListener('abort', abort, { once: true });
        let offset = 0;
        encoder.onerror = reject;
        encoder.onmessageerror = reject;
        encoder.onmessage = ({ data }: MessageEvent<Blob | null>) => {
          if (data) {
            resolve(data);
            return;
          }
          // Send only the messages. Copying an entire fight across the worker
          // boundary in one call would stall the renderer before export began.
          try {
            const messages = combatLogMessages(log, offset, Math.min(offset + batchSize, length));
            offset += messages.length;
            encoder.postMessage({ messages, last: offset === length } satisfies ExportRequest);
          } catch (error) {
            reject(error);
          }
        };
        encoder.postMessage({
          language: getGlobalLanguage(),
          translations: getGlobalTranslations(),
          scientific: getUseScientificNotation(),
        } satisfies ExportRequest);
      });
    } catch {
      signal?.throwIfAborted();
      // Hosts without module worker support can still export the complete file.
    } finally {
      if (abort) signal?.removeEventListener('abort', abort);
      worker?.terminate();
    }
  }

  const chunks: Blob[] = [];
  for (let i = 0; i < length; i += batchSize) {
    const lines = combatLogMessages(log, i, Math.min(i + batchSize, length)).map((message) =>
      stripCombatLogTags(t(message)),
    );
    chunks.push(new Blob([i ? '\n' : '', lines.join('\n')]));
  }
  return new Blob(chunks, { type: 'text/plain;charset=utf-8' });
}
