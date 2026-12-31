import React, {
  ErrorInfo,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary';
import { ReactReduxContext } from 'react-redux';
import type { RootState } from '../../store';
import { IsDebugContext } from '../contexts/isDebug/IsDebugContext';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../game/GameDialog';
import { GameButton } from './GameButton';
import { ReduxActionLogContext } from '../contexts/redux/ReduxActionLogContext';
import { getAnalyticsService } from '../hooks/analytics/AnalyticsService';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import { t } from '../../util/translation';

let lastErrorTime = 0;
let errorReloads = 0;
let lastCrashError = '';

const ErrorHandler = () => {
  const isDebug = useContext(IsDebugContext).isDebug;
  const { resetBoundary } = useErrorBoundary();
  const actionLogContext = useContext(ReduxActionLogContext);
  const reduxContext = useContext(ReactReduxContext);
  const [isFatalError, setIsFatalError] = useState<boolean>(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'failed'>(
    'idle',
  );
  const [crashId, setCrashId] = useState<string | undefined>();

  // Upload crash report automatically on fatal error
  const uploadCrashReport = async () => {
    if (uploadStatus !== 'idle') return;

    setUploadStatus('uploading');

    try {
      const service = getAnalyticsService();
      if (!service) {
        setUploadStatus('failed');
        return;
      }

      const state: RootState = reduxContext?.store.getState();
      const screen = determineCurrentScreen(state);
      const reduxJson = JSON.stringify(state);
      const actionLog = actionLogContext.logRef.current
        .map((e) => JSON.stringify(e, undefined, 2))
        .join('\n----------------------------------------------------\n');

      const consoleLog = await window.myFS?.readCurrentLog?.().catch(() => undefined);

      const result = await service.uploadCrashReport(
        lastCrashError.substring(0, 500),
        lastCrashError,
        screen,
        reduxJson,
        actionLog,
        consoleLog,
      );

      if (result.success && result.crashId) {
        setUploadStatus('success');
        setCrashId(result.crashId);
      } else {
        setUploadStatus('failed');
      }
    } catch (error) {
      console.error('Failed to upload crash report:', error);
      setUploadStatus('failed');
    }
  };

  useEffect(() => {
    const now = Date.now();
    const diff = now - lastErrorTime;
    lastErrorTime = now;

    if (diff > 2000) {
      errorReloads = 0;
    }

    if (errorReloads > 2 && !isDebug) {
      setIsFatalError(true);
    } else {
      errorReloads++;
      setTimeout(() => {
        resetBoundary();
      }, 1000);
    }
  }, []);

  // Auto-upload crash report when fatal error is detected
  useEffect(() => {
    if (isFatalError && uploadStatus === 'idle') {
      uploadCrashReport();
    }
  }, [isFatalError]);

  if (isFatalError) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'black',
        }}
      >
        <GameDialog id="fatal-error" height="50vh">
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
            }}
          >
            <Typography
              sx={{
                fontSize: '200%',
                textAlign: 'center',
                fontWeight: 600,
              }}
            >
              {t('A Fatal Error has occurred!')}
            </Typography>
            {uploadStatus === 'uploading' && (
              <Typography
                sx={{
                  textAlign: 'center',
                  color: 'info.main',
                }}
              >
                {t('Uploading crash report...')}
              </Typography>
            )}
            {uploadStatus === 'success' && (
              <Typography
                sx={{
                  textAlign: 'center',
                  color: 'success.main',
                }}
              >
                {t('Crash report uploaded successfully.')}
                {crashId && (
                  <Typography component="span" sx={{ opacity: 0.7, ml: 1 }}>
                    (ID: {crashId.substring(0, 8)}...)
                  </Typography>
                )}
              </Typography>
            )}
            {uploadStatus === 'failed' && (
              <Typography
                sx={{
                  textAlign: 'center',
                  color: 'error.main',
                }}
              >
                {t('Failed to upload crash report. Please download and send manually.')}
              </Typography>
            )}
            <Typography
              sx={{
                textAlign: 'center',
              }}
            >
              {t(
                'The game has attempted to recover, but has failed. Click below to download the error report, and send it to the discord bug channel with a description of the preceding steps.',
              )}
            </Typography>
            <GameButton
              onClick={() => {
                const reduxJson = JSON.stringify(reduxContext?.store.getState());
                const actionLog = actionLogContext.logRef.current
                  .map((e) => JSON.stringify(e, undefined, 2))
                  .join('\n----------------------------------------------------\n');

                window.myFS?.saveErrorZip(reduxJson, actionLog);
              }}
            >
              {t('Download error report')}
            </GameButton>
          </Box>
        </GameDialog>
      </Box>
    );
  }

  return null;
};

const AppErrorBoundary: React.FC<PropsWithChildren> = (props) => {
  const isDebug = useContext(IsDebugContext).isDebug;
  const reduxContext = useContext(ReactReduxContext);
  const currentContext = useRef(reduxContext);
  currentContext.current = reduxContext;

  const logError = (error: string) => {
    if (error.includes('ResizeObserver loop completed with undelivered notifications')) {
      return;
    }

    // Store for crash report upload
    lastCrashError = error;

    window.myFS?.writeError(error);
    if (!isDebug) {
      const state: RootState = currentContext.current?.store.getState();
      const screen: string = determineCurrentScreen(state);

      const service = getAnalyticsService();
      if (service) {
        service.track('error', {
          props: {
            screen: screen,
            error: error
              .split('\n')
              .map((e) => {
                if (e.includes('at ')) {
                  if (e.includes('app.asar')) {
                    return 'at ' + e.split('app.asar')[1];
                  } else {
                    const split = e.split('/');
                    return 'at ' + split[split.length - 1];
                  }
                } else {
                  return e;
                }
              })
              .join('\n')
              .substring(0, 160),
          },
        });
      }
    }
  };

  useEffect(() => {
    const errorHandler = (err: ErrorEvent) => {
      logError(JSON.stringify(err.error?.stack ?? err.message ?? err));
    };

    window.addEventListener('error', errorHandler);

    return () => {
      window.removeEventListener('error', errorHandler);
    };
  }, [isDebug]);

  return (
    <ErrorBoundary
      onError={(error: unknown, info: ErrorInfo) => {
        const err = error instanceof Error ? error : new Error(String(error));
        logError(JSON.stringify((err.stack ?? err.message ?? err) + '\n' + info.componentStack));
      }}
      fallback={<ErrorHandler />}
    >
      {props.children}
    </ErrorBoundary>
  );
};

export default React.memo(AppErrorBoundary);
