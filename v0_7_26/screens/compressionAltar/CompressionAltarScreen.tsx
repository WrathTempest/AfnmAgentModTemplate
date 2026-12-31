import { addMetric } from '../../util/playerMetrics';
import { recordItemUse } from '../../util/activityMetrics';
import { Avatar, Badge, Box, Typography } from '@mui/material';
import React, { useMemo } from 'react';
import { cloneDeep } from 'lodash';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { navigate } from '../../store/slices/screenSlice';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { t, tr } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';

import background from '../../assets/screens/altar/background.png';
import goldenCoreImg from '../../assets/screens/cultivation/corePearl.png';
import { ArcLayout } from '../../components/mui/ArcLayout';
import { GameButton } from '../../components/mui/GameButton';
import { CompressionAltarBuilding, buildingTypeToName } from '../../types/location';
import { setActiveAltarHouse } from '../../store/slices/houseSlice';
import {
  compressionAltarBuff,
  compressionAltarBreakthroughReward,
} from '../../data/house/compressionAltarRoom';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { locationMap } from '../../data/locations/locations';
import { GameEvent } from '../../types/event';
import { startEvent } from '../../store/slices/event/eventSlice';
import { compressionAltar } from '../../data/locations/coreFormation/compressionAltar';
import { coreDemonPill } from '../../data/items/breakthrough/coreDemonPill';
import ItemComponent from '../../components/game/ItemComponent';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { removeItem } from '../../store/slices/inventorySlice';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { Check, Close } from '@mui/icons-material';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getAltarRewardText } from './getAltarRewardText';
import { createCompressionAltarEnemy } from './createCompressionAltarEnemy';

/** Visual cap for the orbit of compression spheres. Compressions beyond this
 *  count keep adding bonuses but the arc just keeps glowing brighter rather
 *  than spawning more orbs. */
const SPHERE_COUNT = 9;

export const CompressionAltarScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const numCompressions = breakthrough.coreFormation?.compressions ?? 0;
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const corePills = inventory.items
    .filter((e) => e.name === coreDemonPill.name)
    .reduce((a, b) => a + b.stacks, 0);
  const requiredPills = numCompressions + 1;

  const locationName = useSelector((state: RootState) => state.location.current);
  const location = locationMap[locationName];
  // Issue #9369: during the router's fade transition, the previous screen
  // stays mounted; without this guard the altar briefly derives from the
  // location's own altar and exposes its compress button to spam-clicks.
  const screenScreen = useSelector((state: RootState) => state.screen.screen);

  // A house-room altar is keyed by house name rather than location. When set,
  // the enemy buff and breakthrough reward come from the shared compression
  // altar room constants, and beaten tracking uses the house name.
  const activeAltarHouse = useSelector((state: RootState) => state.house.activeAltarHouse);
  const houseMode = Boolean(activeAltarHouse);

  const locationBuilding: CompressionAltarBuilding | undefined = location.buildings?.find(
    (e) => e.kind === 'altar',
  ) as CompressionAltarBuilding | undefined;

  const altarBuff = houseMode ? compressionAltarBuff : locationBuilding?.buff;
  const altarReward = houseMode
    ? compressionAltarBreakthroughReward
    : locationBuilding?.breakthroughReward;
  const altarKey = houseMode ? activeAltarHouse! : locationName;

  const beatenAltars = breakthrough.coreFormation?.beatenAltars ?? [];
  const isThisAltarBeaten = beatenAltars.includes(altarKey);
  // Each altar can be compressed at exactly once. Once beaten it is spent for
  // good, so the player must seek out a fresh altar to compress further.
  const blockedByAlreadyBeaten = isThisAltarBeaten;

  useDiscordPresence(t('Compressing Core'));

  // Visual brightness scales with compressions. Up to 9: 0..1. Past 9: extra
  // glow stacks on top, capped at +1.0 of additional brightness/saturation.
  const baseFill = Math.min(1, numCompressions / SPHERE_COUNT);
  const overFill = Math.max(0, Math.min(1, (numCompressions - SPHERE_COUNT) / SPHERE_COUNT));
  const coreBrightness = 1 + overFill * 1.2;
  const coreSaturation = 1 + overFill * 1.5;
  const haloOpacity = baseFill * 0.6 + overFill * 0.4;
  const sphereBrightness = 1 + overFill * 1.5;
  const sphereSaturation = 1.8 + overFill * 1.5;
  const sphereGlow =
    overFill > 0 ? `0 0 ${6 + overFill * 14}px rgba(255, 215, 0, ${0.4 + overFill * 0.5})` : 'none';

  const rewardLine = getAltarRewardText(altarReward);

  // Build the altar enemy once so both the buff tooltip and the combat event
  // resolve stats against the same entity. Previously the tooltip was
  // computed against the player, which made power-scaling buffs (e.g. the
  // Shen Tian altar's Meditative Detonation) display a value roughly
  // enemy-power/player-power smaller than the actual in-fight damage. The
  // flags dependency matches handleEnemySetup's contract, which feeds the
  // current game flags into createEnemyCombatEntity for image resolution.
  const flags = useGameFlags();
  const altarEnemy = useMemo(() => {
    if (!altarBuff) return undefined;
    return createCompressionAltarEnemy(altarBuff, numCompressions);
  }, [altarBuff, numCompressions]);
  const altarEnemyCombatEntity = useMemo(
    () => (altarEnemy ? createEnemyCombatEntity(altarEnemy, flags.flags) : undefined),
    [altarEnemy, flags],
  );

  if (!altarBuff || !altarReward) {
    return null;
  }

  if (screenScreen !== 'altar') {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect="chromatic" />
      <GameDialog
        id="compression-altar"
        onClose={() => {
          // In house mode `inHouse` stays true, so navigating to 'location'
          // resolves back to the house screen (see determineCurrentScreen).
          if (houseMode) {
            dispatch(setActiveAltarHouse(undefined));
          }
          dispatch(navigate('location'));
        }}
        closeSfx="BuildingLeave"
        width="md"
        height="70vh"
        title={t(buildingTypeToName.altar)}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            pt: 5,
            flexGrow: 1,
            gap: 1,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '90%',
              opacity: 0.8,
            }}
          >
            {t(
              'To achieve one compression, fight and defeat the Unformed Core within this altar. Each altar can be used only once, makes the fight harder in a different way, and grows more challenging with every compression you have completed. Compressing at an altar also grants a bonus to your breakthrough.',
            )}
          </Typography>

          <Box
            sx={{
              flexGrow: 1,
            }}
          />

          <Box
            sx={{
              alignSelf: 'center',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,223,0,0.3)',
              }}
            />

            <Box
              style={{
                filter: `blur(${15 + overFill * 10}px) brightness(${coreBrightness})`,
                opacity: haloOpacity,
              }}
              sx={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                background: 'yellow',
              }}
            />

            <Box
              component="img"
              src={goldenCoreImg}
              style={{
                opacity: Math.min(1, baseFill + overFill * 0.5),
                filter: `brightness(${coreBrightness}) saturate(${coreSaturation})`,
              }}
              sx={{
                width: '150px',
                height: '150px',
                objectFit: 'contain',
                transform: 'translate(0px,0px)',
              }}
            />
            <ArcLayout
              radius={100}
              angleStart={-90}
              arcLength={360}
              sx={{ position: 'absolute', left: '50%', top: '50%' }}
            >
              {Array.from({ length: SPHERE_COUNT }, (_, i) => i).map((e) =>
                e < numCompressions ? (
                  <Box
                    key={e}
                    component="img"
                    src={goldenCoreImg}
                    sx={{
                      width: '20px',
                      height: '20px',
                      transform: 'translate(-50%, -50%)',
                      borderRadius: '50%',
                    }}
                    style={{
                      filter: `hue-rotate(-20deg) saturate(${sphereSaturation * 100}%) brightness(${sphereBrightness})`,
                      boxShadow: sphereGlow,
                    }}
                  />
                ) : (
                  <Box
                    key={e}
                    sx={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid rgba(255,223,0,0.3)',
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                ),
              )}
            </ArcLayout>

            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '500%',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: 'rgb(255, 241, 159)',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
              }}
            >
              {numCompressions}
            </Typography>
          </Box>

          <Box
            sx={{
              flexGrow: 1,
            }}
          />

          {!blockedByAlreadyBeaten ? (
            <>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '10px',
                  mt: 1,
                }}
              >
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('The Unformed Core fights with:')}
                </Typography>
                <GameTooltip
                  provider={() => (
                    <BuffTooltip
                      buff={{
                        ...altarBuff,
                        stacks: numCompressions + 1,
                      }}
                      additionalTooltip={tr(
                        'This is a buff carried by the <name>Unformed Core</name> when you compress your core at this altar',
                      )}
                      entity={altarEnemyCombatEntity!}
                    />
                  )}
                >
                  <Badge
                    badgeContent={
                      <Box
                        sx={{
                          background: 'black',
                          color: 'white',
                          borderRadius: '50%',
                          p: 0.25,
                          marginTop: '-15px',
                          marginRight: '20px',
                          width: '16px',
                          height: '16px',
                          border: '1px outset gold',
                        }}
                      >
                        <Typography
                          sx={{
                            textAlign: 'center',
                            fontSize: '90%',
                            lineHeight: '12px',
                            ml: '-1px',
                          }}
                        >
                          {numCompressions + 1}
                        </Typography>
                      </Box>
                    }
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  >
                    <Avatar
                      sx={{
                        width: '36px',
                        height: '36px',
                        border: '1px outset gold',
                        background: 'rgb(50,50,50)',
                      }}
                      src={altarBuff.icon}
                    />
                  </Badge>
                </GameTooltip>
              </Box>

              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t(
                          'The first time you compress your core at this altar, you will gain these additional bonuses during your core formation breakthrough. <name>{completed}</name>',
                          {
                            completed: isThisAltarBeaten ? t('Completed') : t('Not Completed'),
                          },
                        ),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '10px',
                    mt: 1,
                  }}
                >
                  <Typography
                    sx={{
                      alignSelf: 'center',
                    }}
                  >
                    {t('On first compression gain:')}
                  </Typography>
                  <Typography>{parseTooltipLine(t(rewardLine))}</Typography>
                  {isThisAltarBeaten ? (
                    <Check sx={{ color: 'lime' }} />
                  ) : (
                    <Close sx={{ color: 'rgb(255, 94, 0)' }} />
                  )}
                </Box>
              </GameTooltip>

              <Box
                sx={{
                  flexGrow: 1,
                }}
              />

              <Box
                sx={{
                  display: 'flex',
                  gap: '10px',
                }}
              >
                <Typography
                  sx={{
                    alignSelf: 'center',
                    flexGrow: 1,
                    flexBasis: 0,
                    textAlign: 'right',
                  }}
                >
                  {t('Requires:')}
                </Typography>
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={coreDemonPill}
                      equipped={undefined}
                      entity={undefined}
                      player={undefined}
                      craftingEntity={undefined}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={coreDemonPill} equipped={false} size="50px" />
                  </Box>
                </GameTooltip>
                <Typography
                  sx={{
                    alignSelf: 'center',
                    flexGrow: 1,
                    flexBasis: 0,
                  }}
                >
                  {t('x{requiredPills} ({corePills} held)', {
                    requiredPills: requiredPills,
                    corePills: corePills,
                  })}
                </Typography>
              </Box>
            </>
          ) : (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      t(
                        'The first time you compress your core at this altar, you will gain these additional bonuses during your core formation breakthrough. <name>{completed}</name>',
                        {
                          completed: isThisAltarBeaten ? t('Completed') : t('Not Completed'),
                        },
                      ),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '10px',
                  mt: 1,
                }}
              >
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('On first compression gain:')}
                </Typography>
                <Typography>{parseTooltipLine(t(rewardLine))}</Typography>
                {isThisAltarBeaten ? (
                  <Check sx={{ color: 'lime' }} />
                ) : (
                  <Close sx={{ color: 'rgb(255, 94, 0)' }} />
                )}
              </Box>
            </GameTooltip>
          )}

          {blockedByAlreadyBeaten && (
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '110%',
                mt: 1,
                color: 'lightgreen',
                px: 3,
              }}
            >
              {parseTooltipLine(
                t(
                  'This altar has already given its strength to your core. To compress further, seek out a <name>Compression Altar</name> you have not yet compressed at.',
                ),
              )}
            </Typography>
          )}

          <GameButton
            fancyBorder
            disabled={
              corePills < requiredPills ||
              player.injured ||
              blockedByAlreadyBeaten ||
              player.stances.length === 0
            }
            onClick={() => {
              const enemy = cloneDeep(altarEnemy!);

              const event: GameEvent = {
                location: compressionAltar.name,
                steps: [
                  {
                    kind: 'text',
                    text: t(
                      'You focus in on yourself, letting the power of the altar guide your mind in to where your unformed core awaits. Power begins to wrap around it, forcing it to compress, but it resists fiercely. You will need to fight it into submission.',
                    ),
                  },
                  {
                    kind: 'combat',
                    enemies: [enemy],
                    isSpar: true, // marks fight as a spar: HP/injury are restored after combat, but items/droplets are consumed
                    victory: [
                      {
                        kind: 'text',
                        text: t(
                          'Finally, the core gives in and the energies of the altar compress it into a smaller, denser form.',
                        ),
                      },
                      {
                        kind: 'analytics',
                        type: 'progression',
                        eventName: 'compression_' + (numCompressions + 1),
                      },
                      {
                        kind: 'analytics',
                        type: 'design',
                        eventName: 'compression_' + (numCompressions + 1) + ':success',
                        optionalName: location.name,
                      },
                      {
                        kind: 'compressCore',
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: t(
                          'The core resists your attempts to compress it, and you are flung out of your meditative trance. You will need to try again.',
                        ),
                      },
                      {
                        kind: 'analytics',
                        type: 'design',
                        eventName: 'compression_' + (numCompressions + 1) + ':failed',
                        optionalName: location.name,
                      },
                    ],
                  },
                ],
              };

              const started = dispatch(startEvent({ player, gameEvent: event }));
              if (!started) {
                return;
              }

              dispatch(removeItem({ name: coreDemonPill.name, stacks: requiredPills }));
              recordItemUse({ name: coreDemonPill.name, kind: 'pill' }, requiredPills);
              addMetric('compressionAttempts/' + location.name);
              addMetric('coreDemonPillsOffered', requiredPills);
            }}
            sx={{
              my: 2,
              alignSelf: 'center',
            }}
          >
            {t('Attempt Compression')}
            {blockedByAlreadyBeaten
              ? t(' (Already Drawn)')
              : corePills < requiredPills
                ? t(' (Missing Pill)')
                : player.injured
                  ? t(' (Injured)')
                  : player.stances.length === 0
                    ? t(' (No Stances)')
                    : ''}
          </GameButton>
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
