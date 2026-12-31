import React, { useState } from 'react';
import { CraftingMission, Quest, QuestProgressState } from '../types';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { Box, Typography, useTheme } from '@mui/material';
import { getIconStroke } from '../util/getIconStroke';
import { GameDialog } from '../components/game/GameDialog';
import { acceptCraftingMissionButton } from '../data/tutorial/tutorialIds';
import { questMap } from '../data/quests/quests';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { t } from '../util/translation';
import { locationMap } from '../data/locations/locations';
import { Diamond, Sell } from '@mui/icons-material';
import { formatNumber } from '../util/formatNumber';
import { GameButton } from '../components/mui/GameButton';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { QuestCard } from '../components/game/QuestCard';
import { QuestAbandonAction } from '../components/game/QuestAbandonAction';
import { acceptCraftingRequest } from './acceptCraftingRequest';
import type { QuestBoardStatus } from '../util/questBoardUtils';

interface CraftingMissionQuestCardProps {
  quest: QuestProgressState;
}

export const CraftingMissionQuestCard: React.FC<CraftingMissionQuestCardProps> = (props) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const [clicked, setClicked] = useState<boolean>(false);

  const quest: Quest = questMap[props.quest.name];
  const questCost = quest?.cost;

  const rewards = (
    <>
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
          {formatNumber(quest.rewards[0].amount)}
        </Typography>
      </Box>
      {questCost && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 3,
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
            {formatNumber(questCost)}
          </Typography>
        </Box>
      )}
    </>
  );

  return (
    <Box>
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
          id="crafting-mission-quest-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="sm"
          height="50vh"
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
            {questCost && (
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
                  {t('Cost:')}
                </Typography>
                <Box
                  sx={{
                    ml: 2,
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
                  {formatNumber(questCost)}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '150%',
                    ml: 1,
                  }}
                >
                  {t('Spirit Stones')}
                </Typography>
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

interface CraftingMissionCardProps {
  unknownRecipe: boolean;
  mission: CraftingMission;
  status: QuestBoardStatus;
}

export const CraftingMissionCard: React.FC<CraftingMissionCardProps> = (props) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const [clicked, setClicked] = useState<boolean>(false);
  const locationName = useSelector((state: RootState) => state.location.current);
  const locationState = useSelector((state: RootState) => state.location);
  const currentMoney = useSelector((state: RootState) => state.inventory.money);
  const questProgress = useSelector((state: RootState) =>
    state.quests.quests.find((progress) => progress.name === props.mission.quest),
  );

  const location = locationMap[locationName];
  const locationBuilding = locationState.locations[location.name]?.buildingState?.mission;
  const quest: Quest = questMap[props.mission.quest];
  const questCost = quest?.cost;
  const reward = quest?.rewards?.find((e) => e.kind === 'favour')!;

  if (!quest?.rewards || locationBuilding?.kind !== 'mission') {
    return null;
  }

  const rewards = (
    <>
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
          {formatNumber(reward?.amount)}
        </Typography>
      </Box>
      {questCost && (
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
            {formatNumber(questCost)}
          </Typography>
        </Box>
      )}
    </>
  );

  const extraContent = props.unknownRecipe ? (
    <Box
      sx={{
        backgroundColor: 'rgba(255, 187, 0, 0.8)',
        color: 'white',
        padding: '2px 6px',
        borderRadius: '4px',
        fontSize: '80%',
        fontWeight: 'bold',
        border: '1px solid rgba(255, 255, 255, 0.3)',
      }}
    >
      {t('Unknown recipe')}
    </Box>
  ) : undefined;

  return (
    <Box>
      <QuestCard
        title={t(quest?.displayName ?? props.mission.quest)}
        quest={quest}
        rewards={rewards}
        onClickWithEvent={(event) => {
          // Ctrl+Click on an unaccepted crafting mission accepts it directly,
          // mirroring the mission-hall's Ctrl+Click accept behaviour (issue
          // #8193) and the market's Ctrl+Click "Buy" behaviour. A regular
          // click still opens the detail dialog.
          if (event.ctrlKey && !props.status.accepted && currentMoney >= (questCost ?? 0)) {
            acceptCraftingRequest({
              dispatch,
              mission: props.mission,
              quest,
              locationName: location.name,
              locationBuilding,
              playSfx,
            });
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
        extraContent={extraContent}
      />
      {clicked && (
        <GameDialog
          id="crafting-mission-request-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="sm"
          height="60vh"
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
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: 4,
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
                {props.unknownRecipe && (
                  <Box>
                    <Typography
                      sx={{
                        fontSize: '120%',
                        textAlign: 'center',
                      }}
                    >
                      {t('Learn recipe on perfect completion')}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
            {questCost && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 5,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '150%',
                  }}
                >
                  {t('Cost:')}
                </Typography>
                <Box
                  sx={{
                    ml: 2,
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
                  {formatNumber(questCost)}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '150%',
                    ml: 1,
                  }}
                >
                  {t('Spirit Stones')}
                </Typography>
              </Box>
            )}
            {!props.status.accepted && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <TutorialWrapper elementId={acceptCraftingMissionButton}>
                  <GameButton
                    disabled={currentMoney < questCost!}
                    onClick={() => {
                      setClicked(false);
                      acceptCraftingRequest({
                        dispatch,
                        mission: props.mission,
                        quest,
                        locationName: location.name,
                        locationBuilding,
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
                      {currentMoney < questCost! ? (
                        <>
                          {' '}
                          ({t('Missing')}{' '}
                          <Diamond
                            sx={{
                              color: 'gold',
                              strokeWidth: '1.5px',
                              fontSize: 'inherit',
                              verticalAlign: 'middle',
                            }}
                            style={{
                              stroke: getIconStroke(theme),
                            }}
                          />
                          )
                        </>
                      ) : (
                        ''
                      )}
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
