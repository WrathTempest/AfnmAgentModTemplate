import { customPortraitTransform } from '../../util/customPortraitTransform';
import { shouldBlockCalendarAccess } from '../../components/game/calendarSkipGuard';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import {
  AccountCircle,
  AutoStories,
  CalendarMonth,
  DataSaverOffOutlined,
  LocalLibrary,
  Settings,
  WaterDrop,
} from '@mui/icons-material';
import { Badge, Box, Typography, useTheme } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getIconStroke } from '../../util/getIconStroke';
import {
  calendarButton,
  closeInventoryDialog,
  closeQuestsDialog,
  closeStancesDialog,
  inventoryButton,
  stancesButton,
} from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { updateStanceNumSeen } from '../../store/slices/playerSlice';
import { getQuestCurrentStepIndex, removeCompletedQuests } from '../../store/slices/questSlice';
import { withCombatBuffs } from '../../util/withCombatBuffs';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getMaxQi } from '../../util/getMaxQi';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTotalStances } from '../../util/getTotalStances';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CalendarComponent } from '../../components/game/CalendarComponent';
import { GameDialog } from '../../components/game/GameDialog';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { HealthBar } from '../../components/game/HealthBar';
import { InventoryDialogContent } from '../../components/game/inventory/InventoryDialogContent';
import { JournalComponent } from '../../components/game/JournalComponent';
import { QiBar } from '../../components/game/QiBar';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import PlayerComponent from '../../components/game/PlayerComponent';
import { StatisticsComponent } from '../../components/game/StatisticsComponent';
import { TechniquesComponent } from '../../components/game/techniques/TechniquesComponent';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { BuffIcon } from '../../components/game/BuffIcon';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { PlayerButton } from './EventPlayerButton';
import { useCalendarEvents } from '../../components/hooks/useCalendarEvents';
import { panToLocationOnActiveWorldMap } from '../../mod/worldMapViewportRegistry';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { t } from '../../util/translation';
import { getAllPartyMembers } from '../../util/isCharacterInParty';
import { ModUISlot } from '../../mod/ModUISlot';
import { useActivePlayerPosePack } from '../../components/hooks/useActivePlayerPosePack';

const EventPlayerComponent: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const elementRef = useRef<HTMLDivElement>(null);

  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player);
  const eventBuffs = useSelector((state: RootState) => state.gameEvent.eventBuffs);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const baseCombatState = getPlayerCombatEntity();
  const combatState = useMemo(
    () => withCombatBuffs(baseCombatState, eventBuffs ?? []),
    [baseCombatState, eventBuffs],
  );
  const calendar = useSelector((state: RootState) => state.calendar);
  const month = useSelector((state: RootState) => state.month);
  const quests = useSelector((state: RootState) => state.quests);
  const _inventory = useSelector((state: RootState) => state.inventory);
  const characters = useSelector((state: RootState) => state.characters);
  const _partyMembers = getAllPartyMembers(characters);

  const [showStats, setShowStats] = useState<boolean>(false);
  const calendarAccessBlocked = useSelector(shouldBlockCalendarAccess);
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [showQuests, setShowQuests] = useState<boolean>(false);
  const [journalTab, setJournalTab] = useState<'quests' | 'events'>('quests');
  const [showInventory, setShowInventory] = useState<boolean>(false);
  const [showTechniques, setShowTechniques] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Pan to a world map location on journal entry click, then close the journal.
  const handleJournalEventSelect = (locationKey: string) => {
    panToLocationOnActiveWorldMap(locationKey);
    setShowQuests(false);
  };
  // Use the pre-combat-buff base stat (matching getOutOfCombatMaxHp's contract,
  // see issue #6583) rather than getVariablesFromEntity(combatState).maxhp,
  // mirroring the overworld PlayerComponent. Otherwise pillar combat buffs,
  // condensation-art combat buffs, and other combat-only contributions bleed
  // into the OOC HP bar and inflate it once a +X% maxhp pillar shard fires,
  // doubling the apparent HP. At the Life Flourishing stage that produced the
  // "missing ~46% health" report in issue #8595 (maxhp 466,200 vs a player.hp
  // clamped to the OOC max 252,389).
  const maxhp = combatState.stats.maxhp;
  const maxQi = getMaxQi(player.player.realm, player.player.realmProgress);
  const maxDroplets = getMaxQiDroplets(player.player, breakthrough);

  const totalStances = getTotalStances(player.player);
  const slots = getTechniqueSlots(player.player.realm);

  const { flags, flagsJSON } = useGameFlags();
  const { getEventsForYear } = useCalendarEvents();
  // Pose-variant conditions get the same combat variables the rest of the
  // UI uses, so authors can swap to a wounded pose when `hp < maxhp * 0.3`
  // or react to any active buff by name.
  const eventLocalVariables = useMemo(
    () => getVariablesFromEntity(combatState).asRecord(),
    [combatState],
  );
  const posePack = useActivePlayerPosePack(player.player, eventLocalVariables);
  const baseImage = posePack.idle;
  const customPortrait = Boolean(player.player.customImages || player.player.customImagePath);

  const hasQuestNotification = useMemo(() => {
    return Boolean(
      quests.quests.filter((e) => getQuestCurrentStepIndex(e, flags) > e.seenUpTo).length > 0,
    );
  }, [flagsJSON, quests.quests]);

  useEffect(() => {
    dispatch(removeCompletedQuests(flags));
  }, [flagsJSON]);

  const stancesNotification =
    player.player.stances.filter((e) => e.techniques.filter((e) => e).length !== slots).length >
      0 || player.numStancesSeen < totalStances;

  const hasTutorial = useSelector((state: RootState) =>
    Boolean(state.tutorial.currentTutorial && !state.tutorial.currentTutorial.contexts),
  );
  const gameSettings = useContext(GameSettings);

  useKeybinding(0, {
    Escape: () => {
      if (!hasTutorial) {
        setShowSettings(true);
        playSfx('PlayerDialogOpen');
      }
    },
    i: () => {
      setShowInventory(true);
      playSfx('PlayerDialogOpen');
    },
    q: () => {
      setJournalTab('quests');
      setShowQuests(true);
      playSfx('PlayerDialogOpen');
    },
    v: () => {
      setJournalTab('events');
      setShowQuests(true);
      playSfx('PlayerDialogOpen');
    },
    c: () => {
      setShowStats(true);
      playSfx('PlayerDialogOpen');
    },
    s: () => {
      setShowTechniques(true);
      playSfx('PlayerDialogOpen');
    },
    m: () => {
      if (calendarAccessBlocked) return;
      setShowCalendar(true);
      playSfx('PlayerDialogOpen');
    },
    k: () => {
      gameSettings.setSkipSeenDialogue(!gameSettings.skipSeenDialogue);
      playSfx('Select');
    },
  });

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          width: '60vh',
          height: '60vh',
          bottom: '-20vh',
          left: customPortrait ? 0 : '-17vh',
          animation: 'breathing 8s infinite normal',
          animationDelay: '-3s',
          transformOrigin: 'bottom center',

          '@keyframes breathing': {
            '0%': { transform: 'scale3d(1,1,1)' },
            '25%, 30%': { transform: 'scale3d(1.01,1.01,1)' },
            '60%': { transform: 'scale3d(1,1,1)' },
            '100%': { transform: 'scale3d(1,1,1)' },
          },
        }}
      >
        <Box
          aria-hidden="true"
          component="img"
          src={baseImage}
          style={{
            objectFit: customPortrait ? 'contain' : 'cover',
            transformOrigin: customPortrait ? 'center' : 'bottom center',
            transform: customPortrait
              ? customPortraitTransform(posePack)
              : `translate(${posePack.idleOffset?.x ?? 0}px, ${posePack.idleOffset?.y ?? 0}px) scale(${posePack.idleScale}) scaleX(${posePack.flipX ? -1 : 1})`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            imageRendering: 'smooth',
          }}
        />
      </Box>
      <Box
        ref={elementRef}
        id="event-player-ui"
        data-controller-ignore
        sx={{
          position: 'fixed',
          zIndex: 2,
          display: 'flex',
          gap: 0.5,
          bottom: 0,
          left: 0,
          m: '2px',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: '55px',
            bottom: '0px',
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: 'all',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  id="buffs"
                  sx={{
                    display: 'flex',
                    minHeight: '18px',
                    pb: '5px',
                    pl: '30px',
                    flexGrow: 1,
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        display: 'flex',
                        bottom: 0,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexGrow: 1,
                          pl: '5px',
                        }}
                      >
                        {maxDroplets > 0 && (
                          <GameTooltip
                            provider={() => (
                              <GameTooltipBox>
                                <Typography
                                  sx={{
                                    fontSize: '120%',
                                  }}
                                >
                                  {t('Qi Droplets', {}, 'stat')}
                                </Typography>
                              </GameTooltipBox>
                            )}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                mb: '-3px',
                              }}
                            >
                              <WaterDrop
                                sx={{
                                  color: 'gold',
                                  strokeWidth: '1px',
                                  alignSelf: 'end',
                                  width: '18px',
                                  height: '18px',
                                }}
                                style={{
                                  stroke: getIconStroke(theme),
                                }}
                              />
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'end',
                                }}
                              >
                                <Typography
                                  role="status"
                                  aria-label={t('Qi Droplets', {}, 'stat')}
                                  sx={{
                                    color: 'white',
                                    ml: 0.5,
                                    mr: 2,
                                    fontWeight: 600,
                                    lineHeight: '15px',
                                    fontSize: '90%',

                                    textShadow:
                                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                                  }}
                                >
                                  {t('{current}/{max}', {
                                    current: player.player.qiDroplets ?? 0,
                                    max: maxDroplets,
                                  })}
                                </Typography>
                              </Box>
                            </Box>
                          </GameTooltip>
                        )}
                      </Box>
                      {eventBuffs.map((e, i) => (
                        <BuffIcon
                          key={e.uniqueId ?? `${e.name}-${i}`}
                          buff={e}
                          entity={combatState}
                          mr="3px"
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>
              </Box>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t('Qi', {}, 'qi')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <QiBar currentQi={player.player.qi} maxQi={maxQi} width="250px" height="18px" />
              </GameTooltip>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t('Health', {}, 'stat')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <HealthBar
                  currentHp={combatState.stats.hp}
                  maxHp={maxhp}
                  width="250px"
                  height="20px"
                />
              </GameTooltip>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'left',
            gap: 0.5,
            pointerEvents: 'all',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Quests, Recipes, and Reputations')} <span style={{ opacity: 0.7 }}>(Q)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              tabIndex={0}
              aria-label={t('Quests and Recipes')}
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setShowQuests(true);
              }}
            >
              <Badge
                badgeContent={
                  <Box
                    sx={{
                      background: 'red',
                      color: 'white',
                      borderRadius: '50%',
                      width: '15px',
                      height: '15px',
                      p: 0.25,
                      pointerEvents: 'none',
                    }}
                    style={{
                      opacity: hasQuestNotification ? undefined : 0,
                    }}
                  >
                    <Typography
                      sx={{
                        lineHeight: '12px',
                      }}
                    >
                      {t('!')}
                    </Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              >
                <AutoStories />
              </Badge>
            </PlayerButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Stances, Techniques, and Crafting Actions')}{' '}
                  <span style={{ opacity: 0.7 }}>(S)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={stancesButton}>
              <PlayerButton
                tabIndex={0}
                aria-label={t('Stances, Techniques, and Crafting Actions')}
                clickSfx="PlayerDialogOpen"
                onClick={() => {
                  setShowTechniques(true);
                }}
              >
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        background: 'red',
                        color: 'white',
                        borderRadius: '50%',
                        width: '15px',
                        height: '15px',
                        p: 0.25,
                        pointerEvents: 'none',
                      }}
                      style={{
                        opacity: stancesNotification ? undefined : 0,
                      }}
                    >
                      <Typography
                        sx={{
                          lineHeight: '12px',
                        }}
                      >
                        {t('!')}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <LocalLibrary />
                </Badge>
              </PlayerButton>
            </TutorialWrapper>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Settings')} <span style={{ opacity: 0.7 }}>(Esc)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              tabIndex={0}
              aria-label={t('Settings')}
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setShowSettings(true);
              }}
            >
              <Settings />
            </PlayerButton>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'left',
            gap: 0.5,
            pointerEvents: 'all',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Calendar')} <span style={{ opacity: 0.7 }}>(M)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={calendarButton}>
              <PlayerButton
                tabIndex={0}
                aria-label={t('Calendar')}
                disabled={calendarAccessBlocked}
                clickSfx="PlayerDialogOpen"
                onClick={() => {
                  setShowCalendar(true);
                }}
              >
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        background: 'red',
                        color: 'white',
                        borderRadius: '50%',
                        width: '15px',
                        height: '15px',
                        p: 0.25,
                        pointerEvents: 'none',
                      }}
                      style={{
                        opacity:
                          getEventsForYear(calendar.year).filter(
                            (e) =>
                              e.month === calendar.month &&
                              !month.completedEvents.includes(
                                e.name + '_' + (e.event?.location ?? e.location!),
                              ),
                          ).length > 0
                            ? undefined
                            : 0,
                      }}
                    >
                      <Typography sx={{ lineHeight: '12px' }}>{t('!')}</Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <CalendarMonth />
                </Badge>
              </PlayerButton>
            </TutorialWrapper>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Spatial Ring')} <span style={{ opacity: 0.7 }}>(I)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={inventoryButton}>
              <PlayerButton
                tabIndex={0}
                aria-label={t('Spatial Ring')}
                clickSfx="PlayerDialogOpen"
                onClick={() => {
                  setShowInventory(true);
                }}
              >
                <DataSaverOffOutlined />
              </PlayerButton>
            </TutorialWrapper>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Character')} <span style={{ opacity: 0.7 }}>(C)</span>
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              tabIndex={0}
              aria-label={t('Character')}
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setShowStats(true);
              }}
            >
              <AccountCircle />
            </PlayerButton>
          </GameTooltip>
        </Box>
      </Box>
      <ModUISlot name="event-player-ui" element={elementRef.current} />

      {showStats && (
        <GameDialog
          id="event-player-character-stats"
          onClose={() => setShowStats(false)}
          width="xl"
          showBackdrop
          removePad
        >
          <StatisticsComponent />
        </GameDialog>
      )}
      {showCalendar && !calendarAccessBlocked && (
        <GameDialog
          id="event-player-calendar"
          onClose={() => setShowCalendar(false)}
          width="lg"
          showBackdrop
          removePad
        >
          <CalendarComponent />
        </GameDialog>
      )}
      {showQuests && (
        <GameDialog
          id="event-player-journal"
          key={journalTab}
          onClose={() => setShowQuests(false)}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeQuestsDialog}
        >
          <JournalComponent
            initialTab={journalTab}
            onEventSelect={handleJournalEventSelect}
            onReputationSelect={undefined}
          />
        </GameDialog>
      )}
      {showInventory && (
        <GameDialog
          id={tutorialContexts.eventInventory}
          onClose={() => setShowInventory(false)}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeInventoryDialog}
          minWidth="1200px"
        >
          <InventoryDialogContent context="event" />
        </GameDialog>
      )}
      {showTechniques && (
        <GameDialog
          id="event-player-techniques"
          onClose={() => {
            setShowTechniques(false);
            if (player.numStancesSeen < totalStances) {
              dispatch(updateStanceNumSeen(totalStances));
            }
          }}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeStancesDialog}
        >
          <TechniquesComponent />
        </GameDialog>
      )}
      {showSettings && (
        <GameDialog
          id="event-player-settings"
          onClose={() => setShowSettings(false)}
          width="sm"
          height="90vh"
          showBackdrop
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}
    </>
  );
};

export default React.memo(EventPlayerComponent);
