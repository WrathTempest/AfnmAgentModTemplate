import { addMetric } from '../../util/playerMetrics';
import { Diamond } from '@mui/icons-material';
import { Box, Slider, Typography, useTheme } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { BuffIcon } from '../../components/game/BuffIcon';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { attemptAddQi, getMaxQi } from '../../util/getMaxQi';
import { getDaysToNextMonth } from '../../util/getDaysToNextMonth';
import { dateAfterDays } from '../research/researchUtils';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { updatePlayer } from '../../store/slices/playerSlice';
import { advanceDays } from '../../store/slices/calendarSlice';
import { removeMoney, addItem } from '../../store/slices/inventorySlice';
import { empoweredMeditator } from '../../data/items/trophies/empoweredMeditator';
import { Buff } from '../../types/buff';
import { roomMap } from '../../data/house/rooms';
import { QiDensityFormationItem } from '../../types/item';
import { HouseBuilding, HouseBuildingState } from '../../types/location';
import { getIconStroke } from '../../util/getIconStroke';
import { getMeditationAnimDuration } from './getMeditationAnimDuration';
import { computeMeditationDayCaps, DAYS_PER_YEAR } from './meditationDayCaps';
import { applyHouseRoomEffectiveness } from '../../util/applyHouseRoomEffectiveness';
import { t } from '../../util/translation';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

import purityOfFormIcon from '../../assets/house/purityOfForm.png';

const purityOfFormBuff: Buff = {
  name: 'Purity of Form',
  icon: purityOfFormIcon,
  canStack: true,
  stats: {
    maxtoxicity: {
      value: 0.05,
      stat: 'maxtoxicity',
    },
  },
  stacks: 3,
  stacksAreDays: true,
  buffType: 'House',
};

interface MeditationDialogProps {
  showMeditate: boolean;
  setShowMeditate: (show: boolean) => void;
  meditateDays: number;
  setMeditateDays: (days: number) => void;
  qiPerDay: number;
  costPerDay: number;
  setMeditationAnimation: (animation: { startQi: number; endQi: number } | undefined) => void;
  houseBuilding: HouseBuilding;
  houseState: HouseBuildingState;
  densityFormation?: QiDensityFormationItem;
}

const MeditationDialog: React.FC<MeditationDialogProps> = ({
  showMeditate,
  setShowMeditate,
  meditateDays,
  setMeditateDays,
  qiPerDay,
  costPerDay,
  setMeditationAnimation,
  houseBuilding,
  houseState,
  densityFormation,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);

  const getRoomEffectivenessRooms = () => [
    ...houseBuilding.houseDef.fixedRooms,
    ...houseState.houseData.rooms.flatMap((room) =>
      room && room.buildingMonths <= 0 && roomMap[room.name] ? [roomMap[room.name]] : [],
    ),
  ];

  const getMeditateBuffs = (days = meditateDays, rooms = getRoomEffectivenessRooms()): Buff[] => {
    const buffs: Buff[] = [];

    buffs.push({
      ...purityOfFormBuff,
      stacks: days * purityOfFormBuff.stacks,
      buffType: 'House',
    });
    if (densityFormation) {
      buffs.push(
        ...densityFormation.buffs.map((e) => ({
          ...e,
          stacks: days * e.stacks,
          buffType: 'House',
        })),
      );
    }

    const roomBuffs: Buff[] = [];

    for (const room of rooms) {
      if (room.kind === 'buff') {
        roomBuffs.push(
          ...room.buffs.map((e) => ({
            ...e,
            stacks: days * e.stacks,
            buffType: 'House',
          })),
        );
      }
    }

    return applyHouseRoomEffectiveness([...buffs, ...roomBuffs], rooms);
  };

  if (!showMeditate) {
    return null;
  }

  const qiGain = qiPerDay * meditateDays;
  const qiChange = attemptAddQi(qiGain, { ...player });
  const buffs = getMeditateBuffs();
  const totalCost = costPerDay * meditateDays;

  // Calculate days needed to max out qi
  const maxQi = getMaxQi(player.realm, player.realmProgress);
  const { maxAffordableDays, maxSlider, maxDays } = computeMeditationDayCaps({
    qiPerDay,
    costPerDay,
    playerQi: player.qi,
    maxQi,
    money: inventory.money,
  });

  // Days remaining in the current month so a single click advances the
  // calendar to the start of the next month (and triggers the month-end
  // dialog). Clamped to the slider's hard cap so the value stays within the
  // range the slider can render, and to affordability so the resulting
  // meditation can actually be paid for.
  const daysToNextMonth = getDaysToNextMonth(calendar.day);
  const nextMonthDays = Math.min(daysToNextMonth, maxSlider, maxAffordableDays);

  // Projected finish date mirrors the `advanceDays` roll (30-day months, 12-month years).
  const finishDate = dateAfterDays(calendar, meditateDays);

  const beginMeditation = (days: number) => {
    if (days < 1) return;

    const qiGain = qiPerDay * days;
    const qiChange = attemptAddQi(qiGain, { ...player });
    const rooms = getRoomEffectivenessRooms();
    const buffs = getMeditateBuffs(days, rooms);
    const totalCost = costPerDay * days;

    playSfx('Confirm');

    setMeditationAnimation({
      startQi: player.qi,
      endQi: player.qi + qiChange.added,
    });

    const animDuration = getMeditationAnimDuration(qiChange.added, maxQi);

    setTimeout(() => {
      setMeditationAnimation(undefined);

      const newPlayer = { ...player };
      attemptAddQi(qiGain, newPlayer);

      newPlayer.monthBuffs = [...(newPlayer.monthBuffs ?? [])];
      for (const buff of buffs) {
        buff.stacks += days;

        const index = newPlayer.monthBuffs.findIndex((e) => e.name === buff.name);
        if (index >= 0) {
          buff.stacks += newPlayer.monthBuffs[index].stacks;
          newPlayer.monthBuffs[index] = buff;
        } else {
          newPlayer.monthBuffs.push({ ...buff });
        }
      }
      newPlayer.monthBuffs = applyHouseRoomEffectiveness(newPlayer.monthBuffs, rooms);

      if (totalCost > 0) {
        dispatch(removeMoney(totalCost));

        if (
          totalCost >= 30000 &&
          !(
            inventory.items.find((e) => e.name === empoweredMeditator.name) ||
            inventory.storage.find((e) => e.name === empoweredMeditator.name)
          )
        ) {
          dispatch(addItem({ name: empoweredMeditator.name, stacks: 1 }));
        }
      }

      dispatch(updatePlayer(newPlayer));
      dispatch(advanceDays(days));
      addMetric('meditationDays', days);
      addMetric('meditationSessions');
      addMetric('meditationQiGained', qiChange.added);
      addMetric('meditationDaysByHouse/' + houseBuilding.houseDef.name, days);
      addMetric('qiOverflowed', qiChange.lost);
    }, animDuration * 1000);
  };

  return (
    <GameDialog
      id="house-meditate"
      showBackdrop
      onClose={() => setShowMeditate(false)}
      width="sm"
      height="50vh"
      removePad
      title={t('Meditate')}
    >
      <GameFlowBinding
        flow={() =>
          defineGameFlow(
            z
              .object({
                days: z.number().int().min(1).max(maxSlider),
                maxCost: z.number().finite().nonnegative(),
              })
              .strict(),
            {
              name: 'meditate',
              description:
                'Meditate for a specified number of days with a total price ceiling. Uses normal qi caps, buffs, animation and calendar progression.',
              priority: 0,
              state: {
                qi: player.qi,
                maxQi,
                qiPerDay,
                costPerDay,
                money: inventory.money,
                maxAffordableDays,
                maxDays: maxSlider,
              },
              options: [],
              plan: ({ days, maxCost }) => {
                const cost = costPerDay * days;
                if (cost > maxCost || cost > inventory.money)
                  throw new Error('Meditation exceeds available money or maxCost.');
                const gain = attemptAddQi(qiPerDay * days, { ...player });
                return {
                  summary: {
                    days,
                    cost,
                    qiAdded: gain.added,
                    qiLost: gain.lost,
                    finishDate: dateAfterDays(calendar, days),
                  },
                  commit: () => beginMeditation(days),
                };
              },
            },
          )
        }
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          mx: 5,
          mt: 2,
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
            alignItems: 'center',
            justifyContent: 'space-between',
            mt: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: '120%',
                fontWeight: 600,
              }}
            >
              {parseTooltipLine(
                meditateDays >= DAYS_PER_YEAR
                  ? t('Meditation days: <gold>{days}</gold> ({time})', {
                      days: meditateDays,
                      time:
                        meditateDays >= DAYS_PER_YEAR * 2
                          ? `${Math.floor(meditateDays / DAYS_PER_YEAR)} years`
                          : '1 year',
                    })
                  : t('Meditation days: <gold>{days}</gold>', {
                      days: meditateDays,
                    }),
              )}
            </Typography>
            <Typography
              sx={{
                fontSize: '100%',
                color: 'text.secondary',
              }}
            >
              {parseTooltipLine(
                t(
                  'Finishes: Year <gold>{year}</gold> Month <gold>{month}</gold> Day <gold>{day}</gold>',
                  {
                    year: String(finishDate.year),
                    month: String(finishDate.month),
                    day: String(finishDate.day),
                  },
                ),
              )}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <GameButton
              onClick={() => setMeditateDays(nextMonthDays)}
              disabled={daysToNextMonth <= 0 || nextMonthDays <= 0}
              sx={{ minHeight: '30px', ml: 2, py: 0, fontSize: '90%', whiteSpace: 'nowrap' }}
            >
              {t('Next Month')}
            </GameButton>
            <GameButton
              onClick={() => setMeditateDays(maxDays)}
              sx={{ minHeight: '30px', py: 0, fontSize: '90%', whiteSpace: 'nowrap' }}
              disabled={player.qi >= maxQi}
            >
              {t('Max Qi')}
            </GameButton>
          </Box>
        </Box>
        <Box>
          <Slider
            defaultValue={1}
            onChange={(_, v) => setMeditateDays(Array.isArray(v) ? v[0] : v)}
            value={meditateDays}
            shiftStep={10}
            step={1}
            marks
            min={1}
            max={maxSlider}
            sx={{ color: 'black' }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            mt: 5,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
            }}
          >
            {parseTooltipLine(
              t('Spirit Stone Cost: <gold>{cost}</gold>', {
                cost: formatNumber(totalCost),
              }),
            )}
          </Typography>
          <Diamond
            sx={{
              ml: 0.5,
              mr: 1,
              color: 'gold',
              strokeWidth: '1px',
              alignSelf: 'center',
              width: '18px',
              height: '18px',
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
        </Box>
        <Typography
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 2,
          }}
        >
          {parseTooltipLine(
            qiChange.lost > 0
              ? t('Qi Gain: <gold>{gain}</gold> (<red>{overflow}</red> overflowed)', {
                  gain: formatNumber(qiChange.added),
                  overflow: formatNumber(qiChange.lost),
                })
              : t('Qi Gain: <gold>{gain}</gold>', {
                  gain: formatNumber(qiChange.added),
                }),
          )}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            mt: 2,
            minHeight: '40px',
            gap: '10px',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              alignSelf: 'center',
            }}
          >
            {t('Buff Gain')}:
          </Typography>
          {buffs.length > 0 ? (
            buffs.map((e) => (
              <BuffIcon
                key={e.name}
                buff={{ ...e, buffType: 'House' }}
                entity={getPlayerCombatEntity()}
              />
            ))
          ) : (
            <Typography
              sx={{
                alignSelf: 'center',
              }}
            >
              <i>{t('None')}</i>
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <GameButton
          keybinding="Enter"
          disabled={totalCost > inventory.money}
          onClick={() => beginMeditation(meditateDays)}
          sx={{ alignSelf: 'center', my: 3 }}
        >
          {t('Begin Meditation ({days} [[{days} | 1 : day | days]])', {
            days: meditateDays,
          })}
        </GameButton>
      </Box>
    </GameDialog>
  );
};

export default MeditationDialog;
