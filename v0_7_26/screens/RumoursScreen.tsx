import { addMetric } from '../util/playerMetrics';
import { Diamond, HelpOutlined } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getIconStroke } from '../util/getIconStroke';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { locationMap } from '../data/locations/locations';
import { QuestCard } from '../components/game/QuestCard';
import type { AppDispatch, RootState } from '../store';
import { updateBuildingState } from '../store/slices/locationSlice';
import { addMoney } from '../store/slices/inventorySlice';
import { navigate } from '../store/slices/screenSlice';
import { GameLocation, Rumour, RumoursBuilding, RumoursBuildingState } from '../types/location';
import { formatNumber } from '../util/formatNumber';
import { getNumericReward } from '../util/getNumericReward';
import { evalExp } from '../util/evalExpNoFloor';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

const getRumourCost = (rumour: Rumour): number =>
  getNumericReward(rumour.cost, rumour.costRealm, 'Middle');

interface RumourCardProps {
  rumour: Rumour;
  purchased: boolean;
  found: boolean;
  location: GameLocation;
  state: RumoursBuildingState;
}

const RumourCard: React.FC<RumourCardProps> = ({ rumour, purchased, found, location, state }) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const money = useSelector((s: RootState) => s.inventory.money);

  const cost = getRumourCost(rumour);
  const canAfford = money >= cost;

  const costDisplay = (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mt: 0.25,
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
      <Typography
        sx={{
          color: 'gold',
          fontSize: '150%',
          fontWeight: 600,
          ml: 1,
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {formatNumber(cost)}
      </Typography>
    </Box>
  );

  return (
    <>
      <QuestCard
        title={purchased ? t(rumour.title) : t('???', undefined, 'unknown')}
        rewards={costDisplay}
        onClick={() => {
          setOpen(true);
          playSfx('ChangeTab');
        }}
        onMouseEnter={() => playSfx('Hover')}
        accepted={purchased}
        statusText={!purchased ? undefined : found ? t('Found') : t('Known')}
        statusColor={found ? '#7ec47e' : '#c9b063'}
      />
      {open && (
        <GameDialog
          id="rumour-detail"
          onClose={() => setOpen(false)}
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
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 4,
                  overflowY: 'auto',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    textAlign: 'center',
                    mb: 3,
                  }}
                >
                  {purchased ? t(rumour.title) : t('???', undefined, 'unknown')}
                </Typography>
                {purchased ? (
                  <Typography
                    sx={{
                      fontSize: '120%',
                      textAlign: 'center',
                      fontStyle: 'italic',
                    }}
                  >
                    {t(rumour.hint)}
                  </Typography>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <HelpOutlined sx={{ fontSize: '6rem', color: 'text.secondary' }} />
                    <Typography
                      sx={{
                        fontSize: '120%',
                        textAlign: 'center',
                        color: 'text.secondary',
                      }}
                    >
                      {t('The trader will only share this whisper for the right price.')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mt: 2,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '150%',
                        }}
                      >
                        {t('Cost:')}
                      </Typography>
                      {costDisplay}
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
            {!purchased && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 3,
                  mb: 2,
                }}
              >
                <GameButton
                  disabled={!canAfford}
                  onClick={() => {
                    dispatch(addMoney(-cost));
                    const newState: RumoursBuildingState = {
                      ...state,
                      purchased: [...state.purchased, rumour.key],
                    };
                    dispatch(
                      updateBuildingState({
                        location: location.name,
                        building: 'rumours',
                        state: newState,
                      }),
                    );
                    addMetric('rumoursPurchased/' + location.name);
                    playSfx('Confirm');
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '200%',
                    }}
                  >
                    {canAfford ? t('Buy') : t('Not enough stones')}
                  </Typography>
                </GameButton>
              </Box>
            )}
          </Box>
        </GameDialog>
      )}
    </>
  );
};

export const RumoursScreen: React.FC = () => {
  const locationData = useSelector((s: RootState) => s.location);
  const money = useSelector((s: RootState) => s.inventory.money);
  const location: GameLocation = locationMap[locationData.current];
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const { flags } = useGameFlags();

  const building = location.buildings?.find((b) => b.kind === 'rumours') as
    RumoursBuilding | undefined;

  const state = locationData.locations[locationData.current]?.buildingState?.['rumours'] as
    RumoursBuildingState | undefined;

  const purchased = new Set(state?.purchased ?? []);

  useDiscordPresence(
    t('Listening to rumours in {location}', {
      location: location.displayName ?? location.name,
    }),
  );

  if (!building) {
    return null;
  }

  const visibleRumours = building.rumours.filter(
    (r) => !r.condition || evalExp(r.condition, flags),
  );

  const effectiveState: RumoursBuildingState = state ?? {
    kind: 'rumours',
    purchased: [],
  };
  const availableRumours = visibleRumours.filter((rumour) => !purchased.has(rumour.key));
  const totalCost = availableRumours.reduce((sum, rumour) => sum + getRumourCost(rumour), 0);
  const canAffordAll = money >= totalCost;

  const buyAllRumours = () => {
    if (availableRumours.length === 0 || !canAffordAll) return;

    dispatch(addMoney(-totalCost));
    dispatch(
      updateBuildingState({
        location: location.name,
        building: 'rumours',
        state: {
          ...effectiveState,
          purchased: [...effectiveState.purchased, ...availableRumours.map((rumour) => rumour.key)],
        },
      }),
    );
    addMetric('rumoursPurchased/' + location.name, availableRumours.length);
    playSfx('Confirm');
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <GameDialog
        id="rumours-board"
        onClose={() => dispatch(navigate('location'))}
        closeSfx="BuildingLeave"
        title={t(building.traderName)}
        removePad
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
                flexWrap: 'wrap',
                justifyContent: 'center',
                p: 3,
                overflowY: 'auto',
              }}
            >
              {visibleRumours.map((r) => (
                <RumourCard
                  key={r.key}
                  rumour={r}
                  purchased={purchased.has(r.key)}
                  found={Boolean(r.foundCondition) && evalExp(r.foundCondition!, flags) !== 0}
                  location={location}
                  state={effectiveState}
                />
              ))}
            </Box>
          </Box>
          {availableRumours.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1.5,
                px: 2,
                py: 1,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography sx={{ fontSize: '125%', fontWeight: 600 }}>{t('Cost:')}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Diamond
                  sx={{ color: 'gold', strokeWidth: '1.5px' }}
                  style={{ stroke: getIconStroke(theme) }}
                />
                <Typography sx={{ color: 'gold', fontSize: '125%', fontWeight: 600 }}>
                  {formatNumber(totalCost)}
                </Typography>
              </Box>
              <GameButton disabled={!canAffordAll} onClick={buyAllRumours}>
                {t('Buy All')}
              </GameButton>
            </Box>
          )}
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
