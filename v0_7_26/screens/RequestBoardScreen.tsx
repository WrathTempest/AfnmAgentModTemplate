import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { Diamond, PersonAdd, Sell, ThumbUpAlt } from '@mui/icons-material';
import { Box, Typography, useTheme, Theme } from '@mui/material';
import React, { ReactNode, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getIconStroke } from '../util/getIconStroke';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import ItemComponent from '../components/game/ItemComponent';
import { QuestBoardFooter, QuestBoardLayout, QuestBoardList } from '../components/game/QuestBoard';
import { GameButton } from '../components/mui/GameButton';
import { locationMap } from '../data/locations/locations';
import { questMap } from '../data/quests/quests';
import { QuestCard } from '../components/game/QuestCard';
import { QuestStepList } from '../components/game/QuestStepList';
import { QuestAbandonAction } from '../components/game/QuestAbandonAction';
import type { AppDispatch, RootState } from '../store';
import { updateBuildingState } from '../store/slices/locationSlice';
import { addQuest } from '../store/slices/questSlice';
import { navigate } from '../store/slices/screenSlice';
import {
  GameLocation,
  Request,
  RequestBoardBuildingState,
  AcceptedRequest,
} from '../types/location';
import { Quest, QuestProgressState, QuestReward } from '../types/quest';
import { getFullItem } from '../util/getFullItem';
import { formatNumber } from '../util/formatNumber';
import { getReputationTierName } from '../util/getReputationTierName';
import {
  reputationTierToNameOnly,
  reputationPerTier,
  reputationTierToName,
  reputationTierToReputation,
} from '../types/stat';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { parseTooltipLine } from '../components/tooltip/tooltipUtils';
import { getReputationDiscount } from '../util/getReputationDiscount';
import { getUnacceptedQuestBoardEntries } from '../util/questBoardUtils';
import type { QuestBoardStatus } from '../util/questBoardUtils';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

const renderQuestReward = (
  reward: QuestReward,
  reputation: number,
  full: boolean,
  theme: Theme,
): ReactNode => {
  switch (reward.kind) {
    case 'item': {
      const fullItem = getFullItem(reward.item);
      if (full) {
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: full ? 2 : 0.25,
            }}
          >
            <ItemComponent item={fullItem} equipped={false} />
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
                {t(reward.item.name)}
              </Typography>
              <Typography>{t('x{amount}', { amount: reward.amount })}</Typography>
            </Box>
          </Box>
        );
      }
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mt: 0.25,
          }}
        >
          {fullItem.icon && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
              }}
            >
              <img
                src={fullItem.icon}
                alt=""
                style={{ width: 24, height: 24, objectFit: 'contain' }}
              />
            </Box>
          )}
          <Typography
            sx={{
              color: 'secondary.main',
              fontSize: '150%',
              fontWeight: 600,
              ml: 1,
            }}
          >
            {formatNumber(reward.amount)}
          </Typography>
        </Box>
      );
    }
    case 'money':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mt: full ? 2 : 0.25,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Diamond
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
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('Spirit Stones')}
            </Typography>
          )}
        </Box>
      );
    case 'favour':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mt: full ? 2 : 0.25,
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
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('Sect Favour')}
            </Typography>
          )}
        </Box>
      );
    case 'reputation':
      if (reward.max && reputation >= reward.max) {
        return null;
      }

      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mt: full ? 2 : 0.25,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <PersonAdd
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
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('{name} Reputation', { name: reward.name })}
            </Typography>
          )}
        </Box>
      );
  }
};

interface RequestCardInnerProps {
  request: Request;
  reputation: number;
  quest: Quest;
  status: QuestBoardStatus;
}

const RequestCardInner: React.FC<RequestCardInnerProps> = (props) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [clicked, setClicked] = useState<boolean>(false);
  const theme = useTheme();
  const locationName = useSelector((state: RootState) => state.location.current);
  const locationState = useSelector((state: RootState) => state.location);

  const location = locationMap[locationName];
  const locationBuilding: RequestBoardBuildingState = locationState.locations[location.name]
    .buildingState['requestBoard'] as RequestBoardBuildingState;
  const rewards = (
    <>{props.quest.rewards.map((e) => renderQuestReward(e, props.reputation, false, theme))}</>
  );

  const acceptRequest = () => {
    dispatch(addQuest(props.quest.name));

    const acceptedRequest: AcceptedRequest = {
      ...props.request,
      acceptedFromLocation: location.name,
    };
    const newState = { ...locationBuilding };
    newState.accepted = [...newState.accepted, acceptedRequest];
    dispatch(
      updateBuildingState({
        location: location.name,
        building: 'requestBoard',
        state: newState,
      }),
    );

    playSfx('Confirm');
  };

  return (
    <Box data-quest-name={props.request.quest}>
      <QuestCard
        title={t(props.quest.displayName ?? props.request.quest)}
        quest={props.quest}
        rewards={rewards}
        onClickWithEvent={(event) => {
          if (event.ctrlKey && !props.status.accepted) {
            acceptRequest();
            return;
          }
          setClicked(true);
          playSfx('ChangeTab');
        }}
        onClick={() => { setClicked(true); playSfx('ChangeTab'); }}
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

      {clicked && (
        <GameDialog
          id="request-board-request-detail"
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
                  {t(props.quest.displayName ?? props.quest.name)}
                </Typography>
                <Typography
                  sx={{
                    mt: 3,
                    fontSize: '120%',
                    textAlign: 'center',
                  }}
                >
                  {t(props.quest.description)}
                </Typography>
                <Box
                  sx={{
                    mt: 3,
                    px: 2,
                  }}
                >
                  <QuestStepList steps={props.quest.steps} previewMode />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    mt: 3,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      fontWeight: 600,
                      textAlign: 'center',
                    }}
                  >
                    {t('Rewards')}
                  </Typography>
                  {props.quest.rewards.map((e) =>
                    renderQuestReward(e, props.reputation, true, theme),
                  )}
                </Box>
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
                <GameButton
                  onClick={() => {
                    setClicked(false);
                    acceptRequest();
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
              </Box>
            )}
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
interface RequestQuestCardProps {
  quest: QuestProgressState;
  reputation: number;
}

const RequestQuestCard: React.FC<RequestQuestCardProps> = (props) => {
  const [clicked, setClicked] = useState<boolean>(false);
  const playSfx = usePlaySfx();
  const theme = useTheme();

  const quest: Quest = questMap[props.quest.name];

  const rewards = (
    <>{quest.rewards.map((e) => renderQuestReward(e, props.reputation, false, theme))}</>
  );

  return (
    <Box data-quest-name={props.quest.name}>
      <QuestCard
        title={t(quest.displayName ?? props.quest.name)}
        quest={quest}
        rewards={rewards}
        onClick={() => {
          setClicked(true);
          playSfx('ChangeTab');
        }}
        onMouseEnter={() => playSfx('Hover')}
        accepted={true}
        statusText={t('Accepted')}
      />

      {clicked && (
        <GameDialog
          id="request-board-quest-detail"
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
                  {t(quest.displayName ?? props.quest.name)}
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
                    flexDirection: 'column',
                    mt: 3,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      fontWeight: 600,
                      textAlign: 'center',
                    }}
                  >
                    {t('Rewards')}
                  </Typography>
                  {quest.rewards.map((e) => renderQuestReward(e, props.reputation, true, theme))}
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <QuestAbandonAction questProgress={props.quest} />
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

interface RequestCardProps {
  request: Request;
  reputation: number;
  status: QuestBoardStatus;
}

const RequestCard: React.FC<RequestCardProps> = (props) => {
  const quest: Quest = questMap[props.request.quest];

  if (!quest) {
    return null;
  }

  return (
    <RequestCardInner
      request={props.request}
      reputation={props.reputation}
      quest={quest}
      status={props.status}
    />
  );
};

export const RequestBoardScreen: React.FC = () => {
  const locationData = useSelector((state: RootState) => state.location);
  const location: GameLocation = locationMap[locationData.current];
  const board = location.buildings?.find((building) => building.kind === 'requestBoard');
  const player = useSelector((state: RootState) => state.player);

  useDiscordPresence(
    t('Checking requests in {location}', {
      location: location.displayName ?? location.name,
    }),
  );

  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const reputation = player.player.reputation?.[location.reputationName ?? ''] ?? 0;
  const activeQuestNames = quests.quests.map((questProgress) => questProgress.name);

  const requests = locationData.locations[locationData.current].buildingState[
    'requestBoard'
  ] as RequestBoardBuildingState;
  const acceptedRequestNames = requests?.accepted?.map((request) => request.quest) ?? [];
  const activeRequestQuests = quests.quests.filter((questProgress) => {
    const quest = questMap[questProgress.name];
    if (quest?.category !== 'requestBoard') return false;

    const acceptedRequest = requests?.accepted?.find(
      (request) => request.quest === questProgress.name,
    );
    return acceptedRequest?.acceptedFromLocation === locationData.current;
  });

  const getRefreshMessage = () => {
    if (board?.footerMessage) {
      return <Typography>{t(board.footerMessage)}</Typography>;
    }
    return (
      <Typography>
        {t('Requests refresh in {count} [[{count} | 1 : day | days]]', {
          count: 31 - calendar.day,
        })}
      </Typography>
    );
  };

  const unacceptedRequests = requests
    ? getUnacceptedQuestBoardEntries(requests.requests, activeQuestNames, acceptedRequestNames)
    : [];
  const acceptAllRequests = () => {
    const newAccepted: AcceptedRequest[] = [...(requests?.accepted ?? [])];
    for (const request of unacceptedRequests ?? []) {
      dispatch(addQuest(request.quest));
      const acceptedRequest: AcceptedRequest = {
        ...request,
        acceptedFromLocation: locationData.current,
      };
      newAccepted.push(acceptedRequest);
    }
    const newState = { ...requests, accepted: newAccepted };
    dispatch(
      updateBuildingState({
        location: locationData.current,
        building: 'requestBoard',
        state: newState,
      }),
    );
    playSfx('Confirm');
  };

  const reputationIndicator = (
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
              }}
            >
              {parseTooltipLine(
                reputation < reputationTierToReputation.exalted
                  ? t('<num>{remaining}</num> more to <name>{tierName}</name>', {
                      remaining: reputationPerTier - (reputation % reputationPerTier),
                      tierName: t(
                        reputationTierToName[getReputationTierName(reputation + reputationPerTier)],
                        {},
                        'reputationTier',
                      ),
                    })
                  : t('Max'),
              )}
              {parseTooltipLine(
                t(' (Discount <num>{discount}%</num>)', {
                  discount: Math.floor(getReputationDiscount(reputation) * 100),
                }),
              )}
            </Typography>
          </Box>
        </GameTooltipBox>
      )}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: '110%',
            color: 'text.secondary',
          }}
        >
          {t(reputationTierToNameOnly[getReputationTierName(reputation)], {}, 'reputationTier')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: '2px',
          }}
        >
          {Array(5)
            .fill(1)
            .map((e, i) => (
              <ThumbUpAlt
                key={i}
                sx={{
                  width: '16px',
                  height: '16px',
                }}
                style={{
                  color: i < reputation % 5 || reputation === 25 ? 'gold' : '#666',
                  filter:
                    i < reputation % 5 || reputation === 25
                      ? 'drop-shadow(0px 0px 2px rgba(255, 215, 0, 0.6))'
                      : 'none',
                }}
              />
            ))}
        </Box>
      </Box>
    </GameTooltip>
  );

  return (
    <QuestBoardLayout
      background={location.image}
      screenEffect={location.screenEffect}
      dialogId={tutorialContexts.requestBoard}
      title={
        board?.displayName
          ? t(board.displayName, undefined, 'location')
          : t('{location} Request Board', { location: location.displayName ?? location.name })
      }
      onClose={() => dispatch(navigate('location'))}
      playerKeybindingPriority={1.1}
      footer={
        <QuestBoardFooter
          refreshMessage={getRefreshMessage()}
          onAcceptAll={acceptAllRequests}
          acceptAllDisabled={!unacceptedRequests.length}
          trailingContent={reputationIndicator}
        >
          <Typography
            sx={{
              fontSize: '80%',
            }}
          >
            {t('Accept All')}
          </Typography>
        </QuestBoardFooter>
      }
    >
      <QuestBoardList
        activeQuests={activeRequestQuests}
        entries={requests?.requests ?? []}
        acceptedQuestNames={acceptedRequestNames}
        renderActiveQuest={(quest) => (
          <RequestQuestCard key={quest.name + 'quest'} quest={quest} reputation={reputation} />
        )}
        renderAvailableEntry={(request, status) => (
          <RequestCard
            key={request.quest}
            request={request}
            reputation={reputation}
            status={status}
          />
        )}
      />
    </QuestBoardLayout>
  );
};
