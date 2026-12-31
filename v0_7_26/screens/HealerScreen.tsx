import { addMetric, maxMetric } from '../util/playerMetrics';
import { recordItemUse } from '../util/activityMetrics';
import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { cssVariableStyle } from '../util/inlineStyles';
import { Box, Divider, Typography, useTheme } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import type { AppDispatch, RootState } from '../store';
import { navigate } from '../store/slices/screenSlice';
import { getIconStroke } from '../util/getIconStroke';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

import { parseTooltipLine } from '../components/tooltip/tooltipUtils';

import { ArrowRightAlt, LocalHotel } from '@mui/icons-material';
import { useState } from 'react';
import background from '../assets/screens/healer/background.png';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { recuperationPillMap } from '../data/items/pills/recuperationPill';
import {
  closeHealerScreen,
  closeRecuperateResult,
  recuperateButton,
} from '../data/tutorial/tutorialIds';
import { advanceDays } from '../store/slices/calendarSlice';
import { removeItem } from '../store/slices/inventorySlice';
import { updatePlayer } from '../store/slices/playerSlice';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { resetPlayerHp } from '../util/resetPlayerHp';
import { realms } from '../types/realm';
import { locationMap } from '../data/locations/locations';
import { GameLocation, HealerBuilding, HouseBuilding } from '../types/location';
import { setFlag } from '../store/slices/gameDataSlice';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { recuperated } from '../data/quests/questFlags';
import { formatNumber } from '../util/formatNumber';

export const HealerScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const charactersState = useSelector((state: RootState) => state.characters);

  const locationData = useSelector((state: RootState) => state.location);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const location: GameLocation = locationMap[locationData.current];
  const houseBuilding = location.buildings?.find((e) => e.kind === 'house') as HouseBuilding;
  const healerBuilding = !inHouse
    ? location.buildings?.find((building): building is HealerBuilding => building.kind === 'healer')
    : undefined;

  const [result, setResult] = useState<{ before: number; after: number } | undefined>(undefined);

  const { flags } = useGameFlags();
  const treatmentRequired =
    healerBuilding?.completionFlag !== undefined && !flags[healerBuilding.completionFlag];

  const realmIndex = realms.indexOf(player.realm);
  const availablePillEntry = realms
    .slice(realmIndex)
    .map((r) => ({
      pill: recuperationPillMap[r],
      held: inventory.items.find((e) => e.name === recuperationPillMap[r].name)?.stacks ?? 0,
    }))
    .find((e) => e.held > 0);
  const pill = availablePillEntry?.pill ?? recuperationPillMap[player.realm];
  const held = availablePillEntry?.held ?? 0;

  let healTime =
    (Math.ceil((1 - player.hp / getPlayerCombatEntity().stats.maxhp) * 5) +
      1) *
    Math.max(1, realms.indexOf(player.realm));

  let pillHealTime = Math.max(1, realms.indexOf(player.realm));

  if (inHouse && houseBuilding) {
    healTime = Math.ceil(healTime / 2);
    pillHealTime = Math.ceil(pillHealTime / 2);
  }

  if (healerBuilding?.daysOverride !== undefined) {
    healTime = healerBuilding.daysOverride;
    pillHealTime = healerBuilding.daysOverride;
  }

  useDiscordPresence(t('Recuperating from injuries'));

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage
        image={inHouse && houseBuilding ? houseBuilding.houseDef.background : background}
        screenEffect={inHouse && houseBuilding ? houseBuilding.houseDef.screenEffect : 'dust'}
      />
      <GameDialog
        id={tutorialContexts.healer}
        onClose={() => dispatch(navigate('location'))}
        closeElementId={closeHealerScreen}
        closeSfx="BuildingLeave"
        title={t('Healer', undefined, 'location')}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {inHouse && houseBuilding && (
            <>
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '200%',
                  fontWeight: 600,
                }}
              >
                {t(houseBuilding.houseDef.name)}
              </Typography>
              <Typography
                sx={{
                  fontSize: '120%',
                  textAlign: 'center',
                }}
              >
                {parseTooltipLine(
                  t('Healing time reduced by {percent}', {
                    percent: '<num>50%</num>',
                  }),
                )}
              </Typography>
            </>
          )}
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '200%',
              fontWeight: 600,
            }}
          >
            {t('Pill-assisted Healing')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              mt: 2,
            }}
          >
            {t('Duration: {time} [[{time} | 1 : day | days]]', {
              time: pillHealTime,
            })}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              mt: 2,
            }}
          >
            {t('Requirements: 1')}{' '}
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={pill}
                  equipped={undefined}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <span>{parseTooltipLine(`<itm>${t(pill.displayName ?? pill.name)}</itm>`)}</span>
            </GameTooltip>{' '}
            ({t('{held} held', { held })})
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 2,
            }}
          >
            <TutorialWrapper elementId={recuperateButton}>
              <GameButton
                disabled={
                  held < 1 ||
                  (player.hp >= getPlayerCombatEntity().stats.maxhp &&
                    !treatmentRequired)
                }
                onClick={() => {
                  const newPlayer = { ...player };
                  resetPlayerHp(newPlayer, charactersState, breakthrough);

                  setResult({ before: player.hp, after: newPlayer.hp });

                  dispatch(updatePlayer(newPlayer));
                  dispatch(setFlag({ flag: recuperated, value: 1 }));
                  if (healerBuilding?.completionFlag) {
                    dispatch(setFlag({ flag: healerBuilding.completionFlag, value: 1 }));
                  }
                  dispatch(removeItem({ ...pill, stacks: 1 }));
                  recordItemUse({ name: pill.name, kind: 'pill' });
                  dispatch(advanceDays(pillHealTime));
                  addMetric('healerVisits/' + location.name);
                  addMetric('healerTreatmentDays', pillHealTime);
                  addMetric('healerPillsUsed/' + pill.name);
                  maxMetric('longestHealerTreatmentDays', pillHealTime);
                  playSfx('Confirm');
                  playSfx('Healer');

                  dispatch(advanceTutorial(recuperateButton));
                }}
              >
                {t('Recuperate')}
              </GameButton>
            </TutorialWrapper>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Divider />
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '200%',
              fontWeight: 600,
            }}
          >
            {t('Natural Healing')}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              mt: 2,
            }}
          >
            {t('Duration: {time} [[{time} | 1 : day | days]]', {
              time: healTime,
            })}
          </Typography>
          <Typography
            sx={{
              textAlign: 'center',
              mt: 2,
            }}
          >
            {t('Requirements: ')}
            <i>{t('None')}</i>
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 2,
            }}
          >
            <GameButton
              disabled={
                player.hp >= getPlayerCombatEntity().stats.maxhp &&
                !treatmentRequired
              }
              onClick={() => {
                const newPlayer = { ...player };
                resetPlayerHp(newPlayer, charactersState, breakthrough);

                setResult({ before: player.hp, after: newPlayer.hp });

                dispatch(updatePlayer(newPlayer));
                dispatch(setFlag({ flag: recuperated, value: 1 }));
                if (healerBuilding?.completionFlag) {
                  dispatch(setFlag({ flag: healerBuilding.completionFlag, value: 1 }));
                }
                dispatch(advanceDays(healTime));
                addMetric('healerVisits/' + location.name);
                addMetric('healerTreatmentDays', healTime);
                maxMetric('longestHealerTreatmentDays', healTime);
                playSfx('Confirm');
                playSfx('Healer');
              }}
            >
              {t('Recuperate')}
            </GameButton>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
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
      {result && (
        <GameDialog
          id="healer-recuperate-result"
          onClose={() => setResult(undefined)}
          showBackdrop
          width="sm"
          height="50vh"
          closeElementId={closeRecuperateResult}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <LocalHotel
                sx={{
                  fontSize: '300%',
                  color: 'gold',
                  strokeWidth: '1px',
                  mb: 3,
                  animation: 'wiggle 1s steps(1, end) alternate infinite',
                  '@keyframes wiggle': {
                    '0%': {
                      transform: 'rotate3d(0,0,1,25deg)',
                    },
                    '50%': {
                      transform: 'rotate3d(0,0,1,-25deg)',
                    },
                  },
                }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
            </Box>
            <Box
              aria-label={t('Healed to full health')}
              role="status"
              sx={[
                {
                  width: '100%',
                  height: '25px',
                  position: 'relative',
                },
                (theme) => ({
                  background: theme.palette.mode === 'dark' ? '#3e2723' : 'darkgrey',
                  overflow: 'hidden',
                  borderRadius: '5px',
                }),
              ]}
            >
              <Box
                style={cssVariableStyle({
                  width: (result.before / result.after) * 100 + '%',
                  '--afnm-healerscreen-35-1': (result.before / result.after) * 100 + '%',
                })}
                sx={{
                  position: 'absolute',
                  height: '100%',
                  background: 'orange',
                  animation: 'fill 2s forwards',

                  '@keyframes fill': {
                    '0%': {
                      width: 'var(--afnm-healerscreen-35-1)',
                    },
                    '100%': {
                      width: '100%',
                    },
                  },
                }}
              />
              <Box
                sx={[
                  {
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                  },
                  (theme) => ({
                    border: theme.palette.mode === 'dark' ? '1px solid #8b5a2b' : '1px solid black',
                    borderRadius: '5px',
                  }),
                ]}
              >
                <Typography sx={{ color: 'black' }}>{formatNumber(result.before)}</Typography>
                <ArrowRightAlt sx={{ color: 'black' }} />
                <Typography sx={{ color: 'black' }}>{formatNumber(result.after)}</Typography>
              </Box>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
