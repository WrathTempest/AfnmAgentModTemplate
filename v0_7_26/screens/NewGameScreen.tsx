import { createStartingPlayer, launchNewGame } from '../util/launchNewGame';
import { cssVariableStyle } from '../util/inlineStyles';
import { Box, Typography } from '@mui/material';

import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../components/game/GameDialog';
import type { AppDispatch, RootState } from '../store';
import { setCreatedAt, updateCustomImages } from '../store/slices/newGameSlice';

import { useContext, useEffect, useState } from 'react';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { CustomImageUploadDialog } from '../components/game/CustomImageUploadDialog';
import type { EntityImage } from '../types/entityImage';
import { AppVersionContext } from '../components/contexts/appVersion/AppVersionContext';
import { useAnalytics } from '../components/hooks/analytics/AnalyticsContext';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';

import {
  alternativeStartMap,
  alternativeStarts,
  defaultStart,
} from '../data/alternativeStarts/alternativeStarts';
import { AlternativeStart } from '../types/alternativeStart';

import { getStatBirthBackground } from '../util/getStatBirthBackground';
import { setVersion } from '../store/slices/versionSlice';
import { tutorialFestival } from '../data/locations/tutorialFestival';
import { StartingTreasure } from '../types';
import { NewGameWizard } from './newGame/NewGameWizard';
import { initialStartingStats } from '../util/newGamePointBuy';
import { ClearSaveContext } from '../components/contexts/saves/SaveRouterData';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { newCharacterFlow } from '../mcp/newCharacterFlow';
import { childBackgrounds } from '../data/childBackgrounds';
import { startingTreasures } from '../data/newGame';
import { updateForename, updateSurname, updateSex, updateChildBackground } from '../store/slices/newGameSlice';

export const NewGameScreen: React.FC = () => {
  const newGame = useSelector((state: RootState) => state.newGame);
  const appVersionContext = useContext(AppVersionContext);
  const clearSave = useContext(ClearSaveContext);
  const analytics = useAnalytics();
  const dispatch = useDispatch<AppDispatch>();

  const newGameLocation = tutorialFestival;

  const playSfx = usePlaySfx();
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [selectedStartName, setSelectedStartName] = useState(defaultStart.name);
  const selectedStart: AlternativeStart = alternativeStartMap[selectedStartName] ?? defaultStart;
  const [openingChoiceDialogOpen, setOpeningChoiceDialogOpen] = useState(false);
  const [skipSummaryDialogOpen, setSkipSummaryDialogOpen] = useState(false);
  const [duplicateNameDialogOpen, setDuplicateNameDialogOpen] = useState(false);
  const [pendingStart, setPendingStart] = useState<(() => void) | null>(null);

  const [startingStats, setStartingStats] = useState(initialStartingStats);
  const [treasure, setTreasure] = useState<StartingTreasure | undefined>(undefined);

  useDiscordPresence(t('Starting a new game'));

  const handleOpenImageDialog = () => {
    setImageDialogOpen(true);
    playSfx('Select');
  };

  const handleSaveCustomImages = (customImages: EntityImage | undefined) => {
    dispatch(updateCustomImages(customImages));
  };

  const launchGame = (skipTutorial: boolean) => {
    if (!newGame.childBackground || !treasure) return;
    playSfx('Confirm');
    const player = dispatch(
      launchNewGame({
        newGame,
        startingStats,
        backgrounds: [getStatBirthBackground(startingStats), newGame.childBackground, treasure],
        selectedStart,
        skipTutorial,
      }),
    );
    analytics.addProgressionEvent(
      [skipTutorial ? 'skip_tutorial' : 'new_game', selectedStart.name],
      player.socialStats.age,
      0,
    );
  };

  const checkDuplicateName = async (proceed: () => void) => {
    if (!window.myFS?.listSaves) {
      proceed();
      return;
    }
    try {
      const existingSaves = await window.myFS.listSaves();
      const playerName = [newGame.forename.trim(), newGame.surname.trim()]
        .filter(Boolean)
        .join(' ');
      const hasDuplicate = existingSaves.some(
        (s) => s.metadata?.playerName === playerName && s.metadata?.characterCreated,
      );
      if (hasDuplicate) {
        setPendingStart(() => proceed);
        setDuplicateNameDialogOpen(true);
      } else {
        proceed();
      }
    } catch {
      proceed();
    }
  };

  useEffect(() => {
    dispatch(setCreatedAt());
    dispatch(setVersion(appVersionContext.version));
  }, []);

  return (
    <Box
      sx={{
        position: "relative",
        flexGrow: 1,
        display: "flex",
        flexDirection: "column"
      }}>
      <BackgroundImage image={newGameLocation.image} screenEffect={newGameLocation.screenEffect} />
      <Box
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: 'rgba(0,0,0,0.5)'
        }} />
      <GameDialog
        id="new-game-character-creation"
        removePad
        height="90vh"
        width="xl"
        mx="clamp(20px, 8vw, 160px)"
        backgroundPaper={
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              borderRadius: 2,
              background:
                'radial-gradient(ellipse at 25% 35%, #24272a 0%, #151a1d 55%, #101417 100%)',
              boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
            }}
          />
        }
        title={t('Character Creation')}
      >
        <GameFlowBinding flow={() => newCharacterFlow((input) => {
          const background = childBackgrounds.find((entry) => entry.name === input.background);
          const reward = startingTreasures.find((entry) => entry.name === input.treasure);
          if (!background || !reward) return;
          dispatch(updateForename(input.forename));
          dispatch(updateSurname(input.surname));
          dispatch(updateSex(input.sex));
          dispatch(updateChildBackground(background));
          setStartingStats(input.stats);
          setTreasure(reward);
          setSelectedStartName(input.scenario);
          setOpeningChoiceDialogOpen(true);
          playSfx('Select');
        })} />
        <NewGameWizard
          startingStats={startingStats}
          setStartingStats={setStartingStats}
          treasure={treasure}
          setTreasure={setTreasure}
          previewPlayer={createStartingPlayer(newGame, startingStats)}
          onOpenImageDialog={handleOpenImageDialog}
          onBackToMenu={() => {
            clearSave.clearSave();
            playSfx('Cancel');
          }}
          onStart={() => {
            if (!newGame.childBackground || !treasure) return;
            setOpeningChoiceDialogOpen(true);
            playSfx('Select');
          }}
          scenarioPicker={
            alternativeStarts.length > 1 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  my: 2
                }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mb: 1
                  }}>
                  {t('Starting Scenario')}
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    flexWrap: "wrap",
                    justifyContent: "center"
                  }}>
                  {alternativeStarts.map((start) => (
                    <GameTooltip
                      key={start.name}
                      provider={() => (
                        <GameTooltipBox>
                          <Typography sx={{
                            fontWeight: "bold"
                          }}>{t(start.displayName)}</Typography>
                          <Typography variant="body2" sx={{
                            color: "text.secondary"
                          }}>
                            {t(start.description)}
                          </Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <GameButton
                        onClick={() => {
                          setSelectedStartName(start.name);
                          playSfx('Select');
                        }}
                        sx={(theme) => ({
                          background: 'var(--afnm-newgamescreen-13-0)',
                          border: 'var(--afnm-newgamescreen-13-1)',
                          color: theme.palette.text.primary,
                          minWidth: '150px',
                        })}
                        style={cssVariableStyle({
                          '--afnm-newgamescreen-13-0':
                            selectedStart.name === start.name
                              ? 'rgba(212, 175, 55, 0.3)'
                              : 'rgba(0,0,0,0.3)',
                          '--afnm-newgamescreen-13-1':
                            selectedStart.name === start.name
                              ? '2px solid #d4af37'
                              : '2px solid rgba(139, 115, 85, 0.6)',
                        })}
                      >
                        {t(start.displayName)}
                      </GameButton>
                    </GameTooltip>
                  ))}
                </Box>
              </Box>
            )
          }
        />
      </GameDialog>
      <CustomImageUploadDialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        onSave={handleSaveCustomImages}
        initialImages={newGame.customImages}
      />
      {openingChoiceDialogOpen && (
        <GameDialog
          id="new-game-opening-choice"
          showBackdrop
          width="sm"
          height="24vh"
          onClose={() => {
            setOpeningChoiceDialogOpen(false);
            playSfx('Cancel');
          }}
          title={t('Opening')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              overflow: "auto",
              gap: 1,
              px: 3
            }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "120%"
              }}>
              {t('Play the opening and tutorial?')}
            </Typography>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                mt: 3
              }}>
              <GameButton
                onClick={() => {
                  setOpeningChoiceDialogOpen(false);
                  setSkipSummaryDialogOpen(true);
                  playSfx('Select');
                }}
                sx={{ minWidth: '140px', px: 4, py: 1, fontSize: '130%' }}
              >
                {t('Skip')}
              </GameButton>
              <GameButton
                fancyBorder
                onClick={() => {
                  setOpeningChoiceDialogOpen(false);
                  checkDuplicateName(() => launchGame(false));
                }}
                sx={{ minWidth: '140px', px: 4, py: 1, fontSize: '130%' }}
              >
                {t('Play')}
              </GameButton>
            </Box>
            <Box sx={{
              flexGrow: 1
            }} />
          </Box>
        </GameDialog>
      )}
      {skipSummaryDialogOpen && (
        <GameDialog
          id="new-game-opening-summary"
          showBackdrop
          width="md"
          height="50vh"
          title={t('The Story So Far')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              px: 2,
              pt: 2
            }}>
            <Box
              sx={{
                flexBasis: 0,
                flexGrow: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: 2,
                overflow: "auto",
                px: 1
              }}>
              {selectedStart.skipOpeningSummary.map((paragraph, index) => (
                <Typography
                  key={index}
                  sx={{
                    lineHeight: 1.6,
                    fontSize: "120%"
                  }}>
                  {t(paragraph)}
                </Typography>
              ))}
            </Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                mt: 3
              }}>
              <GameButton
                fancyBorder
                onClick={() => {
                  setSkipSummaryDialogOpen(false);
                  checkDuplicateName(() => launchGame(true));
                }}
                sx={{ minWidth: '120px' }}
              >
                {t('Continue')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {duplicateNameDialogOpen && (
        <GameDialog
          id="new-game-duplicate-name"
          showBackdrop
          width="md"
          height="50vh"
          onClose={() => setDuplicateNameDialogOpen(false)}
          title={t('Name Already in Use')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column"
            }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "150%"
              }}>
              {t('A character named "{name}" already exists.', {
                name: [newGame.forename.trim(), newGame.surname.trim()].filter(Boolean).join(' '),
              })}
            </Typography>
            <Typography sx={{
              textAlign: "center"
            }}>
              {t(
                'Starting a new character with the same name will create a second save entry, which can cause confusion when loading.',
              )}
            </Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 3
              }}>
              <GameButton
                onClick={() => {
                  setDuplicateNameDialogOpen(false);
                  setPendingStart(null);
                  playSfx('Cancel');
                }}
              >
                {t('Choose Different Name')}
              </GameButton>
              <Box sx={{
                flexGrow: 1
              }} />
              <GameButton
                sx={{ color: '#ff9c9c' }}
                onClick={() => {
                  setDuplicateNameDialogOpen(false);
                  if (pendingStart) {
                    pendingStart();
                    setPendingStart(null);
                  }
                }}
              >
                {t('Continue Anyway')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
