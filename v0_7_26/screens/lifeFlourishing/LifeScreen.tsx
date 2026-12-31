import React, { useState, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { navigate, navigateKeepReturn, returnToPrevious } from '../../store/slices/screenSlice';
import { GameButton } from '../../components/mui/GameButton';
import { canOpenWorldShaping } from '../../util/soulWorldScreen';
import {
  startLifeformCombat,
  startLifeformIncursionGroupCombat,
  triggerManualIncursion,
  markSoulWorldEntered,
} from '../../store/slices/breakthroughSlice';
import type { IncursionKind } from '../../types/breakthrough';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { Close } from '@mui/icons-material';
import starsImg from '../../assets/ui/stars.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import TwinkleStars from '../../components/effects/TwinkleStars';
import { LifeScreenTabs, LifeScreenTabKey } from './LifeScreenTabs';
import { WorldTab } from './WorldTab';
import { EvolutionTab } from './EvolutionTab';
import { LifeTab } from './LifeTab';
import { ManifestationTab } from './ManifestationTab';
import { AspectPickerOverlay } from './AspectPickerOverlay';
import { FigmentUpgradePickerOverlay } from './FigmentUpgradePickerOverlay';
import { FirmamentProgressBar } from './FirmamentProgressBar';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';

export const LifeScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const previousScreen = useSelector((state: RootState) => state.screen.previousScreen);
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);

  const realm = useSelector((state: RootState) => state.player.player.realm);
  const canShape = canOpenWorldShaping(realm, lifeFlourishing);
  const worldAspectId = lifeFlourishing?.worldAspectId;
  const unlockedSpeciesCount = lifeFlourishing?.unlockedSpecies?.length ?? 0;
  const manifestationVisible = !!lifeFlourishing?.manifestation;
  const pendingFigmentUpgrade = lifeFlourishing?.pendingFigmentUpgrade != null;

  const evolutionLocked = !worldAspectId;
  const lifeLocked = unlockedSpeciesCount === 0;

  // The first reality pick is mandatory: everything else in the soul world
  // hangs off it, and the essence tutorialisation only runs once one is chosen.
  // While the picker is up the screen offers no way out.
  const mustPickAspect = !worldAspectId;

  const [currentTab, setCurrentTab] = useState<LifeScreenTabKey>('world');
  const [aspectPickerMode, setAspectPickerMode] = useState<'change' | null>(null);

  // Guard against rapid double-press of Escape causing race condition
  const closingInProgress = useRef(false);

  useDiscordPresence(t('Evolving life'));

  // Mark the soul world as entered the first time the player opens this screen.
  // This starts the slow pre-manifestation incursion pressure building.
  const hasEnteredSoulWorld = lifeFlourishing?.hasEnteredSoulWorld;
  useEffect(() => {
    if (!hasEnteredSoulWorld) {
      dispatch(markSoulWorldEntered());
    }
  }, [hasEnteredSoulWorld, dispatch]);

  // Post-incursion reward pick is a forced modal like mustPickAspect
  // (issue #10583): Escape cannot skip the reward.
  const handleClose = () => {
    if (mustPickAspect || pendingFigmentUpgrade) {
      playSfx('Cancel');
      return;
    }

    if (closingInProgress.current) {
      return;
    }
    closingInProgress.current = true;

    playSfx('Cancel');
    if (previousScreen) {
      dispatch(returnToPrevious());
    } else if (inHouse) {
      dispatch(navigate('location'));
    } else {
      dispatch(navigate('cultivation'));
    }
  };

  const handleEscape = () => {
    if (aspectPickerMode === 'change') {
      playSfx('Cancel');
      setAspectPickerMode(null);
      return;
    }

    handleClose();
  };

  useKeybinding(0, {
    Escape: handleEscape,
  });

  // Force the World tab whenever the aspect isn't chosen, or the chosen tab is unavailable
  const effectiveTab: LifeScreenTabKey = !worldAspectId
    ? 'world'
    : currentTab === 'evolution' && evolutionLocked
      ? 'world'
      : currentTab === 'life' && lifeLocked
        ? 'world'
        : currentTab === 'manifestation' && !manifestationVisible
          ? 'world'
          : currentTab;

  const handleExpand = () => {
    dispatch(triggerManualIncursion());
  };

  const handleFightIncursion = (incursionId: string) => {
    dispatch(startLifeformCombat({ kind: 'incursion', incursionIds: [incursionId] }));
  };

  const handleFightIncursionGroup = (kind: IncursionKind) => {
    dispatch(startLifeformIncursionGroupCombat(kind));
  };

  const renderTab = () => {
    switch (effectiveTab) {
      case 'world':
        return (
          <WorldTab
            onChangeAspectRequested={() => setAspectPickerMode('change')}
            onExpandRequested={handleExpand}
            onFightIncursion={handleFightIncursion}
            onFightIncursionGroup={handleFightIncursionGroup}
          />
        );
      case 'evolution':
        return <EvolutionTab />;
      case 'life':
        return <LifeTab />;
      case 'manifestation':
        return <ManifestationTab />;
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'linear-gradient(to bottom, black 0%, #070016 100%)',
        zIndex: 1000,
        animation: 'lsFadeIn 0.25s forwards',

        '@keyframes lsFadeIn': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      }}
    >
      {/* Rotating star background */}
      <GameFlowBinding flow={() => mustPickAspect || pendingFigmentUpgrade ? undefined : choiceFlow('soul_world_section', effectiveTab, [
        { id: 'world', label: 'World', select: () => setCurrentTab('world') },
        ...(!evolutionLocked ? [{ id: 'evolution', label: 'Evolution', select: () => setCurrentTab('evolution') }] : []),
        ...(!lifeLocked ? [{ id: 'life', label: 'Figments', select: () => setCurrentTab('life') }] : []),
        ...(manifestationVisible ? [{ id: 'manifestation', label: 'Manifestation', select: () => setCurrentTab('manifestation') }] : []),
      ])} />
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(starsImg)})`,
        }}
        sx={{
          position: 'absolute',
          width: '150%',
          height: '150%',
          top: '-25%',
          left: '-25%',
          opacity: 0.06,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',

          '@keyframes lsStarSpin': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(360deg)' },
          },

          animation: 'lsStarSpin 620s linear infinite',
          transformOrigin: '50% 50%',
        }}
      />
      <TwinkleStars />

      {/* Tab content */}
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        {renderTab()}
      </Box>

      {/* Top tabs */}
      <LifeScreenTabs
        current={effectiveTab}
        onChange={setCurrentTab}
        evolutionLocked={evolutionLocked}
        lifeLocked={lifeLocked}
        manifestationVisible={manifestationVisible}
      />

      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '150px',
          background: 'linear-gradient(to bottom, rgba(0, 0, 0, 1) 20%, rgba(0, 0, 0, 0) 100%)',
          zIndex: 2,
        }}
      />

      {/* Bottom progress bar, always shown */}
      <FirmamentProgressBar />

      {canShape && !mustPickAspect && !pendingFigmentUpgrade && !aspectPickerMode && (
        <GameButton
          sx={{ position: 'absolute', top: 32, left: 30, zIndex: 100 }}
          onClick={() => dispatch(navigateKeepReturn('worldShaping'))}
        >
          {t('World Shaping', undefined, 'screenLabel')}
        </GameButton>
      )}

      {/* Aspect picker: forced when no aspect chosen, or user-requested change */}
      {(!worldAspectId || aspectPickerMode === 'change') && (
        <AspectPickerOverlay
          mode={!worldAspectId ? 'initial' : 'change'}
          onClose={() => setAspectPickerMode(null)}
        />
      )}

      {/* Forced figment-upgrade pick after an incursion victory */}
      {pendingFigmentUpgrade && <FigmentUpgradePickerOverlay />}

      {/* Close Button. Hidden while the first reality is still unpicked, so the
          player is not left clicking a button dimmed behind the picker. */}
      {!mustPickAspect && (
        <GameIconButton
          onMouseEnter={() => playSfx('Hover')}
          onClick={handleClose}
          sx={{
            position: 'absolute',
            top: 20,
            right: 30,
            width: '75px',
            height: '75px',
            zIndex: 100,
          }}
          aria-label="Close Life Screen"
        >
          <Close fontSize="large" />
        </GameIconButton>
      )}
    </Box>
  );
};
