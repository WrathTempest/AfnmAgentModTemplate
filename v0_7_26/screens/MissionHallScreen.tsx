import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { Box, Tab, Typography, useTheme } from '@mui/material';

import { Diamond, Sell } from '@mui/icons-material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { getIconStroke } from '../util/getIconStroke';
import background from '../assets/screens/mission/background.png';
import { CraftingMissionCard, CraftingMissionQuestCard } from './CraftingMissionCards';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';
import { GameDialog } from '../components/game/GameDialog';
import { QuestBoardFooter, QuestBoardLayout, QuestBoardList } from '../components/game/QuestBoard';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { VfxContext } from '../components/contexts/vfx/vfxContext';
import { GameButton } from '../components/mui/GameButton';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { locationMap } from '../data/locations/locations';
import { questMap } from '../data/quests/quests';
import { QuestCard } from '../components/game/QuestCard';
import { QuestAbandonAction } from '../components/game/QuestAbandonAction';
import { QuestStepList } from '../components/game/QuestStepList';
import {
  acceptMissionButton,
  closeMissionScreen,
  completeMissionItem,
  ratascarMission,
} from '../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../store';
import { startEvent } from '../store/slices/event/eventSlice';
import { updateBuildingState } from '../store/slices/locationSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { removeMoney } from '../store/slices/inventorySlice';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import {
  addQuest,
  createMissionHallRewardEvent,
  getQuestCurrentStep,
  removeQuest,
} from '../store/slices/questSlice';
import { navigate } from '../store/slices/screenSlice';
import { CraftingMission, MissionBuildingState, SectMission } from '../types/location';
import { Quest, QuestProgressState, QuestReward } from '../types/quest';
import { formatNumber } from '../util/formatNumber';
import { acceptMissionRequest, isMissionAcceptTutorialStep } from './acceptMissionRequest';
import { getUnacceptedQuestBoardEntries } from '../util/questBoardUtils';
import { getQuestMonthsRemaining } from '../util/questDeadline';
import { getQuestRewards } from '../util/getQuestRewards';
import { getFullItem } from '../util/getFullItem';
import { getGuidanceMissionOffer, acceptGuidanceQuest } from './discipleGuidance/guidanceMission';
import {
  innerToCorePromotionRule,
  monthsUntilSectPromotion,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
} from '../data/sect/sectPromotionSchedule';
import type { QuestBoardStatus } from '../util/questBoardUtils';
import { eighthMountainUnlocked } from '../data/flags/unlockFlags';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import { SectRankLabel } from '../components/game/SectRankLabel';
import { realms } from '../types/realm';

interface PromotionBarProps {
  points: number;
  promotionName: string;
  monthsRemaining: number;
}

const PromotionBar: React.FC<PromotionBarProps> = ({ points, promotionName, monthsRemaining }) => {
  const fill = Math.min(100, Math.max(0, (points / SECT_PROMOTION_REQUIRED_MISSION_POINTS) * 100));

  return (
    <>
      <Box
        role="progressbar"
        aria-label={promotionName}
        aria-valuemin={0}
        aria-valuemax={SECT_PROMOTION_REQUIRED_MISSION_POINTS}
        aria-valuenow={Math.min(Math.max(0, points), SECT_PROMOTION_REQUIRED_MISSION_POINTS)}
        sx={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: 18,
          zIndex: 0,
          pointerEvents: 'none',
          bgcolor: 'background.default',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            background: (theme) =>
              `linear-gradient(90deg, ${theme.palette.secondary.dark}, ${theme.palette.secondary.main}, ${theme.palette.secondary.light})`,
            transition: 'height 0.5s ease-out',
          }}
          style={{
            height: `${fill}%`,
          }}
        />
      </Box>
      <Typography
        sx={{
          position: 'absolute',
          top: 4,
          left: (theme) => theme.spacing(8),
          zIndex: 2,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {promotionName} ·{' '}
        {monthsRemaining === 0
          ? t('This month')
          : t('{count} [[{count} | 1 : month | months]]', {
              count: monthsRemaining,
            })}
      </Typography>
    </>
  );
};

interface MissionQuestCardProps {
  quest: QuestProgressState;
}

type ItemQuestReward = Extract<QuestReward, { kind: 'item' }>;

const getItemRewards = (quest: Quest, flags: Record<string, number>): ItemQuestReward[] =>
  getQuestRewards(quest, flags).filter(
    (reward): reward is ItemQuestReward => reward.kind === 'item',
  );

const MissionItemReward: React.FC<{ reward: ItemQuestReward }> = ({ reward }) => {
  const item = getFullItem(reward.item);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mt: 1,
      }}
    >
      <Box
        component="img"
        src={item.icon}
        alt={item.name}
        sx={{ width: 32, height: 32, objectFit: 'contain' }}
      />
      <Typography
        sx={{
          fontSize: '110%',
          ml: 1,
        }}
      >
        {reward.amount === 1
          ? t('1 {item}', { item: item.displayName ?? item.name })
          : `${t(item.displayName ?? item.name)} ${t('x{amount}', { amount: reward.amount })}`}
      </Typography>
    </Box>
  );
};

const MissionItemRewards: React.FC<{ rewards: ItemQuestReward[] }> = ({ rewards }) => (
  <>
    {rewards.map((reward, index) => (
      <MissionItemReward key={`${reward.item.name}-${index}`} reward={reward} />
    ))}
  </>
);

const MissionQuestCard: React.FC<MissionQuestCardProps> = (props) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const [clicked, setClicked] = useState<boolean>(false);

  const player = useSelector((state: RootState) => state.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const sect = useSelector((state: RootState) => state.sect);

  const { flags } = useGameFlags();

  const step = getQuestCurrentStep(props.quest, flags);
  const readyToComplete = step.kind === 'missionHall';
  const guidanceDisciple = props.quest.guidance
    ? sect.disciples.find((entry) => entry.id === props.quest.guidance?.discipleId)
    : undefined;

  const quest: Quest = questMap[props.quest.name];
  const monthsRemaining = getQuestMonthsRemaining(props.quest, calendar, step.kind);
  const itemRewards = getItemRewards(quest, flags);

  const rewards = (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Sell
            sx={{
              color: 'gold',
              strokeWidth: '1.5px',
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
        </Box>
        <Typography
          sx={{
            color: 'secondary.main',
            fontSize: '150%',
            fontWeight: 600,
            ml: 1,
          }}
        >
          {formatNumber(quest.rewards.find((reward) => reward.kind === 'favour')?.amount ?? 0)}
        </Typography>
      </Box>
      {itemRewards[0] && <MissionItemReward reward={itemRewards[0]} />}
    </Box>
  );

  return (
    <Box>
      <TutorialWrapper elementId={completeMissionItem}>
        <QuestCard
          title={
            guidanceDisciple
              ? `${guidanceDisciple.forename} ${guidanceDisciple.surname}: ${t(quest.displayName ?? props.quest.name)}`
              : t(quest.displayName ?? props.quest.name)
          }
          quest={quest}
          artworkImage={
            guidanceDisciple ? sectDiscipleVisuals[guidanceDisciple.visualId].portrait : undefined
          }
          rewards={rewards}
          onClick={() => {
            setClicked(true);
            playSfx('ChangeTab');
          }}
          onMouseEnter={() => playSfx('Hover')}
          accepted={true}
          statusText={
            readyToComplete
              ? t('Completable')
              : monthsRemaining !== undefined
                ? t('{count} [[{count} | 1 : month | months]] remaining', {
                    count: monthsRemaining,
                  })
                : t('Accepted')
          }
          statusColor={readyToComplete ? theme.palette.success.main : theme.palette.warning.main}
          showGlowBorder={readyToComplete}
        />
      </TutorialWrapper>
      {clicked && (
        <GameDialog
          id="mission-hall-quest-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="md"
          height="70vh"
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                mt: 5,
                fontSize: '200%',
                fontWeight: 600,
                textAlign: 'center',
              }}
            >
              {t(quest.displayName ?? props.quest.name)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  overflowY: 'auto',
                }}
              >
                <Typography
                  sx={{
                    mt: 3,
                    fontSize: '120%',
                    textAlign: 'center',
                  }}
                >
                  {t(quest.description)}
                </Typography>
                {monthsRemaining !== undefined && (
                  <Typography
                    sx={{
                      mt: 2,
                      fontSize: '110%',
                      textAlign: 'center',
                      color: 'warning.main',
                    }}
                  >
                    {t('Time remaining: {count} [[{count} | 1 : month | months]]', {
                      count: monthsRemaining,
                    })}
                  </Typography>
                )}
                <Box
                  sx={{
                    mt: 3,
                    px: 2,
                  }}
                >
                  <QuestStepList steps={quest.steps} previewMode />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: 3,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                    }}
                  >
                    {t('Reward:')}
                  </Typography>
                  <Box
                    sx={{
                      ml: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Sell
                      sx={{
                        color: 'gold',
                        strokeWidth: '1.5px',
                      }}
                      style={{
                        stroke: getIconStroke(theme),
                      }}
                    />
                  </Box>
                  <Typography
                    sx={{
                      color: 'secondary.main',
                      fontSize: '150%',
                      fontWeight: 600,
                      ml: 1,
                    }}
                  >
                    {formatNumber(quest.rewards[0].amount)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '150%',
                      ml: 1,
                    }}
                  >
                    {t('Sect Favour')}
                  </Typography>
                </Box>
                <MissionItemRewards rewards={itemRewards} />
              </Box>
            </Box>
            {readyToComplete && (
              <Box
                role="button"
                tabIndex={0}
                onClick={() => {
                  const event = createMissionHallRewardEvent([props.quest], flags);
                  if (event) {
                    const started = dispatch(
                      startEvent({
                        player: player.player,
                        gameEvent: event,
                      }),
                    );
                    if (!started) {
                      return;
                    }
                  }
                  dispatch(removeQuest(props.quest.name));
                }}
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 5,
                }}
              >
                <GameButton>{t('Complete')}</GameButton>
              </Box>
            )}
            <QuestAbandonAction
              questProgress={props.quest}
              buttonSx={{ mt: 3 }}
              onAbandon={() => setClicked(false)}
            />
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

interface MissionCardProps {
  mission: SectMission;
  status: QuestBoardStatus;
}

const MissionCard: React.FC<MissionCardProps> = (props) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const [clicked, setClicked] = useState<boolean>(false);
  const locationName = useSelector((state: RootState) => state.location.current);
  const locationState = useSelector((state: RootState) => state.location);
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const questProgress = useSelector((state: RootState) =>
    state.quests.quests.find((progress) => progress.name === props.mission.quest),
  );
  const { flags } = useGameFlags();
  const guidanceDisciple = useSelector((state: RootState) =>
    state.sect.disciples.find((entry) => entry.id === props.mission.discipleId),
  );

  const location = locationMap[locationName];
  // The persisted location entry may be missing entirely (e.g. an older
  // save that was written before the player had ever visited the sect's
  // mission hall, a shallow-copied entry from another slice, or a mod that
  // touched the location slice without the field). Seed a default state so
  // the read below does not crash with "Cannot read properties of
  // undefined (reading 'buildingState')".
  const locationBuilding: MissionBuildingState = (locationState.locations[location.name]
    ?.buildingState?.['mission'] as MissionBuildingState) ?? {
    kind: 'mission',
    missions: [],
    accepted: [],
  };
  // While the mission-hall tutorial is walking the player through the
  // "click the card" or "click the Accept button" step, the Ctrl+Click
  // shortcut must be disabled. Otherwise the shortcut would accept the
  // mission without opening the dialog and advance the tutorial past the
  // Accept-button step the player has not actually performed, leaving the
  // player with no tutorial pointer on this screen and effectively
  // softlocked. We fall through to the regular-click handler instead, which
  // opens the dialog and advances the tutorial step the player is meant
  // to complete.
  const ctrlClickBlockedByTutorial = isMissionAcceptTutorialStep(tutorial);

  const quest: Quest = questMap[props.mission.quest];
  const reward = quest?.rewards?.find((e) => e.kind === 'favour')!;
  const deadlineMonths = props.mission.missionType ? 3 : undefined;
  const itemRewards = getItemRewards(quest, flags);

  const rewards = (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Sell
            sx={{
              color: 'gold',
              strokeWidth: '1.5px',
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
        </Box>
        <Typography
          sx={{
            color: 'secondary.main',
            fontSize: '150%',
            fontWeight: 600,
            ml: 1,
          }}
        >
          {formatNumber(reward?.amount ?? 0)}
        </Typography>
      </Box>
      {itemRewards[0] && <MissionItemReward reward={itemRewards[0]} />}
    </Box>
  );

  return (
    <Box>
      <TutorialWrapper
        elementId={ratascarMission}
        enabled={props.mission.quest.includes('Ratascar')}
      >
        <Box>
          <QuestCard
            title={
              guidanceDisciple
                ? `${guidanceDisciple.forename} ${guidanceDisciple.surname}: ${t(quest?.displayName ?? props.mission.quest)}`
                : t(quest?.displayName ?? props.mission.quest)
            }
            quest={quest}
            artworkImage={
              guidanceDisciple ? sectDiscipleVisuals[guidanceDisciple.visualId].portrait : undefined
            }
            rewards={rewards}
            onClickWithEvent={(event) => {
              // Ctrl+Click on an unaccepted mission accepts it directly,
              // mirroring the market's Ctrl+Click "Buy" behaviour. A regular
              // click still opens the detail dialog. While the mission-hall
              // tutorial is on the "click the card" or "click the Accept
              // button" step the shortcut is disabled so the player has to
              // follow the tutorial flow and cannot softlock themselves by
              // bypassing the dialog.
              if (event.ctrlKey && !props.status.accepted && !ctrlClickBlockedByTutorial) {
                dispatch(advanceTutorial(acceptMissionButton));
                acceptMissionRequest({
                  dispatch,
                  mission: props.mission,
                  quest,
                  locationName: location.name,
                  locationBuilding,
                  deadlineMonths,
                  playSfx,
                });
                return;
              }
              dispatch(advanceTutorial(ratascarMission));
              setClicked(true);
              playSfx('ChangeTab');
            }}
            onClick={() => {
              dispatch(advanceTutorial(ratascarMission));
              setClicked(true);
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
            accepted={props.status.accepted}
            statusText={
              props.status.completed
                ? t('Completed')
                : props.status.accepted
                  ? t('Accepted')
                  : undefined
            }
          />
        </Box>
      </TutorialWrapper>
      {clicked && (
        <GameDialog
          id="mission-hall-request-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="md"
          height="70vh"
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  overflowY: 'auto',
                }}
              >
                <Typography
                  sx={{
                    mt: 5,
                    fontSize: '200%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t(quest.displayName ?? quest.name)}
                </Typography>
                <Typography
                  sx={{
                    mt: 3,
                    fontSize: '120%',
                    textAlign: 'center',
                  }}
                >
                  {t(quest.description)}
                </Typography>
                {deadlineMonths !== undefined && (
                  <Typography
                    sx={{
                      mt: 2,
                      fontSize: '110%',
                      textAlign: 'center',
                      color: 'warning.main',
                    }}
                  >
                    {t(
                      'This mission expires in {count} [[{count} | 1 : month | months]] after acceptance.',
                      {
                        count: deadlineMonths,
                      },
                    )}
                  </Typography>
                )}
                <Box
                  sx={{
                    mt: 3,
                    px: 2,
                  }}
                >
                  <QuestStepList steps={quest.steps} previewMode />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: 3,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                    }}
                  >
                    {t('Reward:')}
                  </Typography>
                  <Box
                    sx={{
                      ml: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Sell
                      sx={{
                        color: 'gold',
                        strokeWidth: '1.5px',
                      }}
                      style={{
                        stroke: getIconStroke(theme),
                      }}
                    />
                  </Box>
                  <Typography
                    sx={{
                      color: 'secondary.main',
                      fontSize: '150%',
                      fontWeight: 600,
                      ml: 1,
                    }}
                  >
                    {formatNumber(reward?.amount)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '150%',
                      ml: 1,
                    }}
                  >
                    {t('Sect Favour')}
                  </Typography>
                </Box>
                <MissionItemRewards rewards={itemRewards} />
              </Box>
            </Box>
            {!props.status.accepted && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 5,
                }}
              >
                <TutorialWrapper elementId={acceptMissionButton}>
                  <GameButton
                    onClick={() => {
                      dispatch(advanceTutorial(acceptMissionButton));
                      setClicked(false);
                      acceptMissionRequest({
                        dispatch,
                        mission: props.mission,
                        quest,
                        locationName: location.name,
                        locationBuilding,
                        deadlineMonths,
                        playSfx,
                      });
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '200%',
                      }}
                    >
                      {t('Accept')}
                    </Typography>
                  </GameButton>
                </TutorialWrapper>
              </Box>
            )}
            <QuestAbandonAction
              questProgress={questProgress}
              buttonSx={{ mt: 3 }}
              onAbandon={() => setClicked(false)}
            />
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
export const MissionHallScreen: React.FC = () => {
  const theme = useTheme();
  const accessibilityMode = useContext(VfxContext).accessibilityMode;
  const location = useSelector((state: RootState) => state.location);
  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const sectRank = useSelector((state: RootState) => state.sect.rank);
  const recipes = useSelector((state: RootState) => state.inventory.recipes);
  const currentMoney = useSelector((state: RootState) => state.inventory.money);
  const sect = useSelector((state: RootState) => state.sect);
  const playerState = useSelector((state: RootState) => state.player);
  const { flags } = useGameFlags();
  const guidanceOffer = useMemo(
    () => getGuidanceMissionOffer({ sect, player: playerState, calendar, location }, flags),
    [sect, playerState, calendar, location, flags],
  );
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [selectedTab, setSelectedTab] = useState<'regular' | 'important' | 'crafting'>('regular');
  const craftingAvailable = Boolean(
    locationMap[location.current]?.buildings?.some(
      (building) => building.kind === 'mission' && building.offersCraftingMissions,
    ),
  );
  const isCraftingTab = selectedTab === 'crafting' && craftingAvailable;

  const cycleTabs = (direction: 1 | -1) => {
    const availableTabs: Array<'regular' | 'important' | 'crafting'> = craftingAvailable
      ? ['regular', 'crafting', 'important']
      : ['regular', 'important'];

    setSelectedTab((currentTab) => {
      const currentIndex = availableTabs.indexOf(currentTab);
      const nextIndex =
        currentIndex === -1
          ? direction === 1
            ? 0
            : availableTabs.length - 1
          : (currentIndex + direction + availableTabs.length) % availableTabs.length;
      return availableTabs[nextIndex];
    });
    playSfx('ChangeTab');
  };

  useKeybinding(
    1,
    accessibilityMode
      ? undefined
      : {
          Tab: () => cycleTabs(1),
          'Shift+Tab': () => cycleTabs(-1),
        },
  );

  useEffect(() => {
    const handleTabKeyDown = (event: KeyboardEvent) => {
      if (accessibilityMode) return;
      if (event.key !== 'Tab' || event.ctrlKey || event.altKey || event.metaKey) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      const dialog = target.closest('[role="dialog"]');
      if (dialog?.getAttribute('aria-labelledby') !== 'mission-hall-title') return;

      // The keybinding runs on key release, so prevent browser focus traversal here.
      event.preventDefault();
    };

    window.addEventListener('keydown', handleTabKeyDown, true);
    return () => window.removeEventListener('keydown', handleTabKeyDown, true);
  }, [accessibilityMode]);

  // The persisted location entry may be missing entirely (e.g. an older save
  // that was written before the player had ever visited the sect's mission
  // hall, a shallow-copied entry from another slice, or a mod that touched
  // the location slice without the field). Seed a default state so the read
  // below does not crash with "Cannot read properties of undefined (reading
  // 'buildingState')".
  const missions: MissionBuildingState = (location.locations[location.current]?.buildingState?.[
    'mission'
  ] as MissionBuildingState) ?? {
    kind: 'mission',
    missions: [],
    accepted: [],
  };

  const activeQuestNames = quests.quests.map((questProgress) => questProgress.name);
  const activeMissionQuests = quests.quests.filter((questProgress) => {
    const category = questMap[questProgress.name]?.category;
    return category === 'missionHall' || category === 'vaultMission';
  });
  const activeCraftingQuests = quests.quests.filter(
    (questProgress) => questMap[questProgress.name]?.category === 'craftingMission',
  );
  const craftingMissions = missions.craftingMissions ?? [];
  const acceptedCraftingNames = missions.craftingAccepted?.map((mission) => mission.quest) ?? [];
  const unacceptedCraftingMissions = getUnacceptedQuestBoardEntries(
    craftingMissions,
    activeQuestNames,
    acceptedCraftingNames,
  );
  const hasUnknownRecipe = (mission: CraftingMission) => {
    const recipeName = questMap[mission.quest]?.rewards?.find((reward) => reward.kind === 'item')
      ?.item?.name;
    return Boolean(recipeName) && !recipes.some((recipe) => recipe.name === recipeName);
  };
  const unknownRecipeMissions = unacceptedCraftingMissions.filter(hasUnknownRecipe);
  const craftingCost = (entries: readonly CraftingMission[]) =>
    entries.reduce((sum, mission) => sum + (questMap[mission.quest]?.cost ?? 0), 0);
  const totalUnacceptedCraftingCost = craftingCost(unacceptedCraftingMissions);
  const unknownRecipeCost = craftingCost(unknownRecipeMissions);
  const acceptedMissionNames = missions.accepted.map((mission) => mission.quest);
  const availableMissions = missions.missions.filter((mission) => questMap[mission.quest]);
  const importantMissions = [
    ...(guidanceOffer ? [guidanceOffer] : []),
    ...availableMissions.filter((mission) => mission.missionType),
  ];
  const regularMissions = availableMissions.filter((mission) => !mission.missionType);
  const activeImportantMissionQuests = activeMissionQuests.filter(
    (quest) => questMap[quest.name]?.category === 'vaultMission',
  );
  const activeRegularMissionQuests = activeMissionQuests.filter(
    (quest) => questMap[quest.name]?.category === 'missionHall',
  );
  const isImportantTab = selectedTab === 'important';
  const visibleMissions = isImportantTab ? importantMissions : regularMissions;
  const visibleActiveQuests = isImportantTab
    ? activeImportantMissionQuests
    : activeRegularMissionQuests;
  const unacceptedMissions = getUnacceptedQuestBoardEntries(
    visibleMissions,
    activeQuestNames,
    acceptedMissionNames,
  );
  const promotionRule =
    sectRank === 'outerDisciple'
      ? outerToInnerPromotionRule
      : sectRank === 'innerDisciple'
        ? innerToCorePromotionRule
        : undefined;

  const getRefreshMessage = () => {
    if (isImportantTab) {
      return (
        <Typography
          sx={{
            ml: 8,
          }}
        >
          {t('Vault missions refresh in {count} [[{count} | 1 : month | months]]', {
            count: 3 - ((calendar.month - 1) % 3),
          })}
        </Typography>
      );
    }
    return (
      <Typography
        sx={{
          ml: 8,
        }}
      >
        {t('Missions refresh in {count} [[{count} | 1 : day | days]]', {
          count: 31 - calendar.day,
        })}
      </Typography>
    );
  };
  const acceptMissions = (entries: readonly SectMission[]) => {
    const newAccepted = [...missions.accepted];
    for (const mission of entries) {
      if (mission.missionType === 'slipCombat') {
        dispatch(setFlag({ flag: eighthMountainUnlocked, value: 1 }));
      }
      if (mission.missionType === 'slipGuidance') {
        if (!dispatch(acceptGuidanceQuest(mission, 3))) continue;
      } else {
        dispatch(
          addQuest(mission.quest, {
            deadlineMonths: mission.missionType ? 3 : undefined,
          }),
        );
      }
      newAccepted.push(mission);
    }
    const newState = { ...missions, accepted: newAccepted };
    dispatch(
      updateBuildingState({
        location: location.current,
        building: 'mission',
        state: newState,
      }),
    );
    playSfx('Confirm');
  };

  // Quarterly vault offers include the current tier and the previous tier.
  const currentRankRealm = isImportantTab
    ? visibleMissions.reduce<SectMission | undefined>(
        (current, mission) =>
          !current || realms.indexOf(mission.realm) > realms.indexOf(current.realm)
            ? mission
            : current,
        undefined,
      )?.realm
    : undefined;
  const unacceptedCurrentRankMissions = currentRankRealm
    ? unacceptedMissions.filter(
        // Guidance follows the player's sect rank, not the disciple's realm.
        (mission) => mission.missionType === 'slipGuidance' || mission.realm === currentRankRealm,
      )
    : [];

  const craftingActionLabel = (label: string, cost: number) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <Typography
        sx={{
          fontSize: '80%',
        }}
      >
        {label}
      </Typography>
      {cost > 0 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Diamond
            sx={{
              color: 'inherit',
              strokeWidth: '1.5px',
              fontSize: '1em',
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              color: 'inherit',
              fontSize: '80%',
              fontWeight: 600,
              ml: 0.5,
            }}
          >
            {formatNumber(cost)}
          </Typography>
        </Box>
      )}
    </Box>
  );

  const acceptCraftingMissions = (entries: readonly CraftingMission[]) => {
    const cost = craftingCost(entries);
    if (!entries.length || cost > currentMoney) return;
    const newAccepted = [...(missions.craftingAccepted ?? [])];
    for (const mission of entries) {
      dispatch(addQuest(mission.quest));
      newAccepted.push(mission);
    }
    if (cost > 0) {
      dispatch(removeMoney(cost));
    }
    dispatch(
      updateBuildingState({
        location: location.current,
        building: 'mission',
        state: { ...missions, craftingAccepted: newAccepted },
      }),
    );
    playSfx('Confirm');
  };

  useDiscordPresence(
    isCraftingTab ? t('Browsing Crafting Requests') : t('Accepting Sect Missions'),
  );

  return (
    <QuestBoardLayout
      background={background}
      screenEffect="dust"
      dialogId="mission-hall"
      title={t('Sect Mission Hall')}
      onClose={() => dispatch(navigate('location'))}
      closeElementId={closeMissionScreen}
      stableScrollbarGutter
      header={
        <Box
          style={{ alignSelf: 'flex-start' }}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexShrink: 0,
            width: '100%',
            pt: 3,
            px: 3,
          }}
        >
          <ScrollableTabs
            value={selectedTab}
            onChange={(_event, value: 'regular' | 'important' | 'crafting') =>
              setSelectedTab(value)
            }
            textColor="inherit"
            indicatorColor="secondary"
          >
            <Tab value="regular" label={t('Sect Missions')} />
            {craftingAvailable && <Tab value="crafting" label={t('Crafting Missions')} />}
            <Tab value="important" label={t('Vault Mission')} />
          </ScrollableTabs>
        </Box>
      }
      decoration={
        promotionRule && (
          <PromotionBar
            points={flags[sectPromotionMissionPointsFlag(promotionRule)] ?? 0}
            promotionName={
              promotionRule.to === 'innerDisciple'
                ? t('Inner Disciple promotion')
                : t('Core Disciple promotion')
            }
            monthsRemaining={monthsUntilSectPromotion(calendar.year, calendar.month, promotionRule)}
          />
        )
      }
      footer={
        isCraftingTab ? (
          <QuestBoardFooter
            refreshMessage={
              <Typography
                sx={{
                  ml: 8,
                }}
              >
                {t('Missions refresh in {daysRemaining} [[{daysRemaining} | 1 : day | days]]', {
                  daysRemaining: 31 - calendar.day,
                })}
              </Typography>
            }
            onAcceptAll={() => acceptCraftingMissions(unacceptedCraftingMissions)}
            additionalActions={
              unknownRecipeMissions.length > 0 && (
                <GameButton
                  onClick={() => acceptCraftingMissions(unknownRecipeMissions)}
                  disabled={currentMoney < unknownRecipeCost}
                >
                  {craftingActionLabel(t('Accept Unknown Recipes'), unknownRecipeCost)}
                </GameButton>
              )
            }
            acceptAllDisabled={
              !unacceptedCraftingMissions.length || currentMoney < totalUnacceptedCraftingCost
            }
            trailingContent={<SectRankLabel variant="text" />}
          >
            {craftingActionLabel(t('Accept All'), totalUnacceptedCraftingCost)}
          </QuestBoardFooter>
        ) : (
          <QuestBoardFooter
            refreshMessage={getRefreshMessage()}
            onAcceptAll={() => acceptMissions(unacceptedMissions)}
            acceptAllDisabled={!unacceptedMissions.length}
            additionalActions={
              isImportantTab && (
                <GameButton
                  onClick={() => acceptMissions(unacceptedCurrentRankMissions)}
                  disabled={!unacceptedCurrentRankMissions.length}
                >
                  <Typography
                    sx={{
                      fontSize: '80%',
                    }}
                  >
                    {t('Accept Current Rank')}
                  </Typography>
                </GameButton>
              )
            }
            trailingContent={<SectRankLabel variant="text" />}
          >
            <Typography
              sx={{
                fontSize: '80%',
              }}
            >
              {t('Accept All')}
            </Typography>
          </QuestBoardFooter>
        )
      }
    >
      {isCraftingTab ? (
        <QuestBoardList
          activeQuests={activeCraftingQuests}
          entries={craftingMissions}
          acceptedQuestNames={acceptedCraftingNames}
          renderActiveQuest={(quest) => (
            <CraftingMissionQuestCard key={quest.name + 'quest'} quest={quest} />
          )}
          renderAvailableEntry={(mission, status) => (
            <CraftingMissionCard
              unknownRecipe={hasUnknownRecipe(mission)}
              key={mission.quest}
              mission={mission}
              status={status}
            />
          )}
        />
      ) : (
        <QuestBoardList
          activeQuests={visibleActiveQuests}
          entries={visibleMissions}
          acceptedQuestNames={acceptedMissionNames}
          renderActiveQuest={(quest) => (
            <MissionQuestCard key={quest.name + 'quest'} quest={quest} />
          )}
          renderAvailableEntry={(mission, status) => (
            <MissionCard key={mission.quest} mission={mission} status={status} />
          )}
        />
      )}
    </QuestBoardLayout>
  );
};
