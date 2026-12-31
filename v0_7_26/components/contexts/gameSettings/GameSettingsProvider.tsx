import { PropsWithChildren, useEffect, useMemo } from 'react';
import { useStickyState } from '../../hooks/useStickyState';
import type { GameSettingsProps, Sexuality, SkipDialogueMode } from '../../../types/mod';
import { GameSettings } from './gameSettingsContext';
import { setUseScientificNotation } from '../../../util/formatNumber';

export const GameSettingsProvider: React.FC<PropsWithChildren> = (props) => {
  const [appendLegacyPlayerImages, setAppendLegacyPlayerImages] = useStickyState<boolean>(
    false,
    'AppendLegacyPlayerImages',
  );
  const [enableStancePreview, setEnableStancePreview] = useStickyState<boolean>(
    false,
    'StancePreview',
  );
  const [disableIsometricCombat, setDisableIsometricCombat] = useStickyState<boolean>(
    false,
    'DisableIsometricCombat',
  );
  const [disableCombatRecording, setDisableCombatRecording] = useStickyState<boolean>(
    false,
    'DisableCombatRecording',
  );
  const [removeCombatNumbers, setRemoveCombatNumbers] = useStickyState<boolean>(
    false,
    'RemoveCombatNumbers',
  );
  const [fastRewardAnimations, setFastRewardAnimations] = useStickyState<boolean>(
    false,
    'FastRewardAnimations',
  );
  const [showCraftingRawNumbers, setShowCraftingRawNumbers] = useStickyState<boolean>(
    false,
    'ShowCraftingRawNumbers',
  );
  const [skipSeenDialogue, setSkipSeenDialogue] = useStickyState<boolean>(
    false,
    'SkipSeenDialogue',
  );
  const [skipDialogueMode, setSkipDialogueMode] = useStickyState<SkipDialogueMode>(
    'flash',
    'SkipDialogueMode',
  );
  const [skipAllDialogue, setSkipAllDialogue] = useStickyState<boolean>(false, 'SkipAllDialogue');
  const [hideEmptySlotWarnings, setHideEmptySlotWarnings] = useStickyState<boolean>(
    false,
    'HideEmptySlotWarnings',
  );
  const [pauseAutoBattleOnLowHealth, setPauseAutoBattleOnLowHealth] = useStickyState<boolean>(
    false,
    'PauseAutoBattleOnLowHealth',
  );
  const [sexuality, setSexuality] = useStickyState<Sexuality>('bisexual', 'Sexuality');
  const [eventHistoryLimit, setEventHistoryLimit] = useStickyState<number>(20, 'EventHistoryLimit');
  const [tooltipLockTimeMs, setTooltipLockTimeMs] = useStickyState<number>(
    1500,
    'TooltipLockTimeMs',
  );
  const [combatZoom, setCombatZoom] = useStickyState<number>(1, 'CombatZoom');
  const [locationBuildingIconScale, setLocationBuildingIconScale] = useStickyState<number>(
    1.3,
    'LocationBuildingIconScale',
  );
  const [vfxScale, setVfxScale] = useStickyState<number>(1, 'VfxScale');
  const [rightClickTravelEnabled, setRightClickTravelEnabled] = useStickyState<boolean>(
    false,
    'RightClickTravelEnabled',
  );
  const [hideBugReportButton, setHideBugReportButton] = useStickyState<boolean>(
    false,
    'HideBugReportButton',
  );
  const [hideCombatAvatars, setHideCombatAvatars] = useStickyState<boolean>(
    false,
    'HideCombatAvatars',
  );
  const [confirmUnlockDelayMs, setConfirmUnlockDelayMs] = useStickyState<number>(
    500,
    'ConfirmUnlockDelayMs',
  );
  const [useScientificNotation, setUseScientificNotationSetting] = useStickyState<boolean>(
    false,
    'UseScientificNotation',
  );

  useEffect(() => {
    setUseScientificNotation(useScientificNotation);
  }, [useScientificNotation]);

  const contextValue: GameSettingsProps = useMemo(
    () => ({
      appendLegacyPlayerImages,
      setAppendLegacyPlayerImages,
      enableStancePreview,
      setEnableStancePreview,
      disableIsometricCombat,
      disableCombatRecording,
      setDisableIsometricCombat,
      setDisableCombatRecording,
      removeCombatNumbers,
      setRemoveCombatNumbers,
      fastRewardAnimations,
      setFastRewardAnimations,
      showCraftingRawNumbers,
      setShowCraftingRawNumbers,
      skipSeenDialogue,
      setSkipSeenDialogue,
      skipDialogueMode,
      setSkipDialogueMode,
      skipAllDialogue,
      setSkipAllDialogue,
      hideEmptySlotWarnings,
      setHideEmptySlotWarnings,
      pauseAutoBattleOnLowHealth,
      setPauseAutoBattleOnLowHealth,
      sexuality,
      setSexuality,
      eventHistoryLimit,
      setEventHistoryLimit,
      tooltipLockTimeMs,
      setTooltipLockTimeMs,
      combatZoom,
      setCombatZoom,
      locationBuildingIconScale,
      setLocationBuildingIconScale,
      vfxScale,
      setVfxScale,
      rightClickTravelEnabled,
      setRightClickTravelEnabled,
      hideBugReportButton,
      setHideBugReportButton,
      hideCombatAvatars,
      setHideCombatAvatars,
      confirmUnlockDelayMs,
      setConfirmUnlockDelayMs,
      useScientificNotation,
      setUseScientificNotation: setUseScientificNotationSetting,
    }),
    [
      appendLegacyPlayerImages,
      enableStancePreview,
      disableIsometricCombat,
      disableCombatRecording,
      removeCombatNumbers,
      fastRewardAnimations,
      showCraftingRawNumbers,
      skipSeenDialogue,
      skipDialogueMode,
      skipAllDialogue,
      hideEmptySlotWarnings,
      pauseAutoBattleOnLowHealth,
      sexuality,
      eventHistoryLimit,
      tooltipLockTimeMs,
      combatZoom,
      locationBuildingIconScale,
      vfxScale,
      rightClickTravelEnabled,
      hideBugReportButton,
      hideCombatAvatars,
      confirmUnlockDelayMs,
      useScientificNotation,
    ],
  );

  return <GameSettings.Provider value={contextValue}>{props.children}</GameSettings.Provider>;
};
