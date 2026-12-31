import { Box, Typography, Checkbox, Slider, Tab } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { AnalyticsContext } from '../hooks/analytics/AnalyticsContext';
import { SelectField } from '../mui/SelectField';
import { NumericField } from '../mui/NumericField';
import { usePlaySfx } from '../audio/usePlaySfx';
import { VfxContext, VfxQuality } from '../contexts/vfx/vfxContext';
import { CombatContext, CombatSpeed, combatSpeeds } from '../contexts/combat/combatContext';
import {
  TextSpeed,
  textSpeeds,
  textSpeedToName,
  ThemeContext,
} from '../contexts/theme/ThemeContext';
import { VolumeManagerContext } from '../audio/AudioManagerContext';
import type { Sexuality } from '../../types/mod';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { ControlsComponent } from './ControlsComponent';
import { t } from '../../util/translation';
import { useTranslation } from '../contexts/translation/useTranslation';
import { languageNames } from '../../util/languageNames';
import { SteamLanguageCode } from '../contexts/translation/translationContext';
import { IsDebugContext } from '../contexts/isDebug/IsDebugContext';
import { ModLoaderContext } from '../../mod/ModLoaderContext';
import { LoadedModsComponent, LoadedModsComponentWithCleanse } from './LoadedModsComponent';
import { ReactReduxContext, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useModTabs } from '../../mod/useModTabs';
import { ModTabContent } from '../../mod/ModTabContent';
import { GameButton } from '../mui/GameButton';
import { clearSeenDialogue } from '../../util/seenDialogueStorage';
import { useStickyState } from '../hooks/useStickyState';
import { GameDialog } from './GameDialog';
import { GameMcpSettings } from './GameMcpSettings';

interface OptionsComponentProps {
  playerComponent: React.FC;
}

interface OptionsComponentInnerProps extends OptionsComponentProps {
  activeMods: { id: string; name: string }[];
  hasRedux: boolean;
}

const OptionsComponentInner: React.FC<OptionsComponentInnerProps> = ({
  playerComponent,
  activeMods,
  hasRedux,
}) => {
  const [useCustomCursor, setUseCustomCursor] = useStickyState(true, 'UseCustomCursor');
  const audioContext = useContext(VolumeManagerContext);
  const analyticsContext = useContext(AnalyticsContext);
  const vfxContext = useContext(VfxContext);
  const combatContext = useContext(CombatContext);
  const themeContext = useContext(ThemeContext);
  const gameSettings = useContext(GameSettings);
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const { language, setLanguageManual, availableLanguages } = useTranslation();
  const playSfx = usePlaySfx();
  const { loadedMods } = useContext(ModLoaderContext);

  const [isFullscreen, setIsFullscreen] = useState<boolean | undefined>(undefined);
  const [resolution, setResolution] = useState<string>('1920x1080');
  const [customWidth, setCustomWidth] = useState<string>('1920');
  const [customHeight, setCustomHeight] = useState<string>('1080');
  const [showClearDialogueConfirmation, setShowClearDialogueConfirmation] = useState(false);

  const DEFAULT_RESOLUTION = '1920x1080';

  const PREDEFINED_RESOLUTIONS = [
    '1600x900',
    '1600x1200',
    '1680x1050',
    '1920x1080',
    '1920x1200',
    '2560x1080',
    '2560x1440',
    '2560x1600',
    '3440x1440',
    '3840x2160',
  ];

  const loadIsFullscreen = async () => {
    setIsFullscreen((await window.app?.getFullscreen()) ?? true);
  };

  const loadResolution = async () => {
    const res = (await window.app?.getResolution()) ?? DEFAULT_RESOLUTION;
    // Only accept detected resolutions that are >= 1920x1080, otherwise default
    const resParts = res.split('x');
    let detectedWidth = 0;
    if (resParts.length === 2 && /^\d+$/.test(resParts[0]) && /^\d+$/.test(resParts[1])) {
      detectedWidth = parseInt(resParts[0], 10);
    }
    if (detectedWidth > 0 && detectedWidth < 1920) {
      // Detected resolution is lower than minimum, use default
      setResolution(DEFAULT_RESOLUTION);
    } else if (PREDEFINED_RESOLUTIONS.includes(res)) {
      setResolution(res);
    } else {
      setResolution('custom');
      const parts = res.split('x');
      if (parts.length === 2 && /^\d+$/.test(parts[0]) && /^\d+$/.test(parts[1])) {
        setCustomWidth(parts[0]);
        setCustomHeight(parts[1]);
      }
    }
  };

  useEffect(() => {
    loadIsFullscreen();
    loadResolution();
  }, []);

  const [tab, setTab] = useState('game');
  const modTabs = useModTabs('options');

  const createGameTab = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          flexBasis: 0,
          px: 3,
          pb: 3,
          overflowY: 'auto',
        }}
      >
        <Typography
          id="languageTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Language')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="languageTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={language}
            onSelectionChanged={(newLanguage) => {
              setLanguageManual(newLanguage as SteamLanguageCode);
              playSfx('Select');
            }}
            values={Object.fromEntries(
              availableLanguages
                .filter((code) => isDebug || code !== 'debug')
                .map((code) => [code, { name: languageNames[code] || code }]),
            )}
          />
        </Box>
        <Typography
          id="combatSpeedTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Combat Speed')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="combatSpeedTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={combatContext.speed}
            onSelectionChanged={(v) => combatContext.setSpeed(v as CombatSpeed)}
            values={Object.fromEntries(
              combatSpeeds.map((e) => [e, { name: t(e, {}, 'combatSpeeds') }]),
            )}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="isometricCombatTitle"
            color="secondary"
            checked={!gameSettings.disableIsometricCombat}
            onChange={(e) => {
              gameSettings.setDisableIsometricCombat?.(!e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography id="isometricCombatTitle" sx={{ alignSelf: 'center' }}>
            {t('Isometric combat')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', mt: 2 }}>
          <Checkbox
            aria-labelledby="combatRecordingTitle"
            color="secondary"
            checked={!gameSettings.disableCombatRecording}
            onChange={(e) => {
              gameSettings.setDisableCombatRecording?.(!e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography id="combatRecordingTitle" sx={{ alignSelf: 'center' }}>
            {t('Record combat logs and replays for new fights')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', mt: 2 }}>
          <Checkbox
            aria-labelledby="stancePreviewTitle"
            color="secondary"
            checked={gameSettings.enableStancePreview}
            onChange={(e) => {
              gameSettings.setEnableStancePreview(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="stancePreviewTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Enable Stance Preview')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="removeCombatNumbersTitle"
            color="secondary"
            checked={gameSettings.removeCombatNumbers}
            onChange={(e) => {
              gameSettings.setRemoveCombatNumbers(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="removeCombatNumbersTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Hide Combat Numbers')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="pauseAutoBattleOnLowHealthTitle"
            color="secondary"
            checked={gameSettings.pauseAutoBattleOnLowHealth}
            onChange={(e) => {
              gameSettings.setPauseAutoBattleOnLowHealth(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="pauseAutoBattleOnLowHealthTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Pause Auto-Battle at Low Health')}
          </Typography>
        </Box>
        <Typography
          id="combatZoomTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Combat Zoom')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Slider
            aria-labelledby="combatZoomTitle"
            color="secondary"
            min={50}
            max={150}
            step={5}
            value={Math.round(gameSettings.combatZoom * 100)}
            onChange={(_e, val) => {
              gameSettings.setCombatZoom((Array.isArray(val) ? val[0] : val) / 100);
              playSfx('Select');
            }}
            sx={{ flexGrow: 1, maxWidth: '300px', mr: 1 }}
          />
          <Typography
            sx={{
              width: '60px',
              alignSelf: 'center',
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.round(gameSettings.combatZoom * 100) })}
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '90%',
            mt: 0,
            opacity: 0.7,
          }}
        >
          {t(
            'Scale the combatants in battle. Lower values shrink them so more of the battlefield fits on screen, higher values enlarge them.',
          )}
        </Typography>
        <Typography
          id="vfxScaleTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('VFX Scale')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Slider
            aria-labelledby="vfxScaleTitle"
            color="secondary"
            min={0}
            max={200}
            step={5}
            value={Math.round(gameSettings.vfxScale * 100)}
            onChange={(_e, val) => {
              gameSettings.setVfxScale((Array.isArray(val) ? val[0] : val) / 100);
              playSfx('Select');
            }}
            sx={{ flexGrow: 1, maxWidth: '300px', mr: 1 }}
          />
          <Typography
            sx={{
              width: '60px',
              alignSelf: 'center',
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.round(gameSettings.vfxScale * 100) })}
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '90%',
            mt: 0,
            opacity: 0.7,
          }}
        >
          {t(
            'Scale combat VFX elements like storm aspects, puppets, and fungal visuals. Set to 0 to hide them entirely.',
          )}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="hideCombatAvatarsTitle"
            color="secondary"
            checked={gameSettings.hideCombatAvatars}
            onChange={(e) => {
              gameSettings.setHideCombatAvatars(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="hideCombatAvatarsTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Hide Combat Characters')}
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '90%',
            mt: 0,
            opacity: 0.7,
          }}
        >
          {t('Hide party-member, companion and guardian sprites to reduce lag.')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="fastRewardAnimationsTitle"
            color="secondary"
            checked={gameSettings.fastRewardAnimations}
            onChange={(e) => {
              gameSettings.setFastRewardAnimations(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="fastRewardAnimationsTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Fast Reward Animations')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="showCraftingRawNumbersTitle"
            color="secondary"
            checked={gameSettings.showCraftingRawNumbers}
            onChange={(e) => {
              gameSettings.setShowCraftingRawNumbers(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="showCraftingRawNumbersTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Show Crafting Raw Numbers')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="useScientificNotationTitle"
            color="secondary"
            checked={gameSettings.useScientificNotation}
            onChange={(e) => {
              gameSettings.setUseScientificNotation(e.target.checked);
              playSfx('Select');
            }}
          />
          <Box
            sx={{
              alignSelf: 'center',
            }}
          >
            <Typography id="useScientificNotationTitle">
              {t('Use Scientific Notation for Large Numbers')}
            </Typography>
            <Typography
              sx={{
                fontSize: '85%',
                opacity: 0.7,
              }}
            >
              {t('Display values at or above one thousand as e.g. 1.23e6 instead of 1.23M.')}
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="hideEmptySlotWarningsTitle"
            color="secondary"
            checked={gameSettings.hideEmptySlotWarnings}
            onChange={(e) => {
              gameSettings.setHideEmptySlotWarnings(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="hideEmptySlotWarningsTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Hide Empty Slot Warnings')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="rightClickTravelEnabledTitle"
            color="secondary"
            checked={gameSettings.rightClickTravelEnabled}
            onChange={(e) => {
              gameSettings.setRightClickTravelEnabled(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="rightClickTravelEnabledTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Right click a location on the map to travel to it')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="hideBugReportButtonTitle"
            color="secondary"
            checked={gameSettings.hideBugReportButton}
            onChange={(e) => {
              gameSettings.setHideBugReportButton(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="hideBugReportButtonTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Hide the on-screen report bug button')}
          </Typography>
        </Box>
        <Typography
          id="sexualityTitle"
          sx={{
            fontSize: '100%',
            fontWeight: 400,
            mt: 2,
          }}
        >
          {t('Sexuality', undefined, 'sexuality')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="sexualityTitle"
            sx={{ width: '200px', mr: 1 }}
            dontSort
            currentValue={gameSettings.sexuality}
            onSelectionChanged={(value) => {
              gameSettings.setSexuality(value as Sexuality);
              playSfx('Select');
            }}
            values={{
              // The 'sexuality' context disambiguates these for translation: bare "Straight" was rendered
              // in its geometric sense ("straight line") in ten languages.
              bisexual: { name: t('Bisexual', undefined, 'sexuality') },
              straight: { name: t('Straight', undefined, 'sexuality') },
              gay: { name: t('Gay', undefined, 'sexuality') },
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="skipSeenDialogueTitle"
            color="secondary"
            checked={gameSettings.skipSeenDialogue}
            onChange={(e) => {
              gameSettings.setSkipSeenDialogue(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="skipSeenDialogueTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Skip Previously Read Dialogue')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            ml: 4,
          }}
        >
          <GameButton onClick={() => setShowClearDialogueConfirmation(true)}>
            {t('Clear Read Dialogue History')}
          </GameButton>
        </Box>
        {showClearDialogueConfirmation && (
          <GameDialog
            id="clear-read-dialogue-confirmation"
            showBackdrop
            onClose={() => setShowClearDialogueConfirmation(false)}
            width="sm"
            height="30vh"
            title={t('Clear Read Dialogue History')}
          >
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 2,
                p: 2,
              }}
            >
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '120%',
                }}
              >
                {t('This will clear the read dialogue history across all saves. Are you sure?')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                <GameButton onClick={() => setShowClearDialogueConfirmation(false)}>
                  {t('Cancel')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    clearSeenDialogue();
                    setShowClearDialogueConfirmation(false);
                    playSfx('Confirm');
                  }}
                >
                  {t('Clear History')}
                </GameButton>
              </Box>
            </Box>
          </GameDialog>
        )}
        {gameSettings.skipSeenDialogue && (
          <>
            <Typography
              id="skipDialogueModeTitle"
              sx={{
                fontSize: '100%',
                fontWeight: 400,
                mt: 2,
                ml: 4,
              }}
            >
              {t('Skip Mode')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                ml: 4,
              }}
            >
              <SelectField
                aria-labelledby="skipDialogueModeTitle"
                sx={{ width: '200px', mr: 1 }}
                dontSort
                currentValue={gameSettings.skipDialogueMode}
                onSelectionChanged={(value) => {
                  gameSettings.setSkipDialogueMode(value as 'flash' | 'silent');
                  playSfx('Select');
                }}
                values={{
                  flash: { name: t('Flash (show briefly)') },
                  silent: { name: t('Silent (skip instantly)') },
                }}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                mt: 2,
                ml: 4,
              }}
            >
              <Checkbox
                aria-labelledby="skipAllDialogueTitle"
                color="secondary"
                checked={gameSettings.skipAllDialogue}
                onChange={(e) => {
                  gameSettings.setSkipAllDialogue(e.target.checked);
                  playSfx('Select');
                }}
              />
              <Typography
                id="skipAllDialogueTitle"
                sx={{
                  alignSelf: 'center',
                }}
              >
                {t('Also Skip Unread Dialogue')}
              </Typography>
            </Box>
          </>
        )}
        <Box
          sx={{
            display: 'flex',
            mt: 2,
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography id="eventHistoryLimitTitle">{t('Event History Limit')}</Typography>
          <NumericField
            aria-labelledby="eventHistoryLimitTitle"
            currentValue={String(gameSettings.eventHistoryLimit)}
            onNumericChange={(val) => {
              const parsed = parseInt(val, 10);
              if (!isNaN(parsed) && parsed >= 0 && parsed <= 1000) {
                gameSettings.setEventHistoryLimit(parsed);
                playSfx('Select');
              }
            }}
            numericType="integer"
            sx={{ width: '100px' }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography id="tooltipLockTimeTitle">
            {t('Tooltip Lock Time (ms, 0 to disable)')}
          </Typography>
          <NumericField
            aria-labelledby="tooltipLockTimeTitle"
            currentValue={String(gameSettings.tooltipLockTimeMs)}
            onNumericChange={(val) => {
              const parsed = parseInt(val, 10);
              if (!isNaN(parsed) && parsed >= 0) {
                gameSettings.setTooltipLockTimeMs(parsed);
                playSfx('Select');
              }
            }}
            numericType="integer"
            sx={{ width: '100px' }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography id="confirmUnlockDelayMsTitle">
            {t('Mastery Confirm Delay (ms, 0 to disable)')}
          </Typography>
          <NumericField
            aria-labelledby="confirmUnlockDelayMsTitle"
            currentValue={String(gameSettings.confirmUnlockDelayMs)}
            onNumericChange={(val) => {
              const parsed = parseInt(val, 10);
              if (!isNaN(parsed) && parsed >= 0) {
                gameSettings.setConfirmUnlockDelayMs(parsed);
                playSfx('Select');
              }
            }}
            numericType="integer"
            sx={{ width: '100px' }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="analyticsConsentTitle"
            color="secondary"
            checked={analyticsContext.analyticsConsent}
            onChange={(e) => {
              analyticsContext.setAnalyticsConsent(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="analyticsConsentTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Send anonymised usage statistics')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="legacyPlayerImagesTitle"
            color="secondary"
            checked={gameSettings.appendLegacyPlayerImages}
            onChange={(e) => {
              gameSettings.setAppendLegacyPlayerImages(e.target.checked);
              playSfx('Select');
            }}
          />
          <Box
            sx={{
              alignSelf: 'center',
            }}
          >
            <Typography id="legacyPlayerImagesTitle">{t('Enable Legacy Player Images')}</Typography>
            <Typography
              sx={{
                fontSize: '85%',
                opacity: 0.7,
              }}
            >
              {t('Enable selecting the legacy player images during a new game.')}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  };

  const createGraphicsTab = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          flexBasis: 0,
          px: 3,
          overflowY: 'auto',
        }}
      >
        <Typography
          id="vfxQualityTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Vfx Quality')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="vfxQualityTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={vfxContext.quality}
            onSelectionChanged={(v) => vfxContext.setQuality(v as VfxQuality)}
            values={{
              off: { name: t('Off') },
              low: { name: t('Low') },
              medium: { name: t('Medium') },
              high: { name: t('High') },
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="useCustomCursorTitle"
            color="secondary"
            checked={useCustomCursor}
            onChange={(e) => {
              setUseCustomCursor(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="useCustomCursorTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Use Custom Cursor')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="accessibilityModeTitle"
            color="secondary"
            checked={vfxContext.accessibilityMode}
            onChange={(e) => {
              vfxContext.setAccessibilityMode(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="accessibilityModeTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Screen Reader Mode')}
          </Typography>
        </Box>
        <Typography
          id="fontSizeTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Font Size')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="fontSizeTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={'' + themeContext.fontSize}
            onSelectionChanged={(e) => themeContext.setFontSize(parseInt(e))}
            values={{
              10: { name: t('10') },
              11: { name: t('11') },
              12: { name: t('12') },
              13: { name: t('13') },
              14: { name: t('14') },
              15: { name: t('15 (Default)') },
              18: { name: t('18') },
              20: { name: t('20') },
              22: { name: t('22') },
              24: { name: t('24') },
              26: { name: t('26') },
              28: { name: t('28') },
              30: { name: t('30') },
              32: { name: t('32') },
            }}
          />
          <Typography>
            {t('Warning: Changing font size may cause visual errors in certain areas of the game.')}
          </Typography>
        </Box>
        <Typography
          id="locationBuildingIconScaleTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Location Building Icon Size')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Slider
            aria-labelledby="locationBuildingIconScaleTitle"
            color="secondary"
            min={50}
            max={200}
            step={5}
            value={Math.round((gameSettings.locationBuildingIconScale ?? 1.3) * 100)}
            onChange={(_e, val) => {
              gameSettings.setLocationBuildingIconScale?.(
                (Array.isArray(val) ? val[0] : val) / 100,
              );
              playSfx('Select');
            }}
            sx={{ flexGrow: 1, maxWidth: '300px', mr: 1 }}
          />
          <Typography
            sx={{
              width: '60px',
              alignSelf: 'center',
              fontWeight: 600,
            }}
          >
            {t('{value}%', {
              value: Math.round((gameSettings.locationBuildingIconScale ?? 1.3) * 100),
            })}
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: '90%',
            mt: 0,
            opacity: 0.7,
          }}
        >
          {t('Adjust the size of building icons on location screens.')}
        </Typography>
        <Typography
          id="textSpeedTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Text Speed')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="textSpeedTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={'' + themeContext.textSpeed}
            onSelectionChanged={(e) => themeContext.setTextSpeed(e as TextSpeed)}
            values={Object.fromEntries(
              textSpeeds.map((e) => [e, { name: t(textSpeedToName[e], {}, 'textSpeed') }]),
            )}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="fullscreenTitle"
            color="secondary"
            checked={isFullscreen}
            onChange={(e) => {
              setIsFullscreen(e.target.checked);
              window.app?.setFullscreen(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="fullscreenTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Fullscreen')}
          </Typography>
        </Box>
        <Typography
          id="resolutionTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Resolution')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <SelectField
            aria-labelledby="resolutionTitle"
            sx={{ width: '300px', mr: 1 }}
            dontSort
            currentValue={resolution}
            onSelectionChanged={(value) => {
              setResolution(value);
              if (value !== 'custom') {
                window.app?.setResolution(value);
              }
              playSfx('Select');
            }}
            values={{
              '1600x900': { name: t('1600 × 900 (16:9)') },
              '1600x1200': { name: t('1600 × 1200 (4:3)') },
              '1680x1050': { name: t('1680 × 1050 (16:10)') },
              '1920x1080': { name: t('1920 × 1080 (16:9)') },
              '1920x1200': { name: t('1920 × 1200 (16:10)') },
              '2560x1080': { name: t('2560 × 1080 (21:9)') },
              '2560x1440': { name: t('2560 × 1440 (16:9)') },
              '2560x1600': { name: t('2560 × 1600 (16:10)') },
              '3440x1440': { name: t('3440 × 1440 (21:9)') },
              '3840x2160': { name: t('3840 × 2160 (4K)') },
              custom: { name: t('Custom...') },
            }}
          />
        </Box>
        {resolution === 'custom' && (
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              mt: 1,
            }}
          >
            <NumericField
              label={t('Width')}
              currentValue={customWidth}
              onNumericChange={(val) => {
                setCustomWidth(val);
                window.app?.setResolution(`${val}x${customHeight}`);
              }}
              numericType="integer"
              sx={{ width: '130px' }}
            />
            <NumericField
              label={t('Height')}
              currentValue={customHeight}
              onNumericChange={(val) => {
                setCustomHeight(val);
                window.app?.setResolution(`${customWidth}x${val}`);
              }}
              numericType="integer"
              sx={{ width: '130px' }}
            />
          </Box>
        )}
        {(!themeContext.darkMode || isDebug || isDebugOverride) && (
          <Box
            sx={{
              display: 'flex',
              mt: 2,
            }}
          >
            <Checkbox
              aria-labelledby="darkModeTitle"
              color="secondary"
              checked={themeContext.darkMode}
              onChange={(e) => {
                themeContext.setDarkMode(e.target.checked);
                playSfx('Select');
              }}
            />
            <Typography
              id="darkModeTitle"
              sx={{
                alignSelf: 'center',
              }}
            >
              {t('Dark Mode', {}, 'setting')}
            </Typography>
          </Box>
        )}
      </Box>
    );
  };

  const createAudioTab = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          flexBasis: 0,
          px: 3,
          overflowY: 'auto',
        }}
      >
        <Typography
          id="masterVolumeTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {t('Master Volume')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Slider
            aria-labelledby="masterVolumeTitle"
            color="secondary"
            value={audioContext.masterVolume * 100}
            onChange={(_e, val) =>
              audioContext.setMasterVolume((Array.isArray(val) ? val[0] : val) / 100)
            }
          />
          <Typography
            sx={{
              width: '50px',
              alignSelf: 'center',
              ml: 2,
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.floor(audioContext.masterVolume * 100) })}
          </Typography>
        </Box>

        <Typography
          id="bgmVolumeTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 1,
          }}
        >
          {t('Bgm Volume')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Slider
            aria-labelledby="bgmVolumeTitle"
            color="secondary"
            value={audioContext.bgmVolume * 100}
            onChange={(_e, val) =>
              audioContext.setBgmVolume((Array.isArray(val) ? val[0] : val) / 100)
            }
          />
          <Typography
            sx={{
              width: '50px',
              alignSelf: 'center',
              ml: 2,
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.floor(audioContext.bgmVolume * 100) })}
          </Typography>
        </Box>

        <Typography
          id="ambienceVolumeTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 1,
          }}
        >
          {t('Ambience Volume')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Slider
            aria-labelledby="ambienceVolumeTitle"
            color="secondary"
            value={audioContext.ambienceVolume * 100}
            onChange={(_e, val) =>
              audioContext.setAmbienceVolume((Array.isArray(val) ? val[0] : val) / 100)
            }
          />
          <Typography
            sx={{
              width: '50px',
              alignSelf: 'center',
              ml: 2,
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.floor(audioContext.ambienceVolume * 100) })}
          </Typography>
        </Box>

        <Typography
          id="effectsVolumeTitle"
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 1,
          }}
        >
          {t('Effects Volume')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Slider
            aria-labelledby="effectsVolumeTitle"
            color="secondary"
            value={audioContext.fxVolume * 100}
            onChange={(_e, val) =>
              audioContext.setFxVolume((Array.isArray(val) ? val[0] : val) / 100)
            }
          />
          <Typography
            sx={{
              width: '50px',
              alignSelf: 'center',
              ml: 2,
              fontWeight: 600,
            }}
          >
            {t('{value}%', { value: Math.floor(audioContext.fxVolume * 100) })}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
          }}
        >
          <Checkbox
            aria-labelledby="muteUnfocusedTitle"
            color="secondary"
            checked={audioContext.muteWhenUnfocused}
            onChange={(e) => {
              audioContext.setMuteWhenUnfocused(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="muteUnfocusedTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Mute when screen is unfocused')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 1,
          }}
        >
          <Checkbox
            aria-labelledby="muteItemSoundsTitle"
            color="secondary"
            checked={audioContext.muteItemSounds}
            onChange={(e) => {
              audioContext.setMuteItemSounds(e.target.checked);
              playSfx('Select');
            }}
          />
          <Typography
            id="muteItemSoundsTitle"
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Mute item usage sounds')}
          </Typography>
        </Box>
      </Box>
    );
  };

  const createTab = () => {
    switch (tab) {
      case 'game':
        return createGameTab();
      case 'graphics':
        return createGraphicsTab();
      case 'audio':
        return createAudioTab();
      case 'controls':
        return <ControlsComponent />;
      case 'mcp':
        return (
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <GameMcpSettings />
          </Box>
        );
      case 'mods':
        return (
          <Box
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              overflowY: 'auto',
            }}
          >
            {hasRedux ? (
              <LoadedModsComponentWithCleanse playerComponent={playerComponent} />
            ) : (
              <LoadedModsComponent playerComponent={playerComponent} />
            )}
          </Box>
        );
      default: {
        const modTab = modTabs.find((entry) => entry.id === tab);
        if (modTab) {
          return <ModTabContent key={modTab.key} tab={modTab} />;
        }
        return null;
      }
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        overflow: 'hidden',
      }}
    >
      <ScrollableTabs
        value={tab}
        onChange={(e, val) => {
          setTab(val);
          playSfx('ChangeTab');
        }}
        textColor="secondary"
        indicatorColor="secondary"
        centered
      >
        <Tab
          value="game"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Game')}
            </Typography>
          }
        />
        <Tab
          value="graphics"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Graphics')}
            </Typography>
          }
        />
        <Tab
          value="audio"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Audio')}
            </Typography>
          }
        />
        <Tab
          value="controls"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Controls')}
            </Typography>
          }
        />
        {window.gameMcp && (
          <Tab
            value="mcp"
            data-mcp-exclude
            label={
              <Typography onMouseEnter={() => playSfx('Hover')} sx={{ fontWeight: 600 }}>
                {t('MCP')}
              </Typography>
            }
          />
        )}
        {(loadedMods.length > 0 || activeMods.length > 0) && (
          <Tab
            value="mods"
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Mods')}
              </Typography>
            }
          />
        )}
        {modTabs.map((modTab) => (
          <Tab
            key={modTab.key}
            value={modTab.id}
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t(modTab.title)}
              </Typography>
            }
          />
        ))}
      </ScrollableTabs>
      <Box
        key={tab}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 5,
          overflow: 'hidden',
        }}
      >
        {createTab()}
      </Box>
    </Box>
  );
};

const OptionsComponentWithRedux: React.FC<OptionsComponentProps> = (props) => {
  const activeMods = useSelector((state: RootState) => state.mod.activeMods);
  return <OptionsComponentInner {...props} activeMods={activeMods} hasRedux={true} />;
};

export const OptionsComponent: React.FC<OptionsComponentProps> = (props) => {
  const reduxContext = useContext(ReactReduxContext);
  if (reduxContext) {
    return <OptionsComponentWithRedux {...props} />;
  }
  return <OptionsComponentInner {...props} activeMods={[]} hasRedux={false} />;
};
