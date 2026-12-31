import React, { useState, useContext, useRef, useEffect } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import EventActionComponent from './EventActionComponent';
import EventCraftingComponent from './EventCraftingComponent';
import EventHistoryComponent from './EventHistoryComponent';
import EventTradeComponent from './EventTradeComponent';
import useEventData from './useEventData';
import { OldPaper } from '../../components/mui/ThemeProvider';
import EventTextComponent from './EventTextComponent';
import EventStatusDisplay from './EventStatusDisplay';
import { characterMap } from '../../data/characters/characters';
import {
  buildManifestationCharacter,
  MANIFESTATION_CHARACTER_NAME,
} from '../../util/buildManifestationCharacter';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { realmToName, realmToTier } from '../../types';
import { GameDialog } from '../../components/game/GameDialog';
import EventGiveItemComponent from './EventGiveItemComponent';
import EventRaiseHiddenPotentialComponent from './EventRaiseHiddenPotentialComponent';
import EventStudyItemComponent from './EventStudyItemComponent';
import { EventCraftingConfirmationComponent } from './EventCraftingConfirmationComponent';
import { ScrollIndicator } from '../../components/mui/ScrollIndicator';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { t, getRawTemplate } from '../../util/translation';
import type { RootState } from '../../store';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import EventExtractComponent from './EventExtractComponent';
import EventOreExtractorComponent from './EventOreExtractorComponent';
import { EventAddFollowerComponent } from './EventAddFollowerComponent';
import { resolveGeneratedSectCharacter } from '../../util/sectWorldCharacters';
import { useControllerActions } from '../../components/controller/useControllerActions';

const EventDialogContent: React.FC = () => {
  const { currentStep, eventData, characters } = useEventData();
  const [isAnimationComplete, setIsAnimationComplete] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const historyScrollRef = useRef<HTMLDivElement>(null);
  const historyControllerRef = useRef<HTMLDivElement>(null);
  useControllerActions(historyControllerRef, {
    inspect: false,
    back: { label: t('Return'), run: () => setShowHistory(false) },
    scrollLabel: t('Scroll'),
    move: (direction) => {
      if (direction === 'up' || direction === 'down')
        historyControllerRef.current?.scrollBy({ top: direction === 'up' ? -80 : 80 });
      return true;
    },
  });

  const isMobileLayout = useMobileLayout();
  const gameSettings = useContext(GameSettings);
  const hasStatusDisplay = useSelector((state: RootState) => !!state.gameEvent.statusDisplay);
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const manifestationFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments.find(
      (f) => f.id === state.breakthrough.lifeFlourishing?.manifestation?.figmentId,
    ),
  );
  const sect = useSelector((state: RootState) => state.sect);

  useEffect(() => {
    setTimeout(() => {
      if (showHistory && historyScrollRef.current) {
        historyScrollRef.current.scrollIntoView({
          block: 'end',
          behavior: 'instant',
        });
      }
    }, 0);
  }, [showHistory]);

  const getCharacterName = () => {
    const lastStep = eventData.textHistory[eventData.textHistory.length - 1];
    if (!lastStep || !lastStep.character) {
      return null;
    }

    let character;
    if (lastStep.character === MANIFESTATION_CHARACTER_NAME && manifestation) {
      character = buildManifestationCharacter(manifestation, manifestationFigment) ?? undefined;
    } else {
      character =
        characterMap[lastStep.character] ?? resolveGeneratedSectCharacter(sect, lastStep.character);
    }
    if (!character) {
      return null;
    }
    const data = characters.characterData[lastStep.character];
    const def = lastStep.hideRealm
      ? undefined
      : character.definitions[data?.defIndex ?? 0] ?? character.definitions[0];

    const speakerName = t(lastStep.nameOverride ?? character.displayName ?? character.name);
    const tierInName =
      def &&
      getRawTemplate(lastStep.nameOverride ?? character.displayName ?? character.name).includes(
        `(${realmToTier[def.realm]})`,
      );

    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Box sx={{
              display: "flex",
              flexWrap: "wrap",
              maxWidth: "min(700px, calc(100vw - 32px))"
            }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  whiteSpace: "normal",
                  overflowWrap: "anywhere"
                }}>
                {speakerName}
              </Typography>
              {character.allegiance && (
                <>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      mx: 1
                    }}>
                    <Typography
                      sx={{
                        fontSize: "120%",
                        whiteSpace: "nowrap"
                      }}>
                      {t('of the')}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: "150%",
                      whiteSpace: "normal",
                      overflowWrap: "anywhere"
                    }}>
                    {t(character.allegiance)}
                  </Typography>
                </>
              )}
            </Box>
            {def && (
              <Typography
                sx={{
                  fontSize: "120%",
                  fontWeight: 600,
                  overflowWrap: "anywhere",
                  whiteSpace: "normal",
                  maxWidth: "min(700px, calc(100vw - 32px))"
                }}>
                {t(`${realmToName[def.realm]} (${realmToTier[def.realm]}) ${def.realmProgress}`)}
              </Typography>
            )}
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            position: "absolute",
            top: "-15px",
            left: "30vh"
          }}>
          <Box
            sx={[{
              position: "relative",
              display: "flex",
              gap: 1
            }, (theme) => ({
              border: '2px outset gold',
              background: theme.palette.background.paper,
              px: 2,
              borderRadius: '25px',
              pointerEvents: 'all',
            })]}>
            <Typography sx={{
              fontSize: "150%"
            }}>
              {speakerName}
              {def && !tierInName && t(` (${realmToTier[def.realm]})`)}
            </Typography>
          </Box>
        </Box>
      </GameTooltip>
    );
  };

  const renderContent = () => {
    if (currentStep?.kind === 'tradeWithCharacter') {
      return <EventTradeComponent />;
    } else if (currentStep?.kind === 'craftWithCharacter') {
      return <EventCraftingComponent />;
    } else if (currentStep?.kind === 'giveItem') {
      return <EventGiveItemComponent />;
    } else if (currentStep?.kind === 'raiseHiddenPotential') {
      return <EventRaiseHiddenPotentialComponent />;
    } else if (currentStep?.kind === 'studyItem') {
      return <EventStudyItemComponent />;
    } else if (currentStep?.kind === 'oreExtractor') {
      return <EventOreExtractorComponent />;
    } else if (currentStep?.kind === 'addToExtracted') {
      return <EventExtractComponent />;
    } else if (currentStep?.kind === 'crafting') {
      return <EventCraftingConfirmationComponent />;
    } else if (currentStep?.kind === 'addFollower') {
      return <EventAddFollowerComponent />;
    } else {
      return (
        <>
          {/* Full-screen flex column: choices + status fill the space above the fixed text area */}
          <Box
            sx={{
              position: "fixed",
              top: "0",
              left: "0",
              width: "100vw",
              bottom: "21vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "end",
              pointerEvents: 'none'
            }}>
            {isAnimationComplete && (
              <Box
                id="event-choices"
                sx={(theme) => ({
                  flexGrow: 1,
                  flexBasis: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "end",
                  // Reserve part of the bottom gap inside the scroll area for the slide-in.
                  '--event-choice-offset': '20px',
                  pb: `calc(${theme.spacing(6)} - var(--event-choice-offset))`,
                  overflow: 'hidden',
                  pointerEvents: 'all'
                })}>
                <ScrollIndicator>
                  <EventActionComponent setIsAnimationComplete={setIsAnimationComplete} />
                </ScrollIndicator>
              </Box>
            )}
            {hasStatusDisplay && (
              <Box
                id="event-status"
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  pt: 0.5,
                  pb: 0.5,
                  pointerEvents: 'all'
                }}>
                <Box
                  sx={{
                    width: "50vw",
                    maxWidth: "600px"
                  }}>
                  <EventStatusDisplay />
                </Box>
              </Box>
            )}
          </Box>
          {/* Keep the paper behind the player portrait and the text above it. */}
          <OldPaper
            id="paper"
            sx={{
              position: 'fixed',
              width: '110vw',
              height: '20vh',
              bottom: '1vh',
              left: '-5vw',
              opacity: 0.9,
              boxShadow:
                '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14), 0px 9px 46px 8px rgba(0,0,0,0.12)',
            }}
          />
          {/* Fixed-height text area at the bottom */}
          <Box
            id="event-dialog-content"
            sx={{
              position: "fixed",
              zIndex: 1,
              width: "100vw",
              height: "20vh",
              bottom: "1vh",
              left: "50vw",
              display: "flex",
              transform: 'translateX(-50%)'
            }}>
            <Box
              sx={{
                position: "relative",
                flexGrow: 1
              }}>
              <Box
                id="contentBlock"
                sx={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  pl: "30vh",
                  pr: isMobileLayout ? 0 : '20vh',
                  display: "flex",
                  flexDirection: "column",
                  pointerEvents: 'all'
                }}>
                <Box
                  aria-live="assertive"
                  sx={{
                    flexGrow: 1,
                    flexBasis: 0,
                    display: "flex",
                    flexDirection: "column",
                    pt: 4,
                    pb: 1,
                    overflow: "hidden"
                  }}>
                  <EventTextComponent
                    isAnimationComplete={isAnimationComplete}
                    setIsAnimationComplete={setIsAnimationComplete}
                  />
                </Box>
                {getCharacterName()}
              </Box>
              {/* Button container for Skip Seen and History */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  display: 'flex',
                  gap: 1,
                }}
                style={{
                  opacity: isMobileLayout ? 0 : 1,
                }}
              >
                <Button
                  sx={(theme) => ({
                    color: theme.palette.mode === 'dark' ? 'gold' : 'black',
                  })}
                  onClick={() => {
                    if (gameSettings.skipSeenDialogue) {
                      gameSettings.setSkipSeenDialogue(false);
                    } else {
                      gameSettings.setSkipSeenDialogue(true);
                      if (gameSettings.skipDialogueMode !== 'flash') {
                        gameSettings.setSkipDialogueMode('flash');
                      }
                    }
                  }}
                >
                  <Typography>
                    {!gameSettings.skipSeenDialogue
                      ? t('Skip: Off')
                      : gameSettings.skipAllDialogue
                        ? t('Skip: All')
                        : t('Skip: On')}
                  </Typography>
                </Button>
                <Button
                  sx={(theme) => ({
                    color: theme.palette.mode === 'dark' ? 'gold' : 'black',
                  })}
                  onClick={() => setShowHistory(true)}
                >
                  <Typography>{t('History')}</Typography>
                </Button>
              </Box>
            </Box>
          </Box>
        </>
      );
    }
  };

  return (
    <>
      <button
        hidden
        tabIndex={-1}
        data-controller-event-history
        onClick={() => setShowHistory(true)}
        aria-label={t('History')}
      />
      <Box
        data-controller-event-step={
          currentStep &&
          [
            'tradeWithCharacter',
            'craftWithCharacter',
            'giveItem',
            'raiseHiddenPotential',
            'studyItem',
            'oreExtractor',
            'addToExtracted',
            'crafting',
            'addFollower',
          ].includes(currentStep.kind)
            ? 'true'
            : undefined
        }
        sx={{ display: 'contents' }}
      >
        {renderContent()}
      </Box>
      {showHistory && (
        <GameDialog id="event-history" onClose={() => setShowHistory(false)} showBackdrop>
          <Box
            ref={historyControllerRef}
            data-controller-scope="event-history"
            data-controller-focus-selector=":not(*)"
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              overflowY: 'auto',
              '& .tooltip-name, & .tooltip-num': {
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              },
            }}
          >
            <EventHistoryComponent />
            <Box ref={historyScrollRef} />
          </Box>
        </GameDialog>
      )}
    </>
  );
};

export default EventDialogContent;
