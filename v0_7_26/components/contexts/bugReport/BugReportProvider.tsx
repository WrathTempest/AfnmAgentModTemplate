import { cssVariableStyle } from '../../../util/inlineStyles';
import React, {
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSelector } from 'react-redux';
import { Box, CircularProgress, Portal, Typography } from '@mui/material';
import type { RootState } from '../../../store';
import { determineCurrentScreen } from '../../../util/determineCurrentScreen';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { BugReportDialog } from '../../game/BugReportDialog';
import { combatFeedbackButtonLayout } from '../../game/debugButtonPosition';
import { useKeybinding } from '../../hooks/keybinding/useKeybinding';
import { KeyStateContext } from '../../hooks/keybinding/KeybindingContext';
import { useKeybindings } from '../keybindings/KeybindingsContext';
import { GameSettings } from '../gameSettings/gameSettingsContext';
import { GameIconButton } from '../../mui/GameIconButton';
import { t } from '../../../util/translation';
import { BUG_REPORT_BUTTON_Z_INDEX } from '../../../util/topLayerZIndex';
import { usePendingBugReportUploads } from './usePendingBugReportUploads';
import { BugReportBattleScreenContext, BugReportContext } from './BugReportContext';
import type { SaveLoadFailureReport } from './BugReportContext';
import { SaveLoadFailureDialog } from '../saves/SaveLoadFailureDialog';

/** Priority for the always-on bug-report hotkey. The keybinding system keeps
 *  every negative-priority scope active regardless of which screen currently
 *  owns the highest integer priority, so the reporter can be summoned from
 *  anywhere without stealing keys from the active screen. */
const BUG_REPORT_KEY_PRIORITY = -1;

/** The bug-report button is rendered above the save router (so it and its
 *  hotkey work on the main menu), which puts it above the Redux store provider.
 *  It therefore cannot read the current screen itself. This context lets a
 *  watcher mounted *inside* the store provider push the combat screen back up
 *  to the button so it can reposition. */
type BugReportCombatScreen = 'combat' | 'battles' | undefined;
const SetBugReportCombatContext = React.createContext<(screen: BugReportCombatScreen) => void>(
  () => {},
);

/** Mounted inside the store provider; mirrors the live combat-screen flag up to
 *  the bug-report button (which lives above the provider and cannot select it
 *  directly). Renders nothing. */
export const BugReportCombatWatcher: React.FC = () => {
  const setCombat = useContext(SetBugReportCombatContext);
  const screen = useSelector((state: RootState) => determineCurrentScreen(state));
  useEffect(() => {
    setCombat(screen === 'combat' || screen === 'battles' ? screen : undefined);
    // Reset when this watcher unmounts (e.g. save switch tears down the store)
    // so the button doesn't stay stuck in its combat position.
    return () => setCombat(undefined);
  }, [screen, setCombat]);
  return null;
};

/** Default key that opens the reporter. Must match the `openBugReport`
 *  definition's `defaultKey` in `src/types/keybindings.ts`; the keybinding
 *  provider rewrites this to the player's custom key automatically, so we
 *  register the handler under the default (semantic) key. */
const BUG_REPORT_DEFAULT_KEY = 'F8';

/** Small delay before capture so the current frame (and the keypress that
 *  triggered it) has painted. The reporter UI is not shown yet, so the
 *  screenshot captures the game exactly as it was when the player asked. */
const CAPTURE_DELAY_MS = 80;

/** Gold for the in-flight upload, red for the failed-and-retrying notice. */
const UPLOAD_STATUS_COLOUR = '#d4af37';
const RETRY_STATUS_COLOUR = '#ff6b6b';

type Phase = 'closed' | 'capturing' | 'open';

// A provider-local ref prevents repeated opens through one button, while this
// owner also prevents duplicate providers from stacking native modal dialogs.
let activeBugReportOwner: symbol | null = null;

/** Mounts the shared bug-report reporter and wires up the always-on hotkey.
 *  On open it captures a screenshot of the current view FIRST (before rendering
 *  any reporter UI), then opens the dialog with that image so the player can
 *  draw on it. Living above the save router means the hotkey and the reporter
 *  work on the main menu as well as in-game. The reporter is hotkey-only. */
export const BugReportProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const ownerId = useRef(Symbol('bug-report-provider')).current;
  const [phase, setPhase] = useState<Phase>('closed');
  const [screenshot, setScreenshot] = useState<Uint8Array | null>(null);
  const [draftDescription, setDraftDescription] = useState('');
  const [saveLoadFailure, setSaveLoadFailure] = useState<SaveLoadFailureReport | null>(null);
  const busyRef = useRef(false);
  const { status: uploadStatus, kick } = usePendingBugReportUploads();

  // Keep the open lock until the dialog has been removed from the committed
  // tree. Releasing it in closeBugReport would allow another provider to open
  // while the previous native dialog is still closing.
  useEffect(() => {
    if (phase !== 'closed' || !busyRef.current) return;
    busyRef.current = false;
    if (activeBugReportOwner === ownerId) activeBugReportOwner = null;
  }, [ownerId, phase]);

  useEffect(
    () => () => {
      if (activeBugReportOwner === ownerId) activeBugReportOwner = null;
    },
    [ownerId],
  );

  const reportSaveLoadFailure = useCallback((failure: SaveLoadFailureReport) => {
    setSaveLoadFailure(failure);
  }, []);

  const bugReportContext = useMemo(
    () => ({ reportSaveLoadFailure, reportQueued: kick }),
    [reportSaveLoadFailure, kick],
  );

  const openBugReport = useCallback(async () => {
    // Guard against re-entry and a second provider opening another modal.
    if (busyRef.current || (activeBugReportOwner !== null && activeBugReportOwner !== ownerId)) {
      return;
    }
    busyRef.current = true;
    activeBugReportOwner = ownerId;
    setScreenshot(null);
    setPhase('capturing');

    let shot: Uint8Array | null = null;
    if (window.bugReportAPI) {
      await new Promise((resolve) => setTimeout(resolve, CAPTURE_DELAY_MS));
      try {
        shot = await window.bugReportAPI.captureScreenshot();
      } catch (err) {
        console.error('Screenshot capture failed:', err);
      }
    }

    // This provider may have unmounted while screenshot capture was pending.
    if (activeBugReportOwner !== ownerId) return;

    setScreenshot(shot);
    setPhase('open');
  }, [ownerId]);

  const closeBugReport = useCallback(() => {
    setPhase('closed');
    setScreenshot(null);
  }, []);

  const queueBugReport = useCallback(() => {
    setDraftDescription('');
    kick();
  }, [kick]);

  const keyBinding = useMemo(
    () => ({ [BUG_REPORT_DEFAULT_KEY]: () => void openBugReport() }),
    [openBugReport],
  );
  useKeybinding(BUG_REPORT_KEY_PRIORITY, keyBinding);

  const { bindings } = useKeybindings();
  const boundKey = bindings.openBugReport || BUG_REPORT_DEFAULT_KEY;
  const { hideBugReportButton } = useContext(GameSettings);
  const { keyDown } = useContext(KeyStateContext);
  const [combatScreen, setCombatScreen] = useState<BugReportCombatScreen>();
  const isCombat = combatScreen === 'combat';
  const isBattles = combatScreen === 'battles';

  // The button hides while the reporter is capturing or open, so the screenshot
  // shows the game as it was; the upload indicator is not in the capture either
  // (it only appears once a report has been filed) so it can always show.
  const showButton = phase === 'closed' && !hideBugReportButton && !keyDown.Alt;

  return (
    <BugReportContext.Provider value={bugReportContext}>
      <>
        <SetBugReportCombatContext.Provider value={setCombatScreen}>
          <BugReportBattleScreenContext.Provider value={isBattles}>
            {children}
          </BugReportBattleScreenContext.Provider>
        </SetBugReportCombatContext.Provider>
        {(showButton || uploadStatus !== 'idle') && (
          <Portal container={document.body}>
            <Box
              sx={{
                position: 'fixed',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
              style={{
                // Sits above all game UI but below the tooltip overlay so the
                // button's own tooltip renders on top of it, and above the tutorial
                // overlay. Ordering: tutorial < button < tooltips.
                zIndex: BUG_REPORT_BUTTON_Z_INDEX,
                // Battles reserve the top-right corner for feedback, with battle
                // controls to its left. Regular combat keeps feedback in the bottom-right.
                ...(isCombat
                  ? { ...combatFeedbackButtonLayout, pointerEvents: showButton ? 'auto' : 'none' }
                  : isBattles
                    ? { top: 16, right: 16, width: 40, height: 40, justifyContent: 'center' }
                    : { top: 16, left: 16 }),
              }}
            >
              {showButton && (
                <GameIconButton
                  style={isCombat || isBattles ? { width: '100%', height: '100%' } : undefined}
                  aria-label={t('Send feedback')}
                  tooltip={t('Send feedback or suggestions ({key})', {
                    key: boundKey,
                  })}
                  onClick={() => void openBugReport()}
                >
                  <BugReportOutlinedIcon />
                </GameIconButton>
              )}
              {uploadStatus !== 'idle' && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    ...(isCombat && {
                      position: 'absolute',
                      right: 'calc(100% + 8px)',
                      width: 'max-content',
                      maxWidth: 'min(300px, 80vw)',
                    }),
                    ...(isBattles && {
                      position: 'absolute',
                      top: 48,
                      right: 0,
                      width: 'max-content',
                      maxWidth: 'min(300px, 80vw)',
                    }),
                  }}
                >
                  {uploadStatus === 'uploading' && (
                    <CircularProgress
                      size={14}
                      sx={{ color: 'var(--afnm-ring-bugreportprovider-7-0)' }}
                      style={cssVariableStyle({
                        '--afnm-ring-bugreportprovider-7-0': UPLOAD_STATUS_COLOUR,
                      })}
                    />
                  )}
                  <Typography
                    style={{
                      color:
                        uploadStatus === 'uploading' ? UPLOAD_STATUS_COLOUR : RETRY_STATUS_COLOUR,
                    }}
                    sx={{
                      fontSize: '90%',
                      textShadow: '0 1px 3px rgba(0,0,0,0.9)',
                    }}
                  >
                    {uploadStatus === 'uploading'
                      ? t('Sending feedback…')
                      : t('Upload failed. Retrying in the background.')}
                  </Typography>
                </Box>
              )}
            </Box>
          </Portal>
        )}
        {phase === 'open' && (
          <BugReportDialog
            screenshot={screenshot}
            description={draftDescription}
            onDescriptionChange={setDraftDescription}
            onClose={closeBugReport}
            onQueued={queueBugReport}
          />
        )}
        {saveLoadFailure && (
          <SaveLoadFailureDialog
            failure={saveLoadFailure}
            onClose={() => setSaveLoadFailure(null)}
            onQueued={kick}
          />
        )}
      </>
    </BugReportContext.Provider>
  );
};
