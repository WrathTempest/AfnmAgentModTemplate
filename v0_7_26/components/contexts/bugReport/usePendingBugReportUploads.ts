import { useCallback, useEffect, useRef, useState } from 'react';
import { getAnalyticsService } from '../../hooks/analytics/AnalyticsService';
import { useToast } from '../../game/useToast';
import { t } from '../../../util/translation';

/** How long to wait before the first retry. */
const INITIAL_RETRY_MS = 5_000;

/** Ceiling on the backoff. A player who filed a report and then lost their
 *  connection for an hour still gets it delivered within a few minutes of
 *  coming back, without hammering the endpoint in the meantime. */
const MAX_RETRY_MS = 5 * 60 * 1000;

/** How long the "retrying in the background" notice stays up after the first
 *  failed attempt. Long enough to read, short enough that the player is not
 *  left staring at a status line for the rest of the session. */
const RETRY_NOTICE_MS = 6_000;

/** What the corner indicator should be showing.
 *  - `uploading`: an attempt is in flight and the player has not been told
 *    about a failure yet.
 *  - `retrying`: the first attempt failed; the notice is up briefly before the
 *    queue drops to silent background retries.
 *  - `idle`: nothing to show, either because there is no work or because the
 *    retries have gone quiet. The outcome arrives as a toast. */
export type BugReportUploadStatus = 'idle' | 'uploading' | 'retrying';

/** Runs the pending bug-report queue: uploads each report that is waiting on
 *  disk, retrying with a doubling backoff until the server accepts it, and only
 *  then deleting it. Reports left over from a previous launch (a crash, a
 *  quit mid-upload, an offline player) are picked up on mount.
 *
 *  Retries can run for minutes, so the indicator does not sit on screen for the
 *  whole run: the first failure swaps it to a short notice and then hides it.
 *  From there the drain is silent and the player only hears about the report
 *  again when it lands or is discarded, both of which toast.
 *
 *  Returns what the corner indicator should show, and a `kick` to call when a
 *  new report has just been queued. */
export function usePendingBugReportUploads(): {
  status: BugReportUploadStatus;
  kick: () => void;
} {
  const [status, setStatus] = useState<BugReportUploadStatus>('idle');
  const { showToast } = useToast();
  // Guards against two loops draining the same queue: the mount effect and a
  // freshly submitted report can both ask to run.
  const runningRef = useRef(false);
  const cancelledRef = useRef(false);
  // Set as soon as an attempt fails: from then on this run never puts the
  // indicator back into `uploading`, so a retry that starts before the notice
  // has timed out cannot flip the message back.
  const backgroundRef = useRef(false);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Held in a ref so the loop always calls the current toast without being torn
  // down and restarted whenever the toast provider re-renders.
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const clearNoticeTimer = useCallback(() => {
    if (noticeTimerRef.current === null) return;
    clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = null;
  }, []);

  const kick = useCallback(() => {
    if (runningRef.current || !window.bugReportAPI) return;
    runningRef.current = true;
    backgroundRef.current = false;
    clearNoticeTimer();

    void (async () => {
      const api = window.bugReportAPI;
      let backoff = INITIAL_RETRY_MS;
      try {
        while (!cancelledRef.current) {
          const pending = await api!.listPendingReports();
          if (pending.length === 0) break;

          if (!backgroundRef.current) setStatus('uploading');
          const report = pending[0]!;
          const analytics = getAnalyticsService();
          const result = analytics
            ? await analytics.uploadBugReport(report)
            : { success: false, error: 'Analytics service unavailable' };

          if (cancelledRef.current) break;

          if (result.success) {
            await api!.clearPendingReport(report.id);
            showToastRef.current(
              t('Feedback sent. Thank you! The developers will review it soon.'),
              5000,
              'success',
            );
            backoff = INITIAL_RETRY_MS;
            continue;
          }

          if (result.permanent) {
            // The server will refuse this report every time it is offered, so
            // holding on to it only means a spinner the player cannot dismiss.
            console.error(
              `Bug report ${report.id} rejected by the server (${result.error ?? 'unknown'}); discarding it`,
            );
            await api!.clearPendingReport(report.id);
            showToastRef.current(
              t('Your feedback could not be submitted and has been discarded.'),
              5000,
              'error',
            );
            backoff = INITIAL_RETRY_MS;
            continue;
          }

          console.warn(
            `Bug report ${report.id} upload failed (${result.error ?? 'unknown'}), retrying in ${backoff}ms`,
          );
          if (!backgroundRef.current) {
            // Tell the player once that the upload is now the queue's problem,
            // then get the indicator off their screen. Marking the run as
            // backgrounded here (not when the notice expires) keeps a retry
            // that fires inside the notice window from re-showing "Uploading".
            backgroundRef.current = true;
            setStatus('retrying');
            noticeTimerRef.current = setTimeout(() => {
              noticeTimerRef.current = null;
              setStatus('idle');
            }, RETRY_NOTICE_MS);
          }
          await new Promise((resolve) => setTimeout(resolve, backoff));
          backoff = Math.min(backoff * 2, MAX_RETRY_MS);
        }
      } catch (err) {
        console.error('Pending bug report upload loop failed:', err);
      } finally {
        runningRef.current = false;
        clearNoticeTimer();
        setStatus('idle');
      }
    })();
  }, [clearNoticeTimer]);

  // Deliver anything left over from a previous launch.
  useEffect(() => {
    cancelledRef.current = false;
    kick();
    return () => {
      cancelledRef.current = true;
      clearNoticeTimer();
    };
  }, [kick, clearNoticeTimer]);

  return { status, kick };
}
