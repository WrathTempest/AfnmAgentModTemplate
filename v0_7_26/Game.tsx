import { BreakthroughMigrationGate } from './screens/cultivation/BreakthroughMigrationGate';
import AppErrorBoundary from './components/mui/AppErrorBoundary';
import { AppRouter } from './AppRouter';
import { SaveRouter } from './components/contexts/saves/SaveRouter';
import { AudioManager } from './components/audio/AudioManager';
import AppVersionContextProvider from './components/contexts/appVersion/AppVersionContextProvider';
import { CombatContextProvider } from './components/contexts/combat/CombatContextProvider';
import IsDebugContextProvider from './components/contexts/isDebug/IsDebugContextProvider';
import { IsDebugContext } from './components/contexts/isDebug/IsDebugContext';
import UserSessionState from './components/contexts/userSession/UserSessionState';
import { VfxContextProvider } from './components/contexts/vfx/VfxContextProvider';
import { PERFORMANCE_CAPTURE_ENABLED } from './util/performanceBuild';
import {
  DevFpsCounter,
  PerformanceCaptureReporter,
} from './components/contexts/bugReport/PerformanceCaptureReporter';
import { PropsWithChildren, lazy, Suspense, useContext } from 'react';

const DebugComponent = lazy(() =>
  // eslint-disable-next-line no-restricted-syntax
  import('./components/game/DebugComponent').then((m) => ({ default: m.DebugComponent })),
);

const DebugWrapper: React.FC<PropsWithChildren> = ({ children }) => {
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  if (isDebug || isDebugOverride) {
    return (
      <Suspense fallback={null}>
        <DebugComponent>{children}</DebugComponent>
      </Suspense>
    );
  }
  return <>{children}</>;
};

import { EventTrigger } from './components/game/EventTrigger';
import { QuestFocusSync } from './components/game/QuestTracker';
import AnalyticsContextProvider from './components/hooks/analytics/AnalyticsContextProvider';
import KeybindingProvider from './components/hooks/keybinding/KeybindingProvider';
import { TooltipPortal } from './components/tooltip/TooltipPortal';
import { ControllerProvider } from './components/controller/ControllerProvider';
import { ControllerSettingsDialog } from './components/controller/ControllerSettingsDialog';
import { TutorialTrigger } from './components/tutorial/TutorialTrigger';
import { SaveBackupComponent } from './components/contexts/saves/SaveBackupComponent';
import { ReduxActionLogContextProvider } from './components/contexts/redux/ReduxActionLogContextProvider';
import ModLoaderContextProvider from './mod/ModLoaderContextProvider';
import LoadedModPersistor from './mod/LoadedModPersistor';
// Side-effect: registers core mod-API components (GameDialog, PlayerComponent)
// into the registry so useModReduxAPI can expose them without an import cycle.
import './mod/registerModComponents';
import { GameSettingsProvider } from './components/contexts/gameSettings/GameSettingsProvider';
import { GameFlagsProvider } from './components/contexts/gameFlags/GameFlagsContext';
import { TechniqueSearchProvider } from './components/game/techniques/TechniqueSearchProvider';
import { PlayerEntitiesProvider } from './components/contexts/playerEntities/PlayerEntitiesContext';
import { InventoryActionHost } from './components/game/inventory/InventoryActionHost';
import { UnlockedLocationsProvider } from './components/contexts/unlockedLocations/UnlockedLocationsContext';
import { CalendarEventsProvider } from './components/contexts/calendarEvents/CalendarEventsContext';
import { SteamAchievementUnlocker } from './components/game/SteamAchievementUnlocker';
import { SaveErrorProvider } from './components/contexts/saveError/SaveErrorProvider';
import { KeybindingsProvider } from './components/contexts/keybindings/KeybindingsContext';
import { UIVisibilityProvider } from './components/contexts/uiVisibility/UIVisibilityProvider';
import { TranslationProvider } from './components/contexts/translation/TranslationProvider';
import { UIRefreshWrapper } from './components/uiRefresh/UIRefreshWrapper';
import { LanguageDetectionPrompt } from './components/contexts/translation/LanguageDetectionPrompt';
import { ToastProvider } from './components/game/Toast';
import { injectToastStyles } from './components/game/ToastApi';
import {
  BugReportProvider,
  BugReportCombatWatcher,
} from './components/contexts/bugReport/BugReportProvider';

console.log('Game imports complete', Date.now());

// Inject toast styles once on module load
injectToastStyles();

const Game: React.FC = () => {
  return (
    <AppVersionContextProvider>
      <IsDebugContextProvider>
        <TranslationProvider>
          <GameSettingsProvider>
            <KeybindingsProvider>
              <KeybindingProvider>
                <ControllerProvider>
                  <TooltipPortal>
                    <UserSessionState>
                      <AnalyticsContextProvider>
                        <AudioManager>
                          <LanguageDetectionPrompt>
                            <ModLoaderContextProvider>
                              <VfxContextProvider>
                                <ToastProvider>
                                  <CombatContextProvider>
                                    <ReduxActionLogContextProvider>
                                      <SaveErrorProvider>
                                        <BugReportProvider>
                                          <SaveRouter>
                                            <BugReportCombatWatcher />
                                            <SaveBackupComponent>
                                              <AppErrorBoundary>
                                                <LoadedModPersistor>
                                                  <PlayerEntitiesProvider>
                                                    <GameFlagsProvider>
                                                      <BreakthroughMigrationGate>
                                                        <QuestFocusSync />
                                                        <UnlockedLocationsProvider>
                                                          <CalendarEventsProvider>
                                                            <TutorialTrigger>
                                                              <EventTrigger>
                                                                <UIVisibilityProvider>
                                                                  <DebugWrapper>
                                                                    <SteamAchievementUnlocker>
                                                                      <UIRefreshWrapper>
                                                                        <ControllerSettingsDialog />
                                                                        <TechniqueSearchProvider>
                                                                          <InventoryActionHost>
                                                                            <AppRouter />
                                                                          </InventoryActionHost>
                                                                        </TechniqueSearchProvider>
                                                                      </UIRefreshWrapper>
                                                                    </SteamAchievementUnlocker>
                                                                  </DebugWrapper>
                                                                </UIVisibilityProvider>
                                                              </EventTrigger>
                                                            </TutorialTrigger>
                                                          </CalendarEventsProvider>
                                                        </UnlockedLocationsProvider>
                                                      </BreakthroughMigrationGate>
                                                    </GameFlagsProvider>
                                                  </PlayerEntitiesProvider>
                                                </LoadedModPersistor>
                                              </AppErrorBoundary>
                                            </SaveBackupComponent>
                                          </SaveRouter>
                                          {PERFORMANCE_CAPTURE_ENABLED ? (
                                            <PerformanceCaptureReporter />
                                          ) : (
                                            <DevFpsCounter />
                                          )}
                                        </BugReportProvider>
                                      </SaveErrorProvider>
                                    </ReduxActionLogContextProvider>
                                  </CombatContextProvider>
                                </ToastProvider>
                              </VfxContextProvider>
                            </ModLoaderContextProvider>
                          </LanguageDetectionPrompt>
                        </AudioManager>
                      </AnalyticsContextProvider>
                    </UserSessionState>
                  </TooltipPortal>
                </ControllerProvider>
              </KeybindingProvider>
            </KeybindingsProvider>
          </GameSettingsProvider>
        </TranslationProvider>
      </IsDebugContextProvider>
    </AppVersionContextProvider>
  );
};

export default Game;
