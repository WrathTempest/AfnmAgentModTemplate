import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import { Box, CircularProgress, Typography } from '@mui/material';
import { RestorePage } from '@mui/icons-material';
import React, { useContext, useEffect, useRef, useState } from 'react';
import uuid from 'v4-uuid';
import { MusicManagerContext } from '../../components/audio/AudioManagerContext';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { ambienceMap } from '../../data/audio/ambience';
import { musicMap } from '../../data/audio/music';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { IsDebugContext } from '../../components/contexts/isDebug/IsDebugContext';
import { GameDialog } from '../../components/game/GameDialog';
import { OptionsComponent } from '../../components/game/OptionsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { BackgroundContext } from '../../components/mui/BackgroundContextProps';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { GameButton } from '../../components/mui/GameButton';
import { ShoppingCart } from '@mui/icons-material';
import { useT } from '../../components/contexts/translation/useTranslation';
import { isDemoMode } from '../../util/demoMode';
import { isPatreonBuild } from '../../util/patreonMode';
import type { Save } from '../../types/mod';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { CharacterPreview } from './CharacterPreview';
import { CinematicIntroVideo, type CinematicIntroVideoHandle } from './CinematicIntroVideo';
import { ContinueScreen } from './ContinueScreen';
import { PlayStatisticsDialog } from '../../components/game/PlayStatisticsButton';
import { CreditsDialog } from './CreditsDialog';
import { DeleteSaveDialog } from './DeleteSaveDialog';
import { MainMenuTitle } from './MainMenuTitle';
import {
  cacheMostRecentSaveRealm,
  MainMenuBackgroundEntry,
  pickMainMenuBackground,
  readCachedMostRecentSaveRealm,
} from './mainMenuBackgrounds';
import { PatreonLoginDialogs } from './PatreonLoginDialogs';
import { RestoreBackupDialog } from './RestoreBackupDialog';
import { RoadmapDialog } from './RoadmapDialog';
import { SupportLinks } from './SupportLinks';
import { MainMenuScreenProps } from './saveUtils';
import { useMainMenuSaves } from './useMainMenuSaves';
import { usePatreonAuth } from './usePatreonAuth';
import continuePlaque from '../../assets/ui/mainMenu/continuePlaque.webp';
import buttonFrame from '../../assets/ui/buttonFrame.svg';
import { buttonCornerBackground } from '../../components/mui/buttonCornerBackground';
import creationMaterial from '../newGame/creationMaterial.svg';
import { StyleBuilderDialog } from '../styleBuilder/StyleBuilderDialog';

export const MainMenuScreen: React.FC<MainMenuScreenProps> = (props) => {
  const t = useT();
  const playSfx = usePlaySfx();
  const isDebug = useContext(IsDebugContext);
  const appVersionContext = useContext(AppVersionContext);
  const audioContext = useContext(MusicManagerContext);

  const {
    saves,
    savesLoaded,
    menuReady,
    backups,
    previewPlayerData,
    setPreviewPlayerData,
    deleted,
    markDeleted,
    loadSaves,
  } = useMainMenuSaves();
  const auth = usePatreonAuth();

  const [continueScreen, setContinueScreen] = useState<boolean>(false);
  const [deleteSave, setDeleteSave] = useState<Save | undefined>(undefined);
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [showPlayStatistics, setShowPlayStatistics] = useState(false);
  const [showCredits, setShowCredits] = useState<boolean>(false);
  const [showRoadmap, setShowRoadmap] = useState<boolean>(false);
  const [showStyleBuilder, setShowStyleBuilder] = useState(false);
  const [restoreBackup, setRestoreBackup] = useState<boolean>(false);
  const [showLocation, setShowLocation] = useState<boolean>(false);
  const [showIntroVideo, setShowIntroVideo] = useState<boolean>(false);
  const introVideoRef = useRef<CinematicIntroVideoHandle | null>(null);
  const [backgroundRealm, setBackgroundRealm] = useState(readCachedMostRecentSaveRealm);
  const [backgroundEntry, setBackgroundEntry] = useState<MainMenuBackgroundEntry>(() =>
    pickMainMenuBackground(backgroundRealm),
  );

  const visibleSaves = saves.filter((e) => !deleted.has(e.dbName));
  const mostRecentSave = visibleSaves[0];

  useKeybinding(0, continueScreen ? { Escape: () => setContinueScreen(false) } : undefined);
  useDiscordPresence(t('Main Menu'));

  // The background is picked synchronously on mount from the cached realm of
  // the most recently played save, so the first frame already shows a backdrop.
  // The picked entry also drives the menu's music and ambience.
  useEffect(() => {
    audioContext.setBgm(musicMap[backgroundEntry.location.music]);
    audioContext.setAmbience(ambienceMap[backgroundEntry.location.ambience]);
  }, [backgroundEntry, audioContext]);

  // Once the saves have loaded, refresh the cached realm of the most recent
  // visible save and reroll the backdrop if that realm changed.
  useEffect(() => {
    if (!savesLoaded) {
      return;
    }

    const recentRealm = realms.find((realm) => realm === mostRecentSave?.realm) ?? 'mundane';
    cacheMostRecentSaveRealm(recentRealm);
    if (recentRealm !== backgroundRealm) {
      setBackgroundRealm(recentRealm);
      setBackgroundEntry(pickMainMenuBackground(recentRealm));
    }
  }, [savesLoaded, mostRecentSave, backgroundRealm]);
  const canPlay = !isPatreonBuild || auth.patreonState === 'authorized';
  const startNewGame = () => {
    setShowIntroVideo(true);
    introVideoRef.current?.play();
    playSfx('Confirm');
  };

  if (!menuReady) return null;

  if (showLocation) {
    // Dead code path - location is unused/placeholder
    return (
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          background: 'black',
          zIndex: 10,
        }}
      >
        <BackgroundContext.Provider
          value={{
            currentBackground: {
              current: '',
            } as React.MutableRefObject<string>,
          }}
        >
          <MemoBackgroundImage image="" screenEffect="dust" />
        </BackgroundContext.Provider>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        color: '#f3e7cf',
        '& button:focus-visible, & a:focus-visible': {
          outline: '2px solid #f0d39b',
          outlineOffset: '4px',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& button': { transition: 'none' },
        },
      }}
    >
      {/* The full-screen intro replaces the animated background and avatar preview. */}
      {!showIntroVideo && (
        <BackgroundContext.Provider
          value={{
            currentBackground: { current: backgroundEntry.location.image },
          }}
        >
          <MemoBackgroundImage
            image={backgroundEntry.location.image}
            screenEffect={backgroundEntry.location.screenEffect}
          />
        </BackgroundContext.Provider>
      )}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(0deg, rgba(18, 13, 9, 0.9), transparent 24%), linear-gradient(90deg, rgba(18, 13, 9, 0.96), rgba(18, 13, 9, 0.8) 29%, rgba(18, 13, 9, 0.24) 58%, transparent 80%)',
        }}
      />
      {!showIntroVideo &&
        !continueScreen &&
        canPlay &&
        savesLoaded &&
        (!mostRecentSave || previewPlayerData) && (
          <CharacterPreview previewPlayerData={mostRecentSave ? previewPlayerData : null} />
        )}
      <Box
        sx={{
          position: 'absolute',
          zIndex: 3,
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'hidden',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          padding: '4vh 5vw 0',
        }}
        style={{
          overflowY: continueScreen ? 'hidden' : 'auto',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            paddingBottom: '30px',
            '@media (max-height: 850px)': {
              paddingBottom: '16px',
            },
          }}
          style={{
            width: continueScreen ? '100%' : 'min(35vw, 640px)',
            flex: continueScreen ? '1 1 0' : '1 0 auto',
            minHeight: inlineDimension(continueScreen ? 0 : undefined),
            justifyContent: continueScreen ? 'flex-start' : 'center',
          }}
        >
          {!continueScreen && <MainMenuTitle />}
          {isPatreonBuild && auth.patreonState === 'checking' ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '32px' }}>
              <CircularProgress sx={{ color: '#c9a84c' }} />
              <Typography>{t('Verifying Patreon access...')}</Typography>
            </Box>
          ) : !canPlay ? null : continueScreen ? (
            <>
              <ContinueScreen
                setSave={props.setSave}
                saves={visibleSaves}
                setPromptDelete={setDeleteSave}
              />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '18px',
                  padding: '24px 0',
                  flexShrink: 0,
                }}
              >
                <GameButton
                  onClick={() => {
                    setContinueScreen(false);
                    playSfx('Cancel');
                  }}
                >
                  {t('Back')}
                </GameButton>
                {backups.length > 0 && (
                  <GameButton
                    onClick={() => {
                      setRestoreBackup(true);
                      playSfx('Select');
                    }}
                    startIcon={<RestorePage />}
                  >
                    {t('Restore Backup')}
                  </GameButton>
                )}
              </Box>
            </>
          ) : (
            <Box
              component="nav"
              aria-label={t('Main Menu')}
              sx={{
                width: '92%',
                marginLeft: '3%',
              }}
            >
              <GameButton
                disabled={!savesLoaded}
                sx={{
                  fontSize: '260%',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0,
                  padding: 0,
                  overflow: 'visible',
                  border: 0,
                  borderRadius: '7px',
                  background: 'none',
                  boxShadow: 'none',
                  textTransform: 'none',
                  lineHeight: 1.15,
                  '&::before, &::after': { display: 'none' },
                  '&:hover, &:active': { background: 'none', boxShadow: 'none' },
                  '&:hover': {
                    '--continue-label-color': '#201208',
                    '--continue-label-filter': 'brightness(1.08)',
                  },
                }}
                onClick={() => {
                  if (mostRecentSave) {
                    props.setSave(mostRecentSave.dbName);
                    playSfx('Confirm');
                  } else {
                    startNewGame();
                  }
                }}
              >
                <Box
                  component="span"
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    display: 'grid',
                    placeItems: 'center',
                    width: 'calc(100% + 32px)',
                    minHeight: '112px',
                    padding: '28px 62px',
                    color: 'var(--continue-label-color, #30200c)',
                    filter: 'var(--continue-label-filter, none)',
                    fontFamily: 'normalFont, fancyFont, langGlyphs, sans-serif',
                    textShadow: '0 1px 1px #ffe5a455',
                    overflowWrap: 'anywhere',
                  }}
                  style={{
                    background: `url("${continuePlaque}") center / 100% 100% no-repeat`,
                  }}
                >
                  {mostRecentSave ? t('Continue') : t('New Game', undefined, 'screenLabel')}
                </Box>
                {mostRecentSave && (
                  <Box
                    component="span"
                    sx={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      width: '100%',
                      marginTop: '-22px',
                      padding: '22px 22px 18px',
                      border: '2px solid #d6ad50',
                      borderTop: 0,
                      borderRadius: '0 0 8px 8px',
                      background: 'var(--afnm-ring-mainmenuscreen-22-0)',
                      boxShadow: 'inset 0 0 0 3px #170f09, inset 0 0 0 4px #a07c3d88',
                      fontSize: '46%',
                      lineHeight: 1.45,
                      overflowWrap: 'anywhere',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        border: '20px solid transparent',
                        borderImage: 'var(--afnm-ring-mainmenuscreen-22-1)',
                        ...buttonCornerBackground,
                        borderRadius: 0,
                        pointerEvents: 'none',
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: '5px',
                        borderRadius: '3px',
                        background:
                          'repeating-linear-gradient(45deg, transparent 0 4px, #c9a15b45 4px 5px), repeating-linear-gradient(-45deg, transparent 0 4px, #c9a15b35 4px 5px)',
                        WebkitMask:
                          'linear-gradient(90deg, #000, #0009 22px, transparent 64px, transparent calc(100% - 64px), #0009 calc(100% - 22px), #000)',
                        mask: 'linear-gradient(90deg, #000, #0009 22px, transparent 64px, transparent calc(100% - 64px), #0009 calc(100% - 22px), #000)',
                        pointerEvents: 'none',
                      },
                    }}
                    style={cssVariableStyle({
                      '--afnm-ring-mainmenuscreen-22-0': `url("${creationMaterial}"), repeating-linear-gradient(35deg, #b9894908 0 1px, transparent 1px 4px), repeating-linear-gradient(-35deg, #b9894906 0 1px, transparent 1px 4px), radial-gradient(ellipse at top, #271b10, #100b07)`,
                      '--afnm-ring-mainmenuscreen-22-1': `url("${buttonFrame}") 28 / 20px stretch`,
                    })}
                  >
                    <Box component="span" sx={{ color: '#f3e7cf' }}>
                      {mostRecentSave.playerName}
                    </Box>
                    <Box component="span" sx={{ color: '#d4c39d', fontSize: '90%' }}>
                      {t(
                        `${realmToName[mostRecentSave.realm]} (${realmToTier[mostRecentSave.realm]}) ${mostRecentSave.realmProgress}`,
                      )}
                      {mostRecentSave.mods.length > 0 && <> · {t('modded')}</>}
                    </Box>
                  </Box>
                )}
              </GameButton>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '14px',
                  marginTop: '24px',
                  '@media (max-height: 850px)': {
                    gap: '8px',
                    marginTop: '16px',
                  },
                  '& > button': {
                    justifyContent: 'flex-start',
                    width: '52%',
                    padding: '7px 42px',
                    minHeight: '44px',
                    textAlign: 'left',
                    textTransform: 'none',
                    lineHeight: 1.35,
                    overflowWrap: 'anywhere',
                    '&::before': {
                      opacity: 0.85,
                      mask: 'linear-gradient(90deg, #000, #000b 8%, transparent 28%, transparent 72%, #000b 92%, #000)',
                      maskComposite: 'add',
                    },
                  },
                }}
              >
                <GameButton
                  sx={{ fontSize: '160%' }}
                  disabled={!savesLoaded || (visibleSaves.length === 0 && backups.length === 0)}
                  onClick={() => {
                    setContinueScreen(true);
                    playSfx('Select');
                  }}
                >
                  {t('Load')}
                </GameButton>
                {mostRecentSave && (
                  <GameButton sx={{ fontSize: '160%' }} onClick={startNewGame}>
                    {t('New Game', undefined, 'screenLabel')}
                  </GameButton>
                )}
                <GameButton
                  sx={{ fontSize: '160%' }}
                  onClick={() => {
                    setShowOptions(true);
                    playSfx('Select');
                  }}
                >
                  {t('Settings')}
                </GameButton>
                {(isPatreonBuild || isDebug.isDebug) && (
                  <GameButton
                    sx={{ fontSize: '160%' }}
                    disabled={!canPlay}
                    onClick={() => setShowStyleBuilder(true)}
                  >
                    {t('Style Builder')}
                  </GameButton>
                )}
                <GameButton sx={{ fontSize: '160%' }} onClick={() => window.close()}>
                  {t('Quit')}
                </GameButton>
              </Box>
              {isDemoMode && (
                <GameButton
                  sx={{ marginTop: '12px' }}
                  onClick={() => {
                    window.open('https://store.steampowered.com/app/3992260', '_blank');
                    playSfx('Confirm');
                  }}
                >
                  <ShoppingCart sx={{ mr: 1 }} />
                  {t('Buy the Full Game')}
                </GameButton>
              )}
            </Box>
          )}
        </Box>
        {!continueScreen && (
          <Box
            component="footer"
            sx={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '24px',
              padding: '13px 0',
              borderTop: '1px solid #c0a57166',
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                fontSize: '95%',
                '&& > button': {
                  background: 'transparent',
                  border: 0,
                  borderRadius: 0,
                  boxShadow: 'none',
                  textTransform: 'none',
                  textShadow: '0 2px 4px #0009',
                  color: '#e8dfcd',
                  fontFamily: 'inherit',
                  minWidth: 0,
                  padding: '6px 0',
                  minHeight: '36px',
                  '&::before, &::after': { display: 'none' },
                  '&:hover': {
                    color: '#ffe4a6',
                    textDecoration: 'underline',
                    textUnderlineOffset: '5px',
                  },
                },
              }}
            >
              <GameButton
                sx={{ fontSize: '100%' }}
                onClick={() => {
                  setShowRoadmap(true);
                  playSfx('Select');
                }}
              >
                {t('Roadmap')}
              </GameButton>
              <GameButton
                sx={{ fontSize: '100%' }}
                onClick={() => {
                  setShowCredits(true);
                  playSfx('Select');
                }}
              >
                {t('Credits')}
              </GameButton>
              {mostRecentSave && (
                <GameButton sx={{ fontSize: '100%' }} onClick={() => setShowPlayStatistics(true)}>
                  {t('Play Statistics')}
                </GameButton>
              )}
              {isDebug.isDebug && (
                <GameButton
                  sx={{ fontSize: '100%' }}
                  onClick={() => {
                    setShowLocation(true);
                    playSfx('Select');
                  }}
                >
                  {t('Location Viewer')}
                </GameButton>
              )}
            </Box>
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <SupportLinks />
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                fontSize: '95%',
              }}
            >
              <Typography
                sx={{
                  color: '#30271e',
                  fontSize: '100%',
                  fontWeight: 700,
                  textShadow: 'none',
                }}
              >
                {t('Version {version}', { version: appVersionContext.version })}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
      {isPatreonBuild && <PatreonLoginDialogs auth={auth} />}
      {(isPatreonBuild || isDebug.isDebug) && canPlay && showStyleBuilder && (
        <StyleBuilderDialog saves={saves} onClose={() => setShowStyleBuilder(false)} />
      )}
      {deleteSave && (
        <DeleteSaveDialog
          save={deleteSave}
          onClose={() => setDeleteSave(undefined)}
          onDeleted={(dbName) => {
            markDeleted(dbName);
            // Clear the preview to force a refresh with the new most recent save
            setPreviewPlayerData(null);
            loadSaves();
            setDeleteSave(undefined);
          }}
        />
      )}
      {showOptions && (
        <GameDialog
          id="main-menu-settings"
          onClose={() => setShowOptions(false)}
          showBackdrop
          width="sm"
          height="80vh"
          removePad
          title={t('Settings')}
        >
          <Box
            sx={{
              display: 'flex',
              flexGrow: 1,
              mt: 2,
              overflowY: 'auto',
            }}
          >
            <OptionsComponent playerComponent={PlayerComponent} />
          </Box>
        </GameDialog>
      )}
      {showRoadmap && <RoadmapDialog onClose={() => setShowRoadmap(false)} />}
      {showPlayStatistics && <PlayStatisticsDialog onClose={() => setShowPlayStatistics(false)} />}
      {showCredits && <CreditsDialog onClose={() => setShowCredits(false)} />}
      {restoreBackup && (
        <RestoreBackupDialog
          backups={backups}
          loadSaves={loadSaves}
          setSave={props.setSave}
          onClose={() => setRestoreBackup(false)}
        />
      )}
      <CinematicIntroVideo
        ref={introVideoRef}
        active={showIntroVideo}
        onComplete={() => props.setSave(uuid())}
      />
    </Box>
  );
};
