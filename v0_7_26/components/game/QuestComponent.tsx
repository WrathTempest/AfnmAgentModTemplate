import { cssVariableStyle } from '../../util/inlineStyles';
import {
  Diamond,
  ExpandMoreOutlined,
  KeyboardArrowRightOutlined,
  PersonAdd,
  Sell,
} from '@mui/icons-material';
import { Box, Chip, IconButton, Typography, useTheme } from '@mui/material';
import { ReactElement, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { questMap } from '../../data/quests/quests';
import { questListFirstMissionEntry } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import {
  getQuestCurrentStepIndex,
  getQuestPrimaryStepProgress,
  getQuestsInJournalOrder,
  isQuestTrackable,
  clearFocusedQuest,
  setFocusedQuest,
  storeQuestSeenTo,
  storeQuestsSeenTo,
} from '../../store/slices/questSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { Quest, QuestProgressState, QuestReward } from '../../types/quest';
import { getFullItem } from '../../util/getFullItem';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useGameFlags } from '../hooks/useGameFlags';
import { GameButton } from '../mui/GameButton';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import ItemComponent from './ItemComponent';
import { QuestStepList } from './QuestStepList';
import { formatNumber } from '../../util/formatNumber';
import { guilds } from '../../data/guilds/guilds';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { createGrayCrosshatchPreset } from '../../util/crosshatchPatterns';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { buildingTypeToName } from '../../types/location';
import { GameTooltip } from '../tooltip/GameTooltip';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { getQuestMonthsRemaining } from '../../util/questDeadline';
import { getQuestRewards } from '../../util/getQuestRewards';
import { QuestAbandonAction } from './QuestAbandonAction';

export const QuestComponent: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const theme = useTheme();

  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const player = useSelector((state: RootState) => state.player.player);
  const playerState = getPlayerCombatEntity();
  const playerCraftingEntity = getPlayerCraftingEntity();
  const dispatch = useDispatch<AppDispatch>();

  const [sectCollapsed, setSectCollapsed] = useState<boolean>(false);
  const [realmCollapsed, setRealmCollapsed] = useState<boolean>(false);
  const [missionCollapsed, setMissionCollapsed] = useState<boolean>(false);
  const [vaultMissionCollapsed, setVaultMissionCollapsed] = useState<boolean>(false);
  const [requestCollapsed, setRequestCollapsed] = useState<boolean>(false);
  const [guildCollapsed, setGuildCollapsed] = useState<Set<string>>(new Set());

  const scrollRef = useRef<HTMLElement | undefined>(undefined);

  useLayoutEffect(() => {
    scrollRef.current?.scrollIntoView({});
  });

  const [selectedQuest, setSelectedQuest] = useState<QuestProgressState | undefined>(() =>
    quests.quests.find((quest) => quest.name === quests.focusedQuest),
  );
  const { flags } = useGameFlags();

  const unreadQuests = quests.quests.flatMap((progress) => {
    const quest = questMap[progress.name];
    if (!quest) return [];

    const stepIndex = getQuestCurrentStepIndex(progress, flags);
    return stepIndex > progress.seenUpTo ? [{ name: progress.name, stepIndex }] : [];
  });

  const createQuestList = (category: Quest['category'], guild?: string) => {
    return getQuestsInJournalOrder(quests.quests)
      .filter(
        (e) => {
          const quest = questMap[e.name];
          return quest?.category === category && (!guild || quest.guild === guild);
        },
      )
      .map((e, i) => {
        const currentStepIndex = getQuestCurrentStepIndex(e, flags);
        const quest = questMap[e.name];
        const currentStep = quest?.steps[currentStepIndex];
        const progress = getQuestPrimaryStepProgress(e, flags);
        const monthsRemaining =
          quest?.category === 'vaultMission'
            ? getQuestMonthsRemaining(e, calendar, currentStep?.kind)
            : undefined;

        return (
          <TutorialWrapper
            key={e.name}
            elementId={questListFirstMissionEntry}
            enabled={i === 0 && category === 'missionHall'}
          >
            <Box
              data-controller-quest
              role="button"
              tabIndex={0}
              onClick={() => {
                if (i === 0 && category === 'missionHall') {
                  dispatch(advanceTutorial(questListFirstMissionEntry));
                }
                setSelectedQuest(e);
                if (currentStepIndex > e.seenUpTo) {
                  dispatch(
                    storeQuestSeenTo({
                      name: e.name,
                      stepIndex: currentStepIndex,
                    }),
                  );
                }
                playSfx('Learn');
              }}
              onMouseEnter={() => playSfx('Hover')}
              style={cssVariableStyle({
                '--afnm-questcomponent-1-0':
                  selectedQuest?.name === e.name
                    ? `
                    radial-gradient(
                      ellipse at center,
                      rgba(250, 240, 220, 0.9) 0%,
                      rgba(235, 225, 200, 0.85) 30%,
                      rgba(220, 210, 180, 0.8) 50%,
                      rgba(205, 190, 160, 0.75) 100%
                    )
                  `
                    : `linear-gradient(90deg, rgba(240, 235, 220, 0.3) 0%, rgba(235, 225, 200, 0.2) 100%)`,
                '--afnm-questcomponent-1-1':
                  selectedQuest?.name === e.name
                    ? '1px solid #d4af37'
                    : '1px solid rgba(212, 175, 55, 0.2)',
                '--afnm-questcomponent-1-2': createGrayCrosshatchPreset('grayIconSubtle'),
                '--afnm-questcomponent-focus-background':
                  theme.palette.mode === 'dark' ? '#574624' : '#edd28b',
                '--afnm-questcomponent-focus-text':
                  theme.palette.mode === 'dark' ? '#fff0bc' : '#3a2a0a',
                boxShadow:
                  selectedQuest?.name === e.name
                    ? `
                    inset 0 1px 2px rgba(0, 0, 0, 0.1),
                    0 1px 3px rgba(0, 0, 0, 0.2)
                  `
                    : 'none',
              })}
              sx={{
                display: 'flex',
                ml: 5,
                mr: 2,
                mt: 1,
                py: 1,
                px: 3,
                cursor: 'pointer',
                background: 'var(--afnm-questcomponent-1-0)',
                border: 'var(--afnm-questcomponent-1-1)',
                borderRadius: '4px',
                position: 'relative',

                '&:hover': {
                  background: `
                  radial-gradient(
                    ellipse at center,
                    rgba(245, 235, 215, 0.8) 0%,
                    rgba(230, 220, 195, 0.75) 30%,
                    rgba(215, 205, 175, 0.7) 50%,
                    rgba(200, 185, 155, 0.65) 100%
                  )
                `,
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                },
                'html[data-controller-active="true"] &[data-controller-focus="true"]': {
                  background: 'var(--afnm-questcomponent-focus-background)',
                  '& > .MuiTypography-root:first-of-type': {
                    color: 'var(--afnm-questcomponent-focus-text) !important',
                    textShadow: 'none !important',
                  },
                },

                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: '0',
                  right: '0',
                  bottom: '0',
                  width: '40%',
                  background: 'var(--afnm-questcomponent-1-2)',
                  mask: `
                  linear-gradient(270deg,
                    black 0%,
                    black 30%,
                    rgba(0,0,0,0.6) 60%,
                    transparent 100%
                  )
                `,
                  WebkitMask: `
                  linear-gradient(270deg,
                    black 0%,
                    black 30%,
                    rgba(0,0,0,0.6) 60%,
                    transparent 100%
                  )
                `,
                  pointerEvents: 'none',
                  zIndex: 0,
                },

                '& > *': {
                  position: 'relative',
                  zIndex: 1,
                },
              }}
            >
              <Typography
                style={{
                  color:
                    selectedQuest?.name === e.name
                      ? theme.palette.mode === 'dark'
                        ? '#3d2f12ff'
                        : '#3a2a0a'
                      : theme.palette.mode === 'dark'
                        ? '#c9b896'
                        : '#2a1a0a',
                  textShadow:
                    selectedQuest?.name === e.name
                      ? theme.palette.mode === 'dark'
                        ? '0px 0px 1px rgba(255, 255, 255, 0.3)'
                        : '1px 1px 1px rgba(255, 255, 255, 0.5)'
                      : theme.palette.mode === 'dark'
                        ? '1px 1px 2px rgba(0, 0, 0, 0.8)'
                        : '1px 1px 1px rgba(255, 255, 255, 0.5)',
                  fontWeight: selectedQuest?.name === e.name ? 600 : 500,
                }}
                sx={{
                  flexGrow: 1,
                  fontSize: '120%',
                }}
              >
                {t(questMap[e.name]?.displayName ?? e.name)}
                {quests.focusedQuest === e.name && (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: '80%',
                      ml: 1,
                    }}
                  >
                    {t('(Focused)')}
                  </Typography>
                )}
              </Typography>
              {progress && (
                <Typography
                  style={{
                    color: progress.current >= progress.total ? '#5fd95f' : '#fc7e7e',
                    textShadow:
                      selectedQuest?.name === e.name
                        ? '1px 1px 1px rgba(0, 0, 0, 0.4)'
                        : '1px 1px 1px rgba(0, 0, 0, 0.8)',
                  }}
                  sx={{
                    fontSize: '100%',
                    fontWeight: 600,
                    ml: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {progress.current}/{progress.total}
                </Typography>
              )}
              {monthsRemaining !== undefined && (
                <Chip
                  size="small"
                  label={
                    <Typography
                      sx={{
                        fontSize: '90%',
                        fontWeight: 600,
                      }}
                    >
                      {t('{monthsRemaining} [[{monthsRemaining} | 1 : month | months]] remaining', {
                        monthsRemaining,
                      })}
                    </Typography>
                  }
                  sx={{
                    ml: 1,
                    color: '#fff0bc',
                    background: 'rgba(137, 103, 24, 0.9)',
                    border: '1px solid #d4af37',
                  }}
                />
              )}
              {currentStepIndex > e.seenUpTo && (
                <Chip
                  size="small"
                  sx={{
                    background: `
                    radial-gradient(
                      ellipse at center,
                      rgba(220, 50, 50, 0.9) 0%,
                      rgba(180, 40, 40, 0.8) 50%,
                      rgba(140, 30, 30, 0.9) 100%
                    )
                  `,
                    border: '1px solid #8b0000',
                    boxShadow: `
                    inset 0 1px 1px rgba(255, 255, 255, 0.2),
                    0 1px 2px rgba(0, 0, 0, 0.3)
                  `,
                  }}
                  label={
                    <Typography
                      sx={{
                        color: 'white',
                        fontSize: '110%',
                        fontWeight: 600,
                        textShadow: '1px 1px 1px rgba(0, 0, 0, 0.8)',
                      }}
                    >
                      {t('New')}
                    </Typography>
                  }
                />
              )}
              {currentStep?.kind === 'missionHall' && (
                <Chip
                  size="small"
                  sx={{
                    background: `
                    radial-gradient(
                      ellipse at center,
                      rgba(81, 219, 47, 0.9) 0%,
                      rgba(63, 180, 40, 0.8) 50%,
                      rgba(34, 140, 30, 0.9) 100%
                    )
                  `,
                    border: '1px solid #058b00ff',
                    boxShadow: `
                    inset 0 1px 1px rgba(255, 255, 255, 0.2),
                    0 1px 2px rgba(0, 0, 0, 0.3)
                  `,
                  }}
                  label={
                    <Typography
                      sx={{
                        color: 'white',
                        fontSize: '110%',
                        fontWeight: 600,
                        textShadow: '1px 1px 1px rgba(0, 0, 0, 0.8)',
                      }}
                    >
                      {t('Hand in')}
                    </Typography>
                  }
                />
              )}
            </Box>
          </TutorialWrapper>
        );
      });
  };

  const hasRegularMissionHallQuests = quests.quests.some((progress) => {
    const category = questMap[progress.name]?.category;
    return category === 'missionHall' || category === 'craftingMission';
  });
  const hasVaultMissions = quests.quests.some(
    (progress) => questMap[progress.name]?.category === 'vaultMission',
  );

  const createReward = (reward: QuestReward): ReactElement => {
    switch (reward.kind) {
      case 'item':
        const item = getFullItem(reward.item);
        return (
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={item}
                  equipped={undefined}
                  entity={playerState}
                  craftingEntity={playerCraftingEntity}
                  player={player}
                />
              )}
            >
              <Box sx={{ display: 'inline-flex' }}>
                <ItemComponent item={item} equipped={false} />
              </Box>
            </GameTooltip>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                ml: 2,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t(item.displayName ?? item.name)}
              </Typography>
              <Typography>{t('x{amount}', { amount: reward.amount })}</Typography>
            </Box>
          </Box>
        );
      case 'money':
        return (
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Diamond
              sx={{
                color: 'gold',
                strokeWidth: '1px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {reward.amount < 0 ? '????' : formatNumber(reward.amount)} {t('Spirit Stones')}
            </Typography>
          </Box>
        );
      case 'favour':
        return (
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Sell
              sx={{
                color: 'gold',
                strokeWidth: '1px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {reward.amount < 0 ? '????' : formatNumber(reward.amount)} {t('Sect Favour')}
            </Typography>
          </Box>
        );
      case 'reputation':
        if (reward.max && (player.reputation?.[reward.name] ?? 0) >= reward.max) {
          return <></>;
        }

        return (
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <PersonAdd
              sx={{
                color: 'gold',
                strokeWidth: '1px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {reward.amount < 0 ? '????' : formatNumber(reward.amount)} {t(reward.name)}{' '}
              {t('Reputation')}
            </Typography>
          </Box>
        );
      case 'approval':
        return (
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <PersonAdd
              sx={{
                color: 'gold',
                strokeWidth: '1px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {reward.amount < 0 ? '????' : formatNumber(reward.amount)} {t(reward.guild)}{' '}
              {t('Approval')}
            </Typography>
          </Box>
        );
    }
  };

  const createQuestPreview = (questProgress: QuestProgressState) => {
    const quest: Quest = questMap[questProgress.name];
    if (!quest) {
      return;
    }

    const doneUntil = getQuestCurrentStepIndex(questProgress, flags);
    const monthsRemaining = getQuestMonthsRemaining(questProgress, calendar, quest.steps[doneUntil]?.kind);

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          width: '100%',
          height: '100%',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: '150%',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {t(quest.displayName ?? quest.name)}
          </Typography>
          {monthsRemaining !== undefined ? (
            <Typography
              sx={{
                color: 'gold',
                fontWeight: 600,
                textAlign: 'center',
                mt: 1,
              }}
            >
              {t('{monthsRemaining} [[{monthsRemaining} | 1 : month | months]] remaining', {
                monthsRemaining,
              })}
            </Typography>
          ) : null}
          <Typography
            sx={{
              fontSize: '120%',
              my: 4,
            }}
          >
            {parseTooltipLine(t(quest.description))}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                overflowX: 'hidden',
              }}
            >
              <QuestStepList
                steps={quest.steps}
                currentStepIndex={doneUntil}
                questProgress={questProgress}
              />
              <Box ref={scrollRef} />
            </Box>
          </Box>
          {quest.rewards.length > 0 ? (
            <Typography
              sx={{
                mt: 5,
                fontSize: '150%',
                fontWeight: 600,
              }}
            >
              {t('Rewards')}
            </Typography>
          ) : null}
          {getQuestRewards(quest, flags).map(createReward)}
        </Box>
        <GameButton
          sx={{ mt: 2 }}
          disabled={!isQuestTrackable(questProgress, flags, calendar)}
          onClick={() =>
            dispatch(
              quests.focusedQuest === quest.name
                ? clearFocusedQuest()
                : setFocusedQuest(quest.name),
            )
          }
        >
          {quests.focusedQuest === quest.name ? t('Unfocus quest') : t('Focus quest')}
        </GameButton>
        <QuestAbandonAction
          questProgress={questProgress}
          buttonSx={{ mt: 5 }}
          onAbandon={() => setSelectedQuest(undefined)}
        />
      </Box>
    );
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        pt: 3,
      }}
    >
      <Box
        sx={{
          width: '50%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <Box
          style={{
            bottom: unreadQuests.length > 0 ? 52 : 0,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            top: 0,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          {quests.quests
            .map((e) => questMap[e.name])
            .filter((e) => e)
            .find((e) => e.category === 'breakthrough') && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setRealmCollapsed(!realmCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {realmCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Breakthrough', {}, 'questCategory')}
                </Typography>
              </Box>
            </Box>
          )}
          {!realmCollapsed && createQuestList('breakthrough')}

          {quests.quests
            .map((e) => questMap[e.name])
            .filter((e) => e)
            .find((e) => e.category === 'main') && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setRealmCollapsed(!realmCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {realmCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Main')}
                </Typography>
              </Box>
            </Box>
          )}
          {!realmCollapsed && createQuestList('main')}

          {quests.quests
            .map((e) => questMap[e.name])
            .filter((e) => e)
            .find((e) => e.category === 'side') && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setSectCollapsed(!sectCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {sectCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Side')}
                </Typography>
              </Box>
            </Box>
          )}
          {!sectCollapsed && createQuestList('side')}

          {guilds.map((guild) => {
            return (
              <>
                {quests.quests
                  .map((e) => questMap[e.name])
                  .filter((e) => e)
                  .find((e) => e.category === 'guild' && e.guild === guild.name) && (
                  <Box
                    sx={{
                      display: 'flex',
                    }}
                  >
                    <Box>
                      <IconButton
                        onClick={() => {
                          const newSet = new Set(guildCollapsed);
                          if (guildCollapsed.has(guild.name)) {
                            newSet.delete(guild.name);
                          } else {
                            newSet.add(guild.name);
                          }
                          setGuildCollapsed(newSet);
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                      >
                        {guildCollapsed.has(guild.name) ? (
                          <KeyboardArrowRightOutlined />
                        ) : (
                          <ExpandMoreOutlined />
                        )}
                      </IconButton>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontWeight: 600,
                        }}
                      >
                        {t(guild.displayName ?? guild.name)}
                      </Typography>
                    </Box>
                  </Box>
                )}
                {!guildCollapsed.has(guild.name) && createQuestList('guild', guild.name)}
              </>
            );
          })}

          {hasRegularMissionHallQuests && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setMissionCollapsed(!missionCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {missionCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t(buildingTypeToName.mission)}
                </Typography>
              </Box>
            </Box>
          )}
          {!missionCollapsed && createQuestList('missionHall')}
          {!missionCollapsed && createQuestList('craftingMission')}

          {hasVaultMissions && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setVaultMissionCollapsed(!vaultMissionCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {vaultMissionCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Vault Mission')}
                </Typography>
              </Box>
            </Box>
          )}
          {!vaultMissionCollapsed && createQuestList('vaultMission')}

          {quests.quests
            .map((e) => questMap[e.name])
            .filter((e) => e)
            .find((e) => e.category === 'requestBoard') && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Box>
                <IconButton
                  onClick={() => setRequestCollapsed(!requestCollapsed)}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  {requestCollapsed ? <KeyboardArrowRightOutlined /> : <ExpandMoreOutlined />}
                </IconButton>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontWeight: 600,
                  }}
                >
                  {t('Request Board', undefined, 'location')}
                </Typography>
              </Box>
            </Box>
          )}
          {!requestCollapsed && createQuestList('requestBoard')}

          {quests.quests.length === 0 && (
            <Typography
              sx={{
                textAlign: 'center',
                mt: 5,
              }}
            >
              <i>{t('No active quests')}</i>
            </Typography>
          )}
          <Box
            sx={{
              height: 20,
              minHeight: 20,
            }}
          />
        </Box>
        {unreadQuests.length > 0 && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              justifyContent: 'center',
              py: 1,
              pointerEvents: 'none',
            }}
          >
            <GameButton
              size="small"
              sx={{
                minWidth: 0,
                px: 2,
                py: 0.5,
                fontSize: '85%',
                pointerEvents: 'auto',
              }}
              onClick={() => dispatch(storeQuestsSeenTo(unreadQuests))}
            >
              {t('Mark All as Read')}
            </GameButton>
          </Box>
        )}
      </Box>
      <Box
        sx={{
          width: '50%',
          display: 'flex',
          flexDirection: 'column',
          p: 2,
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {selectedQuest && createQuestPreview(selectedQuest)}
        </Box>
      </Box>
    </Box>
  );
};
