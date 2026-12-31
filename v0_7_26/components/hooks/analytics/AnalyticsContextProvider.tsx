import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { useStickyState } from '../useStickyState';
import {
  AnalyticsContext,
  AnalyticsContextProps,
  progressionFunnelEventsToIgnore,
} from './AnalyticsContext';
import { GameDialog } from '../../game/GameDialog';
import { Box, Typography } from '@mui/material';
import { GameButton } from '../../mui/GameButton';
import { Realm, RealmProgress } from '../../../types/realm';
import { IsDebugContext } from '../../contexts/isDebug/IsDebugContext';
import { t } from '../../../util/translation';
import { initializeAnalyticsService, getAnalyticsService } from './AnalyticsService';
import {
  analyticsConfig,
  DEBUG_ANALYTICS_ENABLED,
  isAnalyticsConfigured,
  isGA4Configured,
  launchTrackingEndpoint,
} from './analyticsConfig';
import { AppVersionContext } from '../../contexts/appVersion/AppVersionContext';
import { TranslationContext } from '../../contexts/translation/translationContext';
import {
  initializeScreenTimeTracker,
  shutdownScreenTimeTracker,
  ScreenTimeData,
  SessionEngagement,
} from './ScreenTimeTracker';
import { isDemoMode } from '../../../util/demoMode';
import { patreonBuildMode } from '../../../util/patreonMode';
import { ScreenType } from '../../../types/GameScreen';

type BuildType = 'demo' | 'release' | 'patreon' | 'patreon-nightly';

function getBuildType(): BuildType {
  if (isDemoMode) return 'demo';
  if (patreonBuildMode === 'nightly') return 'patreon-nightly';
  if (patreonBuildMode === 'patreon') return 'patreon';
  return 'release';
}

async function sendLaunchPing(language: string, version: string): Promise<void> {
  try {
    await fetch(launchTrackingEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ buildType: getBuildType(), language, version }),
    });
  } catch (err) {
    // Launch ping is best-effort — log a warning but never throw
    console.warn('Analytics: launch ping failed', err);
  }
}

const AnalyticsContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [consentPrompted, setConsentPrompted] = useStickyState<boolean>(
    false,
    'analyticsConsentPrompted',
  );
  const [analyticsConsent, setAnalyticsConsent] = useStickyState<boolean>(
    false,
    'analyticsConsent',
  );

  const isDebug = useContext(IsDebugContext).isDebug;
  const { version: appVersion } = useContext(AppVersionContext);
  const { language: gameLanguage } = useContext(TranslationContext);

  const lastErrorTime = useRef(Date.now());
  const lastError = useRef('');
  const lastEvent = useRef('');

  // Initialize analytics services on mount
  useEffect(() => {
    // Initialize the analytics service (handles both GA4 and Firestore routing)
    const service = initializeAnalyticsService({
      ...analyticsConfig,
      enabled: analyticsConsent && (!isDebug || DEBUG_ANALYTICS_ENABLED),
    });

    // Initialize GA4 if configured (free, for standard metrics)
    // Uses Measurement Protocol (direct HTTP) - works reliably in Electron
    if (isGA4Configured()) {
      service.initializeGA4();
      console.log('Analytics: GA4 initialized via Measurement Protocol');
    } else {
      console.warn('Analytics: GA4 not configured. Set apiSecret in analyticsConfig.ts');
    }

    // Log Firestore status
    if (!isAnalyticsConfigured()) {
      console.warn('Analytics: Firestore endpoint not configured. See analyticsConfig.ts');
    } else {
      console.log('Analytics: Firestore initialized');
    }

    // Fire load_game event on app start
    if (analyticsConsent && (!isDebug || DEBUG_ANALYTICS_ENABLED)) {
      service.track('load_game');
    }

    if (appVersion) {
      service.setAppVersion(appVersion);
    }

    return () => {
      service.shutdown();
    };
  }, []);

  // Send a launch ping on startup regardless of analytics consent.
  // Fires once when both language and version are first available.
  const launchPingSent = useRef(false);
  useEffect(() => {
    if (launchPingSent.current || !gameLanguage || !appVersion) return;
    launchPingSent.current = true;
    sendLaunchPing(gameLanguage, appVersion);
  }, [gameLanguage, appVersion]);

  // Update service when consent or debug mode changes
  useEffect(() => {
    const service = getAnalyticsService();
    if (service) {
      service.setEnabled(analyticsConsent && (!isDebug || DEBUG_ANALYTICS_ENABLED));
    }
  }, [analyticsConsent, isDebug]);

  // Update app version when it changes
  useEffect(() => {
    const service = getAnalyticsService();
    if (service && appVersion) {
      service.setAppVersion(appVersion);
    }
  }, [appVersion]);

  // Track game language as a user property and send a de-duplicated player_profile
  // event. One event per calendar day per language — a single active player cannot
  // skew country/language totals.
  useEffect(() => {
    const service = getAnalyticsService();
    if (!service || !analyticsConsent || (isDebug && !DEBUG_ANALYTICS_ENABLED)) return;
    service.setGameLanguage(gameLanguage);
    service.sendPlayerProfile();
  }, [gameLanguage, analyticsConsent, isDebug]);

  // Sanitize props for storage (flatten arrays/objects, truncate strings)
  const sanitizeProps = useCallback(
    (
      props?: Record<
        string,
        string | number | boolean | string[] | Record<string, number> | undefined
      >,
    ): Record<string, string | number | boolean> | undefined => {
      if (!props) return undefined;

      const newProps: Record<string, string | number | boolean> = {};

      for (const [key, value] of Object.entries(props)) {
        if (value === undefined || value === '' || (typeof value === 'number' && isNaN(value))) {
          continue;
        }

        if (typeof value === 'string') {
          // Truncate long strings
          newProps[key] = value.length > 200 ? value.substring(0, 200) : value;
        } else if (typeof value === 'number') {
          newProps[key] = Math.round((value + Number.EPSILON) * 100) / 100;
        } else if (typeof value === 'boolean') {
          newProps[key] = value;
        } else if (Array.isArray(value)) {
          // Join arrays
          const joined = value.join(', ');
          newProps[key] = joined.length > 200 ? joined.substring(0, 200) : joined;
        } else if (typeof value === 'object') {
          // Flatten object to key:value pairs
          const flattened = Object.entries(value)
            .map(([k, v]) => `${k}:${v}`)
            .join(', ');
          newProps[key] = flattened.length > 200 ? flattened.substring(0, 200) : flattened;
        }
      }

      return Object.keys(newProps).length > 0 ? newProps : undefined;
    },
    [],
  );

  const recordAnalytics = useCallback(
    async (
      eventName: string,
      options?: {
        realm?: string;
        realmProgress?: string;
        age?: number;
        playtimeMins?: number;
        props?: Record<
          string,
          string | number | boolean | Record<string, string | number | boolean>
        >;
      },
    ) => {
      if (!analyticsConsent || (isDebug && !DEBUG_ANALYTICS_ENABLED)) {
        console.log(`Analytics: ${eventName}`, options?.props);
        return;
      }

      // Deduplication
      const asStr = eventName + (options?.props ? JSON.stringify(options.props) : '');
      if (lastEvent.current === asStr) {
        return;
      }
      lastEvent.current = asStr;

      const service = getAnalyticsService();
      if (!service) {
        console.warn('Analytics: Service not initialized');
        return;
      }

      await service.track(eventName, options);
    },
    [analyticsConsent, isDebug],
  );

  const addErrorEvent = useCallback(
    (message: string) => {
      if (Date.now() - lastErrorTime.current > 10000 && lastError.current !== message) {
        lastErrorTime.current = Date.now();
        lastError.current = message;

        recordAnalytics('error', {
          props: { message },
        });
      }
    },
    [recordAnalytics],
  );

  const addDesignEvent = useCallback(
    (
      eventName: string[],
      props?: Record<
        string,
        string | number | boolean | string[] | Record<string, number> | undefined
      >,
    ) => {
      const actualName = eventName.join(':');
      const sanitized = sanitizeProps(props);
      recordAnalytics(actualName, { props: sanitized });
    },
    [recordAnalytics, sanitizeProps],
  );

  const addProgressionEvent = useCallback(
    (eventName: string[], age: number, playtime: number, name?: string) => {
      const actualName = eventName.join(':');

      if (progressionFunnelEventsToIgnore.includes(actualName)) {
        return;
      }

      const playtimeMins = Math.ceil(playtime / (1000 * 60));

      recordAnalytics(`progression:${actualName}`, {
        age,
        playtimeMins,
        props: name ? { name } : undefined,
      });
    },
    [recordAnalytics],
  );

  const addDeathEvent = useCallback(
    (realm: Realm, realmProgress: RealmProgress, age: number) => {
      recordAnalytics('death', {
        realm,
        realmProgress,
        age,
      });
    },
    [recordAnalytics],
  );

  // Screen view tracking
  const trackScreenView = useCallback(
    (screen: ScreenType) => {
      recordAnalytics('screen_view', {
        props: {
          screen_name: screen,
          screen_class: screen,
        },
      });
    },
    [recordAnalytics],
  );

  // Screen time tracking (called when leaving a screen)
  const trackScreenTime = useCallback(
    (screen: ScreenType, activeTimeMs: number, totalTimeMs: number, interactionCount: number) => {
      // Only track if user spent meaningful time (at least 1 second)
      if (totalTimeMs < 1000) return;

      const activeTimeSec = Math.round(activeTimeMs / 1000);
      const totalTimeSec = Math.round(totalTimeMs / 1000);
      const engagementPercent =
        totalTimeMs > 0 ? Math.round((activeTimeMs / totalTimeMs) * 100) : 0;

      recordAnalytics('screen_time', {
        props: {
          screen_name: screen,
          active_time_sec: activeTimeSec,
          total_time_sec: totalTimeSec,
          engagement_percent: engagementPercent,
          interaction_count: interactionCount,
        },
      });
    },
    [recordAnalytics],
  );

  // Initialize screen time tracker
  const screenTimeTrackerInitialized = useRef(false);

  useEffect(() => {
    if (screenTimeTrackerInitialized.current) return;
    screenTimeTrackerInitialized.current = true;

    // Callback when user leaves a screen
    const handleScreenExit = (data: ScreenTimeData) => {
      trackScreenTime(data.screen, data.activeTime, data.totalTime, data.interactionCount);
    };

    // Callback for periodic engagement reports
    const handleEngagementReport = (engagement: SessionEngagement) => {
      const screenVisitsObj: Record<string, number> = {};
      engagement.screenVisits.forEach((count, screen) => {
        screenVisitsObj[screen] = count;
      });

      recordAnalytics('engagement', {
        props: {
          total_active_sec: Math.round(engagement.totalActiveTime / 1000),
          total_idle_sec: Math.round(engagement.totalIdleTime / 1000),
          peak_screen: engagement.peakEngagementScreen ?? 'none',
          screen_visits: screenVisitsObj,
        },
      });
    };

    initializeScreenTimeTracker(handleScreenExit, handleEngagementReport);

    return () => {
      const finalData = shutdownScreenTimeTracker();
      if (finalData) {
        handleScreenExit(finalData);
      }
    };
  }, [trackScreenTime, recordAnalytics]);

  const contextValue: AnalyticsContextProps = useMemo(
    () => ({
      analyticsConsent,
      setAnalyticsConsent,
      addErrorEvent,
      addDesignEvent,
      addProgressionEvent,
      addDeathEvent,
      trackScreenView,
      trackScreenTime,
    }),
    [
      analyticsConsent,
      setAnalyticsConsent,
      addErrorEvent,
      addDesignEvent,
      addProgressionEvent,
      addDeathEvent,
      trackScreenView,
      trackScreenTime,
    ],
  );

  return (
    <AnalyticsContext.Provider value={contextValue}>
      <>
        {props.children}
        {!consentPrompted && (
          <GameDialog
            id="analytics-consent"
            onClose={() => setConsentPrompted(true)}
            showBackdrop
            width="sm"
            height="40vh"
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "200%",
                  fontWeight: 600,
                  textAlign: "center"
                }}>
                {t('Analytics')}
              </Typography>
              <Typography
                sx={{
                  fontSize: "120%",
                  mt: 2,
                  textAlign: "center"
                }}>
                {t(
                  'To help improve the game and focus on the most enjoyable content we would like to collect anonymised statistics about playstyle, with your consent. You have the right to change your choice at any time in the settings menu.',
                )}
              </Typography>
              <Typography
                sx={{
                  fontSize: "120%",
                  mt: 4,
                  textAlign: "center"
                }}>
                {t('Do you consent to send anonymised data?')}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  mt: 2,
                  gap: 15,
                  justifyContent: "center"
                }}
                data-controller-scope="analytics-consent"
              >
                <GameButton
                  color="secondary"
                  sx={{ background: 'darkgrey', color: 'black' }}
                  onClick={() => setConsentPrompted(true)}
                  data-controller-default="true"
                >
                  {t('No')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setConsentPrompted(true);
                    setAnalyticsConsent(true);
                  }}
                >
                  {t('Yes')}
                </GameButton>
              </Box>
            </Box>
          </GameDialog>
        )}
      </>
    </AnalyticsContext.Provider>
  );
};

export default React.memo(AnalyticsContextProvider);
