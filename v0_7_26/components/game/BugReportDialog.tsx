import { useTheme } from '@mui/material/styles';
import { Box, Checkbox, Divider, TextField, Typography } from '@mui/material';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import discordLogo from '../../assets/discord_logo.svg';
import type { RootState } from '../../store';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import { t } from '../../util/translation';
import { getStickyValue } from '../../util/stickyState';
import { useToast } from './useToast';
import { GameDialog } from './GameDialog';
import { BUG_REPORT_DIALOG_Z_INDEX } from '../../util/topLayerZIndex';
import { GameButton } from '../mui/GameButton';
import { SelectField } from '../mui/SelectField';
import { ScreenshotAnnotator, ScreenshotAnnotatorHandle } from './ScreenshotAnnotator';
import { getAnalyticsService } from '../hooks/analytics/AnalyticsService';
import type { BugReportQueueRequest, DiscordAuthStatus } from '../../types/electron';
import { useStickyState } from '../hooks/useStickyState';
import { getVideoDiagnostics } from '../../util/videoDiagnostics';
import { useKeybindings } from '../contexts/keybindings/KeybindingsContext';
import { buildKeybindingFromEvent } from '../../types/keybindings';

const POST_TO_DISCORD_STICKY_KEY = 'BugReportPostToDiscord';

const activeBugReportHosts = new Set<HTMLDialogElement>();

const blockBugReportBackgroundInput = (event: Event) => {
  // Escape must reach GameDialog's high-priority keybinding even if focus has
  // moved outside the reporter. That scope closes the dialog and suppresses
  // lower-priority game keys.
  if (event instanceof KeyboardEvent && event.key === 'Escape') return;

  const target = event.target;
  const isOnReporter =
    target instanceof Element &&
    (Array.from(activeBugReportHosts).some((host) => host.contains(target)) ||
      target.closest('#bugReportCategorymenu') !== null);
  if (isOnReporter) {
    // Keep native scrolling in the reporter, but don't let screen-level wheel
    // handlers (such as the formation canvas zoom) receive the same event.
    if (event.type === 'wheel') event.stopImmediatePropagation();
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
};

const registerBugReportHost = (host: HTMLDialogElement): (() => void) => {
  if (activeBugReportHosts.size === 0) {
    window.addEventListener('mousedown', blockBugReportBackgroundInput, true);
    window.addEventListener('mouseup', blockBugReportBackgroundInput, true);
    window.addEventListener('click', blockBugReportBackgroundInput, true);
    window.addEventListener('wheel', blockBugReportBackgroundInput, {
      capture: true,
      passive: false,
    });
    window.addEventListener('contextmenu', blockBugReportBackgroundInput, true);
    window.addEventListener('keydown', blockBugReportBackgroundInput, true);
    window.addEventListener('keyup', blockBugReportBackgroundInput, true);
    window.addEventListener('pointerdown', blockBugReportBackgroundInput, true);
    window.addEventListener('pointermove', blockBugReportBackgroundInput, true);
  }
  activeBugReportHosts.add(host);

  return () => {
    activeBugReportHosts.delete(host);
    if (activeBugReportHosts.size !== 0) return;

    window.removeEventListener('mousedown', blockBugReportBackgroundInput, true);
    window.removeEventListener('mouseup', blockBugReportBackgroundInput, true);
    window.removeEventListener('click', blockBugReportBackgroundInput, true);
    window.removeEventListener('wheel', blockBugReportBackgroundInput, true);
    window.removeEventListener('contextmenu', blockBugReportBackgroundInput, true);
    window.removeEventListener('keydown', blockBugReportBackgroundInput, true);
    window.removeEventListener('keyup', blockBugReportBackgroundInput, true);
    window.removeEventListener('pointerdown', blockBugReportBackgroundInput, true);
    window.removeEventListener('pointermove', blockBugReportBackgroundInput, true);
  };
};

/** Categories available in the bug-report dialog. The `value` is uploaded as a
 *  Firestore field alongside the description so bug reports can be sorted by
 *  category even if the player does not fill in the description. */
const CATEGORY_OPTIONS: { value: string; name: string }[] = [
  { value: 'suggestion', name: 'Suggestion / Feature Request' },
  { value: 'spelling', name: 'Spelling / Grammar' },
  { value: 'crash', name: 'Crash / Error' },
  { value: 'visual', name: 'Visual bug' },
  { value: 'audio', name: 'Audio bug' },
  { value: 'gameplay', name: 'Gameplay / Mechanic' },
  { value: 'ui', name: 'UI' },
  { value: 'other', name: 'Other' },
];

/** Minimum description length required to enable the submit button. Shorter
 *  descriptions are accepted but the button is disabled to nudge players into
 *  giving enough context to actually reproduce the bug. */
const MIN_DESCRIPTION_LENGTH = 10;

interface BugReportDialogProps {
  /** The screenshot captured when the reporter was opened (drawn on in-dialog),
   *  or null if capture failed / is unavailable. */
  screenshot: Uint8Array | null;
  /** Called when the dialog is dismissed. */
  onClose: () => void;
  /** Description draft owned by the persistent provider so it survives closing. */
  description: string;
  onDescriptionChange: (description: string) => void;
  /** Called once a report has been written to the pending folder, so the
   *  provider's queue runner starts uploading it straight away instead of
   *  waiting for the next launch. */
  onQueued: () => void;
}

type SubmitPhase = 'form' | 'saving';

/** In-game bug reporter. The screenshot is captured before this mounts, shown
 *  here for the player to draw on, then bundled (with the save) and uploaded so
 *  a tracking issue can be filed. */
export const BugReportDialog: React.FC<BugReportDialogProps> = ({
  screenshot,
  onClose,
  description,
  onDescriptionChange,
  onQueued,
}) => {
  const inlineStyleTheme = useTheme();

  const { showToast } = useToast();
  const { bindings } = useKeybindings();

  const annotatorRef = useRef<ScreenshotAnnotatorHandle>(null);
  const [topLayerHost, setTopLayerHost] = useState<HTMLDialogElement | null>(null);

  const [videoDiagnostics] = useState(getVideoDiagnostics);
  const [category, setCategory] = useState<string>(CATEGORY_OPTIONS[0]!.value);
  const [phase, setPhase] = useState<SubmitPhase>('form');
  const [postToDiscord, setPostToDiscord] = useStickyState<boolean>(
    true,
    POST_TO_DISCORD_STICKY_KEY,
  );

  // Discord connection state. Connecting is optional: it only lets a fixed
  // report be credited to the player in the game's credits. The username lives
  // on disk (via the discord auth flow), not Redux, so we read it over IPC.
  const [discordStatus, setDiscordStatus] = useState<DiscordAuthStatus | null>();
  const discordUsername = discordStatus?.username;
  const showDiscordButton =
    discordStatus !== undefined && (!discordUsername || discordStatus?.refreshFailed);
  const [discordConnecting, setDiscordConnecting] = useState(false);

  const descriptionTrimmed = description.trim();
  const descriptionValid = descriptionTrimmed.length >= MIN_DESCRIPTION_LENGTH;

  useEffect(() => {
    if (!topLayerHost) return undefined;
    topLayerHost.showModal();
    return () => {
      if (topLayerHost.open) topLayerHost.close();
    };
  }, [topLayerHost]);

  // On open, read any already-connected Discord identity so returning players
  // see their name straight away without re-authing.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const status = await window.discordAPI?.checkAuth();
        if (!cancelled) setDiscordStatus(status ?? null);
      } catch (err) {
        if (!cancelled) setDiscordStatus(null);
        console.warn('Failed to read Discord auth status for bug report:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Swallow input outside every mounted reporter. A shared listener recognizes
  // all hosts, so an old dialog cannot block clicks in a newer one.
  useEffect(() => {
    if (!topLayerHost) return undefined;
    return registerBugReportHost(topLayerHost);
  }, [topLayerHost]);

  /** Runs the Discord OAuth flow (opens the system browser, same as Patreon)
   *  and records the connected display name. Entitlement is irrelevant here: we
   *  only need the identity to credit the report, so any account that connects
   *  is accepted even if it lacks a build role. */
  const connectDiscord = async () => {
    if (discordConnecting || !window.discordAPI) return;
    setDiscordConnecting(true);
    try {
      const status = await window.discordAPI.startAuth();
      if (status.username) {
        setDiscordStatus(status);
      } else {
        showToast(status.error ?? t('Discord connection failed. Please try again.'), 4000, 'error');
      }
    } catch (err) {
      console.error('Discord connect failed:', err);
      showToast(t('Discord connection failed. Please try again.'), 4000, 'error');
    } finally {
      setDiscordConnecting(false);
    }
  };

  const handleClose = () => {
    if (phase !== 'form') return;
    onClose();
  };

  /** Composites the drawing, serialises the save, and hands the report to main
   *  to be zipped and written to the pending folder. The upload itself is not
   *  waited on: the queue runner in the provider delivers it in the background
   *  and retries until the server takes it, so the player gets their game back
   *  the moment they hit send. Tracking is server-side: the zip lands in
   *  Firestore + GCS so a scheduled GitHub Actions job turns it into a tracking
   *  issue. */
  const submit = async () => {
    if (!descriptionValid || phase !== 'form') return;
    if (!window.bugReportAPI) {
      showToast(t('Feedback is unavailable in this build.'), 4000, 'error');
      return;
    }
    setPhase('saving');

    // Composite the screenshot + annotations. Fall back to the raw capture if
    // the export fails for any reason.
    let finalShot: Uint8Array | null = screenshot;
    let shotExt: 'webp' | 'jpg' = 'jpg';
    if (screenshot && annotatorRef.current) {
      const exported = await annotatorRef.current.exportImage();
      if (exported) {
        finalShot = exported;
        shotExt = 'webp';
      }
    }

    // The reporter lives above the Redux Provider (so it works on the main menu
    // too), so read the store off the global window handle instead of context.
    // window.hasRedux is only true once a save is actually loaded.
    let stateJson: string | null = null;
    let screen = 'menu';
    try {
      if (window.hasRedux && window.gameStore) {
        const state = window.gameStore.getState() as RootState;
        stateJson = JSON.stringify(state);
        screen = determineCurrentScreen(state);
      }
    } catch (err) {
      console.warn('Failed to serialise redux state for bug report:', err);
    }

    const context = getAnalyticsService()?.getReportContext();
    const request: BugReportQueueRequest = {
      videoDiagnostics,
      screenshot: finalShot,
      screenshotExt: shotExt,
      stateJson,
      meta: {
        timestamp: Date.now(),
        category,
        screen,
        description: descriptionTrimmed,
        language: getStickyValue<string>('GameLanguage', 'en'),
        characterId: context?.characterId ?? 'unknown',
        sessionId: context?.sessionId ?? 'unknown',
        postToDiscord,
        ...(discordUsername ? { discordUsername } : {}),
      },
    };

    let queued = false;
    try {
      queued = (await window.bugReportAPI.queueReport(request)) !== null;
    } catch (err) {
      console.error('Bug report failed:', err);
    }

    if (queued) {
      // No toast on the way out: the corner indicator shows the upload running
      // and the queue runner toasts once the server has actually taken it.
      onQueued();
    } else {
      showToast(t('Feedback could not be saved. Please try again.'), 5000, 'error');
    }

    onClose();
  };

  // Existing MUI dialogs hide the app root. Keep the native modal outside that
  // subtree so its controls remain visible to controller scope discovery.
  return createPortal(
    <dialog
      ref={setTopLayerHost}
      className="bug-report-top-layer"
      // React owns dismissal and the provider's open lock, including Escape.
      closedby="none"
      onCancel={(event) => event.preventDefault()}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        maxWidth: 'none',
        maxHeight: 'none',
        margin: 0,
        padding: 0,
        border: 0,
        overflow: 'visible',
        background: 'transparent',
      }}
    >
      {topLayerHost && (
        <GameDialog
          id="bug-report-dialog"
          onClose={handleClose}
          showBackdrop
          width="md"
          title={t('Send Feedback')}
          keybindingPriority={1000}
          dialogZIndex={BUG_REPORT_DIALOG_Z_INDEX}
          portalContainer={topLayerHost}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              px: 3,
              py: 2,
              gap: 2,
              overflowY: 'auto',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <BugReportOutlinedIcon sx={{ color: '#d4af37', mt: 0.25 }} />
              <Typography
                sx={{
                  fontSize: '90%',
                  opacity: 0.75,
                }}
              >
                {t(
                  'Share feedback, report a problem, or suggest an improvement. You can mark the screenshot below, and your save is attached automatically. Your message goes to the developers for review.',
                )}
              </Typography>
            </Box>

            {screenshot && (
              <Box>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                    mb: 0.5,
                  }}
                >
                  {t('Screenshot')}
                </Typography>
                <ScreenshotAnnotator ref={annotatorRef} image={screenshot} />
              </Box>
            )}

            <Box>
              <Typography
                id="bugReportCategoryTitle"
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                  mb: 0.5,
                }}
              >
                {t('Category')}
              </Typography>
              <SelectField
                id="bugReportCategory"
                aria-labelledby="bugReportCategoryTitle"
                sx={{ width: '300px', pointerEvents: 'auto' }}
                dontSort
                menuZIndex={BUG_REPORT_DIALOG_Z_INDEX + 1}
                currentValue={category}
                onSelectionChanged={(v) => setCategory(v)}
                values={Object.fromEntries(
                  CATEGORY_OPTIONS.map((c) => [c.value, { name: t(c.name) }]),
                )}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography
                id="bugReportDescriptionTitle"
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                  mb: 0.5,
                }}
              >
                {t('Description')}
              </Typography>
              <TextField
                aria-labelledby="bugReportDescriptionTitle"
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                onKeyUp={(event) => {
                  // Global hotkeys are suppressed while typing in this field.
                  if (
                    event.key === 'Escape' &&
                    buildKeybindingFromEvent(event.nativeEvent) === bindings.cancel
                  ) {
                    event.stopPropagation();
                    handleClose();
                  }
                }}
                multiline
                rows={5}
                autoFocus
                sx={{ pointerEvents: 'auto', userSelect: 'text' }}
                placeholder={t('What would you like to share?')}
              />
              <Typography
                sx={{
                  fontSize: '90%',
                  mt: 0.5,
                  opacity: 0.65,
                }}
              >
                {t('{count}/{min} characters minimum', {
                  count: descriptionTrimmed.length,
                  min: MIN_DESCRIPTION_LENGTH,
                })}
              </Typography>
            </Box>

            <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.25)' }} />

            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <Checkbox
                aria-labelledby="postBugReportToDiscordTitle"
                color="secondary"
                checked={postToDiscord}
                onChange={(event) => setPostToDiscord(event.target.checked)}
                sx={{ p: 0.5 }}
                style={{
                  marginTop: inlineStyleTheme.spacing(-0.25),
                }}
              />
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.25,
                }}
              >
                <Typography
                  id="postBugReportToDiscordTitle"
                  sx={{
                    fontSize: '100%',
                    fontWeight: 600,
                  }}
                >
                  {t('Post this feedback to the public Discord bug and feature forum')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '90%',
                    opacity: 0.7,
                  }}
                >
                  {t('Other players can add comments and screenshots to discuss your feedback.')}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <Box
                component="img"
                src={discordLogo}
                sx={{ width: 24, height: 24, mt: 0.25, flexShrink: 0 }}
                alt=""
              />
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  flexGrow: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Get Credited')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '90%',
                    opacity: 0.75,
                  }}
                >
                  {discordUsername
                    ? t(
                        'Connected as {name}. Your feedback or suggestions that lead to changes will be credited to you in the game credits.',
                        { name: discordUsername },
                      )
                    : t(
                        'Connect Discord to be credited in the game credits for feedback or suggestions that lead to changes. This is optional.',
                      )}
                </Typography>
                {showDiscordButton && (
                  <Box>
                    <GameButton onClick={() => void connectDiscord()} disabled={discordConnecting}>
                      {discordConnecting
                        ? t('Connecting…')
                        : discordStatus?.refreshFailed
                          ? t('Reconnect Discord')
                          : t('Connect Discord')}
                    </GameButton>
                  </Box>
                )}
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1,
                mt: 1,
              }}
            >
              <GameButton
                onClick={() => {
                  void submit();
                }}
                disabled={!descriptionValid || phase !== 'form'}
                fancyBorder
              >
                {phase === 'saving' ? t('Sending…') : t('Send Feedback')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      <style>{`.bug-report-top-layer::backdrop { background: transparent; }`}</style>
    </dialog>,
    document.body,
  );
};
