import { getEffectivePhysicalStats } from '../../../util/getEffectivePhysicalStats';
import { getForgedPathDisplayName } from '../../../types/forgeThreshold';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { useContext, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { GameButton } from '../../../components/mui/GameButton';
import {
  meridianCleansingNeedle,
  castellanMeridianCore,
} from '../../../data/items/breakthrough/meridianOpening';
import { forgedStats } from '../../../data/thresholdEffects/forgedStats';
import type { AppDispatch, RootState } from '../../../store';
import {
  awakenMeridianStat,
  openMeridianChannels,
  placeMeridianNeedle,
} from '../../../store/slices/meridianOpeningActions';
import { physicalStatistics, statToName, type PhysicalStatistic } from '../../../types';
import { getAwakenedPath } from '../../../util/getMeridianEffects';
import { t } from '../../../util/translation';
import { meridianLocations } from './meridianLocations';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { MERIDIAN_OPENING_DURATION_MS, MERIDIAN_OPENING_IMPACT_MS } from './meridianOpeningUtils';
import { isMeridianOpeningButtonDisabled } from '../../../util/meridianOpening';
import { MeridianAwakeningDialog } from './MeridianAwakeningDialog';
import { BreakthroughSlot } from '../BreakthroughSlot';
import { getAllowedSlotItems } from '../../../util/getAllowedSlotItems';
import { getFullItem } from '../../../util/getFullItem';
import { forgingCircle } from '../bodyForging/bodyForgingLayout';
import { BodyStatLabels } from '../bodyForging/BodyStatLabels';
import ForgingCircle from '../bodyForging/ForgeStatButtons';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { ItemTooltipWithLocation } from '../../../components/tooltip/ItemTooltipWithLocation';
import { useCultivationAudio } from '../useCultivationAudio';

const AUTO_PLACE_STEP_MS = 180;

interface Props {
  onOpeningStart?: () => void;
  onOpeningComplete?: () => void;
}

export function MeridianOpeningSlots({ onOpeningStart, onOpeningComplete }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { ready: audioReady, play: playAudio } = useCultivationAudio();
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const forged = physicalStatistics.filter(
    (stat) => breakthrough.bodyForging?.forging?.forgedStats[stat],
  );
  const [selectedStat, setSelectedStat] = useState<PhysicalStatistic>();
  const [placing, setPlacing] = useState(false);
  const [opening, setOpening] = useState(false);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [announcement, setAnnouncement] = useState('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const placingRef = useRef(false);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      clearTimeout(openingTimer.current);
    },
    [],
  );
  const needleStock = inventory.items
    .filter((item) => item.name === meridianCleansingNeedle.name)
    .reduce((sum, item) => sum + (item.stacks ?? 1), 0);
  const coreStock = inventory.items
    .filter((item) => item.name === castellanMeridianCore.name)
    .reduce((sum, item) => sum + (item.stacks ?? 1), 0);
  const emptySlots = meridianLocations.flatMap((_, i) =>
    breakthrough.meridianOpening?.[i] ? [] : [i],
  );
  const opened = breakthrough.greaterMeridianOpening?.open && emptySlots.length === 0;
  useEffect(() => {
    if (opened) return;
    clearTimeout(openingTimer.current);
    openingTimer.current = undefined;
    setOpening(false);
    onOpeningComplete?.();
    setSelectedStat(undefined);
  }, [opened, onOpeningComplete]);

  const allowedNeedles = new Set(getAllowedSlotItems('meridianOpening').minorMeridian ?? []);
  const validNeedles = inventory.items
    .filter((item) => allowedNeedles.has(item.name))
    .map(getFullItem);
  const place = (index: number) => {
    if (dispatch(placeMeridianNeedle(index))) playSfx('BreakthroughItemSet');
  };
  const autoPlace = () => {
    if (placingRef.current) return;
    const slots = emptySlots.slice(0, needleStock);
    if (!slots.length) return;
    placingRef.current = true;
    setPlacing(true);
    timers.current = slots.map((index, step) =>
      setTimeout(() => {
        place(index);
        if (step === slots.length - 1) {
          placingRef.current = false;
          setPlacing(false);
          timers.current = [];
        }
      }, step * AUTO_PLACE_STEP_MS),
    );
  };
  const activePathName = selectedStat ? getAwakenedPath(breakthrough, selectedStat) : undefined;

  return (
    <Box sx={{ position: 'absolute', inset: 0 }}>
      {!opened && emptySlots.length > 0 && (
        <Box sx={{ position: 'absolute', top: '8%', left: '5%', zIndex: 2 }}>
          <GameButton size="small" disabled={placing || !needleStock} onClick={autoPlace}>
            <Box sx={{ textAlign: 'center' }}>
              {t(placing ? 'Placing' : 'Place Needles')}
              <Typography sx={{ fontSize: '70%', mt: '-10px' }} aria-live="polite">
                {t('{count} / {total}', {
                  count: meridianLocations.length - emptySlots.length,
                  total: meridianLocations.length,
                })}
              </Typography>
            </Box>
          </GameButton>
        </Box>
      )}
      {(!opened || opening) &&
        meridianLocations.map((position, index) => (
          <Box
            key={index}
            style={position}
            sx={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
              opacity: opening ? 0 : 1,
              transition: 'opacity 500ms ease-out',
              pointerEvents: opening ? 'none' : undefined,
            }}
          >
            <BreakthroughSlot
              title=""
              slotIndex={index}
              valid={validNeedles}
              size={25}
              disabled={placing || opening}
              currentSelector={(state) => {
                const name = state.meridianOpening?.[index];
                return name ? { name } : undefined;
              }}
              equipTransform={(state, item) => {
                state.meridianOpening = [...(state.meridianOpening ?? [])];
                state.meridianOpening[index] = item?.name;
              }}
            />
          </Box>
        ))}
      {!opened && emptySlots.length === 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: '67%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 2,
          }}
        >
          <GameTooltip
            provider={() => (
              <ItemTooltipWithLocation
                item={castellanMeridianCore}
                location="Defeat the Goldwalker Castellan in the Yinying Mine."
              />
            )}
          >
            <Box component="span" sx={{ display: 'inline-flex' }}>
              <GameButton
                fancyBorder
                disabled={
                  !audioReady ||
                  placing ||
                  coreStock < 1 ||
                  isMeridianOpeningButtonDisabled(breakthrough.meridianOpening)
                }
                onClick={() => {
                  if (dispatch(openMeridianChannels())) {
                    if (quality !== 'off' && !accessibilityMode && !reducedMotion) {
                      playAudio('opening');
                      setOpening(true);
                      onOpeningStart?.();
                      openingTimer.current = setTimeout(() => {
                        openingTimer.current = setTimeout(() => {
                          openingTimer.current = undefined;
                          setOpening(false);
                          onOpeningComplete?.();
                          setAnnouncement(t('Meridians opened'));
                        }, MERIDIAN_OPENING_DURATION_MS - MERIDIAN_OPENING_IMPACT_MS);
                      }, MERIDIAN_OPENING_IMPACT_MS);
                    } else {
                      playAudio('awakening');
                      setAnnouncement(t('Meridians opened'));
                    }
                  }
                }}
              >
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.25,
                    py: 0.5,
                  }}
                >
                  <Box component="span">{t('Open Meridians')}</Box>
                  <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Box
                      component="img"
                      src={castellanMeridianCore.icon}
                      alt=""
                      sx={{ width: 20, height: 20, objectFit: 'contain' }}
                    />
                    <Box
                      component="span"
                      sx={{
                        fontSize: '70%',
                        lineHeight: 1.2,
                        color: coreStock < 1 ? 'error.main' : 'text.secondary',
                      }}
                    >
                      {t('{owned} / {required}', { owned: coreStock, required: 1 })}
                    </Box>
                  </Box>
                </Box>
              </GameButton>
            </Box>
          </GameTooltip>
        </Box>
      )}
      {opened && !opening && (
        <Box
          sx={{
            position: 'absolute',
            left: `${(-forgingCircle.x / forgingCircle.size) * 100}%`,
            top: `${(-forgingCircle.y / forgingCircle.size) * 100}%`,
            width: `${(1000 / forgingCircle.size) * 100}%`,
            aspectRatio: '1000 / 850',
            pointerEvents: 'none',
          }}
        >
          <BodyStatLabels
            animateIn={quality !== 'off' && !accessibilityMode && !reducedMotion}
            stats={forged}
            isActive={(stat) => getAwakenedPath(breakthrough, stat) !== undefined}
            renderLabel={(stat) => (
              <ForgingCircle
                statName={stat}
                forged={getAwakenedPath(breakthrough, stat) !== undefined}
                ariaLabel={t('{stat} awakening', { stat: t(statToName[stat], {}, 'physicalStat') })}
                onSelect={() => {
                  setSelectedStat(stat);
                  playSfx('Confirm');
                }}
              />
            )}
          />{' '}
        </Box>
      )}
      <Box
        component="span"
        role="status"
        sx={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {announcement}
      </Box>
      {selectedStat && (
        <MeridianAwakeningDialog
          stat={selectedStat}
          value={getEffectivePhysicalStats(player.physicalStats, breakthrough)[selectedStat]}
          activePathName={activePathName}
          onClose={() => setSelectedStat(undefined)}
          onSelect={(pathName) => {
            if (pathName === activePathName) {
              setSelectedStat(undefined);
              return;
            }
            if (dispatch(awakenMeridianStat(selectedStat, pathName))) {
              playAudio('awakening');
              setSelectedStat(undefined);
              setAnnouncement(
                t('{name} awakened', {
                  name: t(
                    getForgedPathDisplayName(
                      forgedStats[selectedStat].paths[pathName],
                      getEffectivePhysicalStats(player.physicalStats, breakthrough)[selectedStat],
                      forgedStats[selectedStat].thresholds,
                    ),
                  ),
                }),
              );
            }
          }}
        />
      )}
    </Box>
  );
}
