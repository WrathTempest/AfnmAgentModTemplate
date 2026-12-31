import { sectBattleIntroduction } from '../../data/quests/sectBattles/yourFirstDeployment';
import { questHighlightSx } from './questHighlightSx';
import { shouldBlockCalendarAccess } from './calendarSkipGuard';
import {
  AccountCircle,
  AutoStories,
  CalendarMonth,
  DataSaverOffOutlined,
  Diamond,
  LocalLibrary,
  Public,
  Sell,
  Settings,
  WaterDrop,
} from '@mui/icons-material';
import { Badge, Box, Typography, useTheme } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../../util/translation';
import { locationMap } from '../../data/locations/locations';
import { characterMap } from '../../data/characters/characters';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import { isPermanentFollow } from '../../util/followDuration';
import {
  calendarButton,
  closeInventoryDialog,
  closeQuestsDialog,
  closeStancesDialog,
  inventoryButton,
  questButton,
  stancesButton,
} from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { activatePartyMember, demotePartyMember } from '../../store/slices/charactersSlice';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { updatePlayer, updateStanceNumSeen } from '../../store/slices/playerSlice';
import { getQuestCurrentStepIndex, removeCompletedQuests } from '../../store/slices/questSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { withCombatBuffs } from '../../util/withCombatBuffs';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { CraftingBuffTooltip } from '../tooltip/CraftingBuffTooltip';
import { defaultProgressState, defaultRecipeStats } from '../../store/slices/crafting/statics';
import { getMaxQi } from '../../util/getMaxQi';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTotalStances } from '../../util/getTotalStances';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { useKeybindings } from '../contexts/keybindings/KeybindingsContext';
import { getKeyDisplayName } from '../../types/keybindings';
import {
  panToLocationOnActiveWorldMap,
  queueWorldMapLocationPan,
} from '../../mod/worldMapViewportRegistry';
import { useGameFlags } from '../hooks/useGameFlags';
import { PlayerButton } from '../mui/PlayerButton';
import { GameBadge } from '../mui/GameBadge';
import { BuffIcon } from './BuffIcon';
import { BuffTooltip } from '../tooltip/BuffTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import { CalendarComponent } from './CalendarComponent';
import { GameDialog } from './GameDialog';
import { HealthBar } from './HealthBar';
import { InventoryDialogContent } from './inventory/InventoryDialogContent';
import { JournalComponent } from './JournalComponent';
import { QuestTracker } from './QuestTracker';
import { QiBar } from './QiBar';
import { SettingsComponent } from './SettingsComponent';
import { StatisticsComponent } from './StatisticsComponent';
import { TechniquesComponent } from './techniques/TechniquesComponent';
import { soulWorldScreen } from '../../util/soulWorldScreen';
import { realmToName, realmToTier } from '../../types/realm';
import { navigate, navigateWithReturn } from '../../store/slices/screenSlice';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import type { ScreenType } from '../../types/GameScreen';
import { formatNumber } from '../../util/formatNumber';
import { getYearElementColor } from '../../util/getYearElement';
import PlayerImageComponent from './PlayerImageComponent';
import dateScrollImg from '../../assets/ui/dateScroll.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import {
  getAllPartyMembers,
  getActivePartyMembers,
  ignoresCompanionLimit,
} from '../../util/isCharacterInParty';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import { getIconStroke } from '../../util/getIconStroke';
import { useMobileLayout } from '../hooks/useMobileLayout';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { ModUISlot } from '../../mod/ModUISlot';
import { rarityToTier, rolesToName } from '../../types';
import { isExpeditionRoleVisible } from '../../util/isExpeditionRoleVisible';
import type { PlayerComponentProps } from '../../types/components';
import { getPlayerEscapeAction } from './playerEscapeNavigation';
import {
  festivalTrainingQuest,
  festivalTrainingCraftingMasteryStep,
  festivalTrainingMixedStanceStep,
  festivalTrainingTechniqueMasteryStep,
} from '../../data/quests/festivalQuests';

const SOUL_WORLD_ALLOWED_SCREENS: ReadonlySet<ScreenType> = new Set<ScreenType>([
  'map',
  'location',
  'market',
  'house',
  'cultivation',
  'healer',
  'guild',
  'recipe',
  'mission',
  'manual',
  'favour',
  'herbField',
  'mine',
  'recipeLibrary',
  'requestBoard',
  'compendium',
  'library',
  'research',
  'reforge',
  'trainingGround',
  'tenThousandFlames',
  'enchantmentShop',
  'challengeBoard',
  'expedition',
]);

const PlayerComponent: React.FC<PlayerComponentProps> = ({
  keybindingPriority,
  onWorldMapLocationSelect,
  opaqueBackground = false,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const { bindings } = useKeybindings();

  const isMobileLayout = useMobileLayout();

  const dispatch = useDispatch<AppDispatch>();
  const hasLeaveAction = useSelector((state: RootState) =>
    Boolean(locationMap[state.location.current]?.leaveAction),
  );
  const hasTutorial = useSelector((state: RootState) =>
    Boolean(state.tutorial.currentTutorial && !state.tutorial.currentTutorial.contexts),
  );
  const player = useSelector((state: RootState) => state.player);
  const gameEvent = useSelector((state: RootState) => state.gameEvent);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const baseCombatState = getPlayerCombatEntity();
  const combatState = useMemo(
    () => withCombatBuffs(baseCombatState, gameEvent?.eventBuffs ?? []),
    [baseCombatState, gameEvent?.eventBuffs],
  );
  const getCombatTooltipEntity = () => combatState;
  const calendar = useSelector((state: RootState) => state.calendar);
  const yearText = String(calendar.year);
  const yearElementColor = getYearElementColor(calendar.year, 'bright');
  const dateText = t('Year {year} month {month} day {day}', {
    year: yearText,
    month: String(calendar.month),
    day: String(calendar.day),
  });
  const yearTextIndex = dateText.indexOf(yearText);
  const month = useSelector((state: RootState) => state.month);
  const quests = useSelector((state: RootState) => state.quests);
  const inventory = useSelector((state: RootState) => state.inventory);
  const characters = useSelector((state: RootState) => state.characters);
  const partyMembers = getAllPartyMembers(characters);
  const companionProgression = getPlayerCompanionProgression(player.player, breakthrough);
  const activeMembers = getActivePartyMembers(characters, companionProgression.capacity);
  const currentScreen = useSelector((state: RootState) => determineCurrentScreen(state));
  const baseScreen = useSelector((state: RootState) => state.screen.screen);

  const soulWorldAllowedScreens: ReadonlySet<ScreenType> = SOUL_WORLD_ALLOWED_SCREENS;
  const soulWorldTarget = soulWorldScreen(player.player.realm, breakthrough?.lifeFlourishing);
  const soulWorldEnabled = soulWorldTarget !== null && soulWorldAllowedScreens.has(currentScreen);

  const elementRef = useRef<HTMLDivElement>(null);

  const calculatePosition = (angle: number): { left: string; top: string } => {
    const radians = angle * (Math.PI / 180);

    const x = 115 * Math.cos(radians) + 100;
    const y = 115 * Math.sin(radians) + 100;

    return {
      left: x + 'px',
      top: y + 'px',
    };
  };

  const [activePanel, setActivePanel] = useState<
    | 'stats'
    | 'calendar'
    | 'quests'
    | 'worldEvents'
    | 'inventory'
    | 'techniques'
    | 'settings'
    | undefined
  >(undefined);
  const calendarAccessBlocked = useSelector(shouldBlockCalendarAccess);
  const showQuests = activePanel === 'quests' || activePanel === 'worldEvents';
  const playerPanelKeybindingPriority = (keybindingPriority ?? 0) + 0.1;

  // Pan to a world map location on journal entry click, then close the journal.
  const handleJournalEventSelect = (locationKey: string) => {
    if (onWorldMapLocationSelect) {
      onWorldMapLocationSelect(locationKey);
    } else {
      queueWorldMapLocationPan(locationKey);
      dispatch(navigate('map'));
    }
    setActivePanel(undefined);
  };
  const handleJournalReputationSelect = (locationKey: string) => {
    if (onWorldMapLocationSelect) {
      onWorldMapLocationSelect(locationKey);
    } else {
      panToLocationOnActiveWorldMap(locationKey);
    }
    setActivePanel(undefined);
  };

  // Use the pre-combat-buff base stat (matching getOutOfCombatMaxHp's contract,
  // see issue #6583) rather than getVariablesFromEntity(combatState).maxhp.
  // Otherwise pillar combat buffs, condensation-art combat buffs, and other
  // combat-only contributions bleed into the out-of-combat HP bar and inflate
  // it once a +X% maxhp pillar shard fires, doubling the apparent HP.
  const maxhp = combatState.stats.maxhp;
  const maxQi = getMaxQi(player.player.realm, player.player.realmProgress);
  const maxDroplets = getMaxQiDroplets(player.player, breakthrough);

  const totalStances = getTotalStances(player.player);
  const slots = getTechniqueSlots(player.player.realm);

  const { flags, flagsJSON } = useGameFlags();
  const { getEventsForYear } = useCalendarEvents();

  const hasQuestNotification = useMemo(() => {
    return Boolean(
      quests.quests.filter((e) => getQuestCurrentStepIndex(e, flags) > e.seenUpTo).length > 0,
    );
  }, [flagsJSON, quests.quests]);

  const activeFestivalTrainingStep = quests.quests
    .filter((progress) => progress.name === festivalTrainingQuest.name)
    .map((progress) => festivalTrainingQuest.steps[getQuestCurrentStepIndex(progress, flags)])[0];
  const activeBattleTrainingStep = quests.quests
    .filter((progress) => progress.name === sectBattleIntroduction.name)
    .map((progress) => sectBattleIntroduction.steps[getQuestCurrentStepIndex(progress, flags)])[0];
  const shouldHighlightInventoryButton =
    activeBattleTrainingStep === sectBattleIntroduction.steps[1];
  const shouldHighlightBattleArts = activeBattleTrainingStep === sectBattleIntroduction.steps[2];
  const shouldHighlightStancesButton =
    shouldHighlightBattleArts ||
    activeFestivalTrainingStep === festivalTrainingMixedStanceStep ||
    activeFestivalTrainingStep === festivalTrainingTechniqueMasteryStep ||
    activeFestivalTrainingStep === festivalTrainingCraftingMasteryStep;

  useEffect(() => {
    dispatch(removeCompletedQuests(flags));
  }, [flagsJSON]);

  useEffect(() => {
    if ((player.player.qiDroplets ?? 0) > maxDroplets) {
      dispatch(updatePlayer({ ...player.player, qiDroplets: maxDroplets }));
    }
  }, [maxDroplets]);

  const { hideEmptySlotWarnings } = useContext(GameSettings);
  const craftingLoadoutLength = getCraftingLoadoutLength(
    player.player.realm,
    player.player.socialStats.craftskill,
  );
  const hasCraftingEmptySlots =
    !hideEmptySlotWarnings &&
    craftingLoadoutLength > (player.lastSeenCraftingLoadoutLength ?? -1) &&
    player.player.craftingLoadout.length < craftingLoadoutLength &&
    player.player.craftingTechniques.length >= craftingLoadoutLength;
  const stancesNotification =
    player.player.stances.filter((e) => e.techniques.filter((e) => e).length !== slots).length >
      0 ||
    player.numStancesSeen < totalStances ||
    hasCraftingEmptySlots;

  const hasIncursionNotification =
    (breakthrough.lifeFlourishing?.activeIncursions?.length ?? 0) > 0;

  // The enclosing GameDialog owns Escape when an explicit priority is passed
  // (see issue #9554), so omit it here to avoid pre-empting that scope.
  const includeEscape = keybindingPriority === undefined;

  useKeybinding(
    keybindingPriority ?? 0,
    {
      ...(includeEscape && {
        Escape: () => {
          const action = getPlayerEscapeAction({
            currentScreen,
            hasTutorial,
            hasLeaveAction,
          });
          if (action === 'map') {
            dispatch(navigate('map'));
            playSfx('Cancel');
          } else if (action === 'settings') {
            setActivePanel('settings');
            playSfx('PlayerDialogOpen');
          }
        },
      }),
      i: () => {
        setActivePanel('inventory');
        playSfx('PlayerDialogOpen');
        dispatch(advanceTutorial(inventoryButton));
      },
      q: () => {
        setActivePanel('quests');
        playSfx('PlayerDialogOpen');
        dispatch(advanceTutorial(questButton));
      },
      v: () => {
        setActivePanel('worldEvents');
        playSfx('PlayerDialogOpen');
      },
      c: () => {
        setActivePanel('stats');
        playSfx('PlayerDialogOpen');
      },
      s: () => {
        setActivePanel('techniques');
        playSfx('PlayerDialogOpen');
        dispatch(advanceTutorial(stancesButton));
      },
      m: () => {
        if (calendarAccessBlocked) return;
        setActivePanel('calendar');
        playSfx('PlayerDialogOpen');
      },
      ...(soulWorldEnabled &&
        soulWorldTarget !== null && {
          w: () => {
            playSfx('PlayerDialogOpen');
            dispatch(navigateWithReturn({ target: soulWorldTarget, from: baseScreen }));
          },
        }),
    },
    false,
    'general',
    {
      w:
        soulWorldTarget === 'pillarGrid'
          ? t('Soul Pillar', undefined, 'screenLabel')
          : t('Soul World'),
    },
  );

  if (isMobileLayout) {
    return null;
  }

  return (
    <>
      <Box
        ref={elementRef}
        id="player-ui"
        data-controller-ignore
        sx={{
          width: '200px',
          height: '200px',
          position: 'relative',
          m: '2px',
          pointerEvents: 'all',
        }}
      >
        {!showQuests && <QuestTracker onOpenJournal={() => setActivePanel('quests')} />}
        <Box
          sx={{
            width: '240px',
            height: '240px',
            position: 'absolute',
            top: '-20px',
            left: '-20px',
            pointerEvents: 'none',
            overflow: 'hidden',
            borderRadius: '100%',
            border: '2px solid gold',
          }}
        />
        <Box
          sx={{
            width: '100%',
            height: '100%',
            position: 'relative',
            pointerEvents: 'none',
            background: opaqueBackground ? 'rgba(240,240,230,0.85)' : 'rgba(240,240,230,0.6)',
            overflow: 'hidden',
            borderRadius: '100%',
            border: '5px solid rgba(236, 177, 13, 1)',
            outline: '5px solid rgba(95, 62, 25, 1)',
          }}
        >
          <PlayerImageComponent player={player.player} size="400px" top="-25px" left="-100px" />
        </Box>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Settings ({bindings_cancel})', {
                  ' ': ' ',
                  bindings_cancel: getKeyDisplayName(bindings.cancel),
                })}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <PlayerButton
            tabIndex={0}
            aria-label={t('Settings')}
            clickSfx="PlayerDialogOpen"
            onClick={() => {
              setActivePanel('settings');
            }}
            style={{
              ...calculatePosition(135),
            }}
          >
            <Settings sx={{ width: '24px', height: '24px' }} />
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
                {t('Stances, Techniques, and Crafting Actions ({bindings_openTechniques})', {
                  bindings_openTechniques: getKeyDisplayName(bindings.openTechniques),
                })}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={stancesButton}>
            <PlayerButton
              tabIndex={0}
              aria-label={t('Stances, Techniques, and Crafting Actions')}
              sx={
                shouldHighlightStancesButton
                  ? {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        inset: '-12px',
                        border: '3px solid #ffe16b',
                        borderRadius: '50%',
                        boxShadow:
                          '0 0 10px 3px rgba(255, 215, 0, 0.95), inset 0 0 10px rgba(255, 215, 0, 0.5)',
                        pointerEvents: 'none',
                        animation: 'stanceQuestHighlight 1.5s ease-in-out infinite',
                      },
                      '@keyframes stanceQuestHighlight': {
                        '0%, 100%': { opacity: 0.65, transform: 'scale(0.88)' },
                        '50%': { opacity: 1, transform: 'scale(1.12)' },
                      },
                      '@media (prefers-reduced-motion: reduce)': {
                        '&::after': { animation: 'none', opacity: 1 },
                      },
                    }
                  : undefined
              }
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setActivePanel('techniques');
                dispatch(advanceTutorial(stancesButton));
              }}
              style={{
                ...calculatePosition(-45),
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
                <LocalLibrary sx={{ width: '24px', height: '24px' }} />
              </Badge>
            </PlayerButton>
          </TutorialWrapper>
        </GameTooltip>

        {soulWorldTarget !== null && (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {player.player.realm === 'pillarCreation'
                    ? t('Enter Soul Pillar ({bindings_openSoulWorld})', {
                        bindings_openSoulWorld: getKeyDisplayName(bindings.openSoulWorld),
                      })
                    : t('Enter Soul World ({bindings_openSoulWorld})', {
                        bindings_openSoulWorld: getKeyDisplayName(bindings.openSoulWorld),
                      })}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <PlayerButton
              tabIndex={0}
              aria-label={
                player.player.realm === 'pillarCreation'
                  ? t('Enter Soul Pillar')
                  : t('Enter Soul World')
              }
              disabled={!soulWorldEnabled}
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                dispatch(
                  navigateWithReturn({
                    target: soulWorldTarget,
                    from: baseScreen,
                  }),
                );
              }}
              style={{
                ...calculatePosition(-10),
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
                      opacity: hasIncursionNotification ? undefined : 0,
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
                <Public sx={{ width: '24px', height: '24px' }} />
              </Badge>
            </PlayerButton>
          </GameTooltip>
        )}

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Quests, Recipes, and Reputations ({bindings_openQuests})', {
                  ' ': ' ',
                  bindings_openQuests: getKeyDisplayName(bindings.openQuests),
                })}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={questButton}>
            <PlayerButton
              tabIndex={0}
              aria-label={t('Quests and Recipes')}
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setActivePanel('quests');
                dispatch(advanceTutorial(questButton));
              }}
              style={{
                ...calculatePosition(-90),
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
                <AutoStories sx={{ width: '24px', height: '24px' }} />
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
                {t('Spatial Ring ({bindings_openInventory})', {
                  ' ': ' ',
                  bindings_openInventory: getKeyDisplayName(bindings.openInventory),
                })}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <TutorialWrapper elementId={inventoryButton}>
            <PlayerButton
              tabIndex={0}
              aria-label={t('Spatial Ring')}
              sx={
                shouldHighlightInventoryButton
                  ? [
                      questHighlightSx,
                      {
                        position: 'absolute',
                        '&::after': { inset: '-12px', borderRadius: '50%' },
                      },
                    ]
                  : undefined
              }
              clickSfx="PlayerDialogOpen"
              onClick={() => {
                setActivePanel('inventory');
                dispatch(advanceTutorial(inventoryButton));
              }}
              style={{
                ...calculatePosition(-135),
              }}
            >
              <DataSaverOffOutlined sx={{ width: '24px', height: '24px' }} />
            </PlayerButton>
          </TutorialWrapper>
        </GameTooltip>

        <Box
          sx={{
            position: 'absolute',
            left: '210px',
            bottom: '35px',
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
                  {t('Current Date')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(dateScrollImg)})`,
              }}
              sx={{
                px: 2,
                display: 'flex',
                position: 'relative',
                backgroundSize: '240px 40px',
                backgroundPosition: 'center',
                overflow: 'visible',
                minWidth: '240px',
                minHeight: '40px',
                alignItems: 'center',
                zIndex: 2,
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  ml: 0.5,
                  whiteSpace: 'nowrap',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {yearTextIndex === -1 ? (
                  dateText
                ) : (
                  <>
                    {dateText.slice(0, yearTextIndex)}
                    <Box
                      component="span"
                      sx={{
                        color: yearElementColor,
                      }}
                    >
                      {yearText}
                    </Box>
                    {dateText.slice(yearTextIndex + yearText.length)}
                  </>
                )}
              </Typography>
            </Box>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            position: 'absolute',
            left: '190px',
            bottom: '0px',
            display: 'flex',
            flexDirection: 'column',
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
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t('Qi', undefined, 'qi')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <QiBar currentQi={player.player.qi} maxQi={maxQi} width="325px" height="20px" />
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
                  width="325px"
                  height="22px"
                />
              </GameTooltip>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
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
                          {t('{computed_value}/{maxDroplets}', {
                            computed_value: player.player.qiDroplets ?? 0,
                            maxDroplets: maxDroplets,
                          })}
                        </Typography>
                      </Box>
                    </Box>
                  </GameTooltip>
                )}
              </Box>
              <Box
                id="buffs"
                sx={{
                  display: 'flex',
                  minHeight: '18px',
                  mb: '3px',
                  pl: '5px',
                  flexGrow: 1,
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
                        {t('Spirit Stones')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      mb: '-3px',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Diamond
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
                        aria-label={t('Spirit Stones')}
                        sx={{
                          color: 'white',
                          ml: 0.5,
                          mr: 2,
                          fontWeight: 600,
                          lineHeight: '15px',
                          fontSize: '90%',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {formatNumber(inventory.money)}
                      </Typography>
                    </Box>
                  </Box>
                </GameTooltip>
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t('Sect Favour')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      mb: '-3px',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Sell
                      sx={{
                        color: 'gold',
                        strokeWidth: '1.5px',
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
                        aria-label={t('Sect Favour')}
                        sx={{
                          color: 'white',
                          ml: 0.5,
                          mr: 2,
                          fontWeight: 600,
                          lineHeight: '15px',
                          fontSize: '90%',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {formatNumber(inventory.favour)}
                      </Typography>
                    </Box>
                  </Box>
                </GameTooltip>
                <Box
                  sx={{
                    position: 'relative',
                  }}
                >
                  <Box
                    role="status"
                    aria-label={t('Meditation Buffs')}
                    sx={{
                      position: 'absolute',
                      display: 'flex',
                      bottom: 0,
                    }}
                  >
                    {combatState.buffs.map((e, i) => (
                      <BuffIcon
                        key={e.uniqueId ?? `${e.name}-${i}`}
                        buff={e}
                        entity={getCombatTooltipEntity}
                        size={35}
                        mr="3px"
                      />
                    ))}
                  </Box>
                </Box>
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
                {t('Calendar ({bindings_openCalendar})', {
                  ' ': ' ',
                  bindings_openCalendar: getKeyDisplayName(bindings.openCalendar),
                })}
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
                setActivePanel('calendar');
              }}
              sx={{
                zIndex: 3,
              }}
              style={{
                ...calculatePosition(23),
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
                <CalendarMonth sx={{ width: '24px', height: '24px' }} />
              </Badge>
            </PlayerButton>
          </TutorialWrapper>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {[player.player.forename, player.player.surname].filter(Boolean).join(' ')}
                </Typography>
                <Typography>
                  {t(
                    `${realmToName[player.player.realm]} (${realmToTier[player.player.realm]}) ${player.player.realmProgress}`,
                  )}
                </Typography>
              </Box>
            </GameTooltipBox>
          )}
        >
          <GameBadge
            sx={{
              position: 'absolute',
              bottom: '0px',
              right: 0,
              px: 1,
              pl: 4,
              borderTopRightRadius: '20px',
              borderBottomRightRadius: '20px',
              userSelect: 'none',
              transform: 'translate3d(70%, 0, 0)',
            }}
          >
            <Typography
              sx={{
                fontSize: '85%',
                fontWeight: 600,
              }}
            >
              {t(`${realmToTier[player.player.realm]} ${player.player.realmProgress}`)}
            </Typography>
          </GameBadge>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Character ({bindings_openCharacterStats})', {
                  bindings_openCharacterStats: getKeyDisplayName(bindings.openCharacterStats),
                })}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <PlayerButton
            tabIndex={0}
            aria-label={t('Character')}
            clickSfx="PlayerDialogOpen"
            onClick={() => {
              setActivePanel('stats');
            }}
            style={{
              ...calculatePosition(44),
            }}
          >
            <AccountCircle sx={{ width: '24px', height: '24px' }} />
          </PlayerButton>
        </GameTooltip>

        {partyMembers.map((member, index) => {
          const memberCharacter = characterMap[member.character];
          if (!memberCharacter) return null;
          const memberData = characters.characterData[member.character];
          const memberRelDef = memberData
            ? (memberCharacter.followInteraction ??
              getCurrentRelDef(memberCharacter, memberData)?.followCharacter)
            : undefined;
          if (!memberRelDef) return null;
          const memberActive = activeMembers.some(
            (active) => active.character === member.character,
          );
          const memberPermanent = isPermanentFollow(memberRelDef.duration);
          const memberVisuals = getCharacterVisuals(memberCharacter, flags);
          const companionAngle = (145 + index * 42) * (Math.PI / 180);
          const companionX = Math.round(75 * Math.cos(companionAngle) + 100);
          const companionY = Math.round(75 * Math.sin(companionAngle) + 100);
          // Active companions can be demoted only when at least one other
          // party member is waiting in the inactive section; otherwise the
          // party would lose every active aid at once.
          const memberDismissible =
            memberActive &&
            !ignoresCompanionLimit(member.character) &&
            partyMembers.length > activeMembers.length;

          return (
            <GameTooltip
              key={member.character}
              provider={() => (
                <>
                  <GameTooltipBox>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {memberPermanent
                          ? t(
                              '{followingCharacter_displayName} is at your side and will follow you until dismissed.',
                              {
                                followingCharacter_displayName:
                                  memberCharacter.displayName ?? memberCharacter.name,
                              },
                            )
                          : t(
                              '{followingCharacter_displayName} is following you for the next {followingMonths} {conditional_value}.',
                              {
                                followingCharacter_displayName:
                                  memberCharacter.displayName ?? memberCharacter.name,
                                followingMonths: member.remainingMonths,
                                conditional_value: member.remainingMonths > 1 ? 'months' : 'month',
                              },
                            )}
                      </Typography>
                      <Typography
                        sx={{
                          color: memberActive ? undefined : 'warning.main',
                          fontSize: '120%',
                        }}
                      >
                        {memberActive
                          ? parseTooltipLine(
                              t(` You gain <name>{character}'s aid</name> in combat.`, {
                                character: t(memberCharacter.displayName ?? memberCharacter.name),
                              }),
                            )
                          : t('Inactive. Select this portrait to make this companion active.')}
                      </Typography>
                      {memberActive && memberDismissible && (
                        <Typography
                          sx={{
                            fontSize: '120%',
                          }}
                        >
                          {t('Select this portrait to make this companion inactive.')}
                        </Typography>
                      )}
                      {memberActive && memberRelDef.craftingBuff && (
                        <Typography
                          sx={{
                            fontSize: '120%',
                          }}
                        >
                          {parseTooltipLine(
                            t(` You gain <name>{character}'s assistance</name> in crafting.`, {
                              character: t(memberCharacter.displayName ?? memberCharacter.name),
                            }),
                          )}
                        </Typography>
                      )}
                      {isExpeditionRoleVisible(memberRelDef.expeditionRole, flags) && (
                        <Typography
                          sx={{
                            fontSize: '120%',
                          }}
                        >
                          {parseTooltipLine(
                            t(
                              'They will join your expedition team as a <loc>{role}</loc> <b><{rarityName}>({rarity})</{rarityName}></b>.',
                              {
                                role: t(rolesToName[memberRelDef.expeditionRole.role], {}, 'roles'),
                                rarityName: memberRelDef.expeditionRole.rarity,
                                rarity: rarityToTier[memberRelDef.expeditionRole.rarity],
                              },
                            ),
                          )}
                        </Typography>
                      )}
                    </Box>
                  </GameTooltipBox>
                  {memberActive && (
                    <BuffTooltip
                      buff={{
                        ...memberRelDef.buff,
                        name: t("{followingCharacter_displayName}'s Aid", {
                          followingCharacter_displayName:
                            memberCharacter.displayName ?? memberCharacter.name,
                        }),
                        icon: memberVisuals.portrait,
                        ...(memberPermanent
                          ? {}
                          : {
                              canStack: true,
                              stacks: member.remainingMonths,
                              stacksAreMonths: true,
                            }),
                      }}
                      entity={getPlayerCombatEntity()}
                      isAux
                      kindLabel={memberRelDef.craftingBuff ? t('Combat Buff') : undefined}
                    />
                  )}
                  {memberActive && memberRelDef.craftingBuff && (
                    <CraftingBuffTooltip
                      buff={{
                        ...memberRelDef.craftingBuff,
                        name: t("{followingCharacter_displayName}'s assistance", {
                          followingCharacter_displayName:
                            memberCharacter.displayName ?? memberCharacter.name,
                        }),
                        icon: memberVisuals.portrait,
                        ...(memberPermanent
                          ? {}
                          : {
                              canStack: true,
                              stacks: member.remainingMonths,
                              stacksAreMonths: true,
                            }),
                      }}
                      entity={getPlayerCraftingEntity()}
                      recipe={defaultRecipeStats}
                      progressState={defaultProgressState}
                      isAux
                      kindLabel={t('Crafting Buff')}
                    />
                  )}
                </>
              )}
            >
              <Box
                role={memberActive && !memberDismissible ? undefined : 'button'}
                tabIndex={memberActive && !memberDismissible ? undefined : 0}
                aria-label={
                  memberActive
                    ? memberDismissible
                      ? t('Make {characterName} an inactive companion', {
                          characterName: memberCharacter.displayName ?? memberCharacter.name,
                        })
                      : undefined
                    : t('Make {characterName} an active companion', {
                        characterName: memberCharacter.displayName ?? memberCharacter.name,
                      })
                }
                onClick={
                  memberActive
                    ? memberDismissible
                      ? () =>
                          dispatch(
                            demotePartyMember(member.character, companionProgression.capacity),
                          )
                      : undefined
                    : () =>
                        dispatch(
                          activatePartyMember(member.character, companionProgression.capacity),
                        )
                }
                onKeyDown={
                  memberActive && !memberDismissible
                    ? undefined
                    : (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          if (memberActive) {
                            dispatch(
                              demotePartyMember(member.character, companionProgression.capacity),
                            );
                          } else {
                            dispatch(
                              activatePartyMember(member.character, companionProgression.capacity),
                            );
                          }
                        }
                      }
                }
                id={index === 0 ? 'followingCharacter' : undefined}
                style={{
                  cursor: memberDismissible || !memberActive ? 'pointer' : 'default',
                  top: `${companionY}px`,
                  left: `${companionX}px`,
                }}
                sx={{
                  position: 'absolute',
                  width: '50px',
                  height: '50px',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <Box
                    style={{
                      border: `5px outset ${memberActive ? 'gold' : '#777'}`,
                      filter: memberActive ? undefined : 'grayscale(1)',
                      opacity: memberActive ? 1 : 0.65,
                    }}
                    sx={{
                      position: 'relative',
                      pointerEvents: 'all',
                      overflow: 'hidden',
                      borderRadius: '50%',
                      background: 'rgb(30,30,30)',
                      width: '50px',
                      height: '50px',
                    }}
                  >
                    <Box
                      aria-hidden="true"
                      component="img"
                      src={memberVisuals.portrait}
                      sx={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                      }}
                    />
                  </Box>
                  <Box
                    style={{
                      border: `2px outset ${memberActive ? 'gold' : '#777'}`,
                    }}
                    sx={{
                      position: 'absolute',
                      right: '-5px',
                      bottom: '-5px',
                      width: '25px',
                      height: '25px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      background: 'rgb(30,30,30)',
                      borderRadius: '50%',
                    }}
                  >
                    <Typography sx={{ color: 'white', textAlign: 'center', mb: '-3px' }}>
                      {memberPermanent ? '∞' : member.remainingMonths}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </GameTooltip>
          );
        })}
      </Box>
      <ModUISlot name="player-ui" element={elementRef.current} />
      {activePanel === 'stats' && (
        <GameDialog
          id="player-character-stats"
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => setActivePanel(undefined)}
          width="xl"
          showBackdrop
          removePad
          height="90vh"
          title={t('Character')}
        >
          <StatisticsComponent />
        </GameDialog>
      )}
      {activePanel === 'calendar' && !calendarAccessBlocked && (
        <GameDialog
          id="player-calendar"
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => setActivePanel(undefined)}
          width="lg"
          showBackdrop
          removePad
          height="90vh"
          title={t('Calendar')}
        >
          <CalendarComponent />
        </GameDialog>
      )}
      {showQuests && (
        <GameDialog
          id="player-journal"
          key={activePanel}
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => setActivePanel(undefined)}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeQuestsDialog}
          title={t('Journal')}
        >
          <JournalComponent
            initialTab={activePanel === 'worldEvents' ? 'events' : 'quests'}
            onEventSelect={handleJournalEventSelect}
            onReputationSelect={
              onWorldMapLocationSelect ? handleJournalReputationSelect : undefined
            }
          />
        </GameDialog>
      )}
      {activePanel === 'inventory' && (
        <GameDialog
          id="player-inventory"
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => setActivePanel(undefined)}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeInventoryDialog}
          minWidth="1200px"
          title={t('Spatial Ring')}
        >
          <InventoryDialogContent context="player" />
        </GameDialog>
      )}
      {activePanel === 'techniques' && (
        <GameDialog
          id="player-techniques"
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => {
            setActivePanel(undefined);
            if (player.numStancesSeen < totalStances) {
              dispatch(updateStanceNumSeen(totalStances));
            }
          }}
          width="lg"
          showBackdrop
          removePad
          closeElementId={closeStancesDialog}
          title={t('Techniques', undefined, 'itemKindPlural')}
        >
          <TechniquesComponent
            highlightBattleArtsPreparationStep={shouldHighlightBattleArts}
            highlightFestivalMixedStanceStep={
              activeFestivalTrainingStep === festivalTrainingMixedStanceStep
            }
            highlightFestivalTechniqueMasteryStep={
              activeFestivalTrainingStep === festivalTrainingTechniqueMasteryStep
            }
            highlightFestivalCraftingMasteryStep={
              activeFestivalTrainingStep === festivalTrainingCraftingMasteryStep
            }
          />
        </GameDialog>
      )}
      {activePanel === 'settings' && (
        <GameDialog
          id="player-settings"
          keybindingPriority={playerPanelKeybindingPriority}
          onClose={() => setActivePanel(undefined)}
          width="sm"
          height="90vh"
          showBackdrop
          title={t('Settings')}
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}
    </>
  );
};

export default React.memo(PlayerComponent);
