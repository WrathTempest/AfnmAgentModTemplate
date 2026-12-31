import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, styled, SvgIconTypeMap } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { ArcLayout } from '../../components/mui/ArcLayout';
import { GameButton } from '../../components/mui/GameButton';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { MemoBubbles } from '../cultivation/MemoBubbles';
import { HouseBuilding, HouseBuildingState } from '../../types/location';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { OverridableComponent } from '@mui/material/OverridableComponent';
import { Room } from '../../types/house';
import { SoundEffectName } from '../../types/audio';
import {
  Carpenter,
  DeleteForever,
  EmojiEvents,
  HomeRepairService,
  SelfImprovement,
  Shower,
  WaterDrop,
} from '@mui/icons-material';
import { CoreFormationBodySlots } from '../cultivation/coreFormation/CoreFormationBodySlots';
import { PillarCreationBodySlots } from '../cultivation/pillarCreation/PillarCreationBodySlots';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { roomMap } from '../../data/house/rooms';
import { getRoomEffectivenessBonus } from '../../util/getRoomEffectivenessBonus';
import { t } from '../../util/translation';

import meridian1 from '../../assets/screens/cultivation/meridian3.png';
import cracks from '../../assets/screens/cultivation/cracks.png';
import { Item } from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { useGameFlags } from '../../components/hooks/useGameFlags';

const RoomButton = styled(GameButton)({
  fontSize: '120%',
  whiteSpace: 'nowrap',
  minWidth: '250px',
  height: '50px',
  fontWeight: 100,
  border: '3px solid #d4af37',
  background: 'rgb(30,30,30)',
  color: '#f4e4bc',
  position: 'relative',
  transform: 'translate(-10%, -50%)',
  '&:hover': {
    border: '3px solid #ffd700',
    color: '#ffd700',
    background: 'rgb(40,40,40)',
  },
  '&:disabled': {
    background: 'rgb(10,10,10)',
    border: '3px solid rgba(212, 175, 55, 0.5)',
  },
  pointerEvents: 'all',
});

interface RoomButtonDef {
  name: string;
  secondaryName?: string;
  icon: OverridableComponent<SvgIconTypeMap<{}, 'svg'>>;
  onClick: () => void;
}

interface CultivationChamberProps {
  art?: Item;
  dropletCount: number;
  qiPerDay: number;
  selectedRoom?: { room: Room; index: number; demolishable: boolean };
  selectedEmptyRoom?: number;
  showCondense: boolean;
  showMeditate: boolean;
  showStorage: 'choice' | 'deposit' | 'withdraw' | undefined;
  showTrophy: boolean;
  setShowMeditate: (show: boolean) => void;
  playSfx: (sound: SoundEffectName) => void;
  houseBuilding: HouseBuilding;
  houseState: HouseBuildingState;
  setShowMeditationChamber: (show: boolean) => void;
  setShowCondense: (show: boolean) => void;
  setShowTrophy: (show: boolean) => void;
  setShowStorage: (mode: 'choice' | 'deposit' | 'withdraw' | undefined) => void;
  setShowCleanse: (show: boolean) => void;
  setSelectedRoom: (room: { room: Room; index: number; demolishable: boolean } | undefined) => void;
  setSelectedEmptyRoom: (index: number) => void;
  setDemolishRoom: (index: number) => void;
}

const CultivationChamber: React.FC<CultivationChamberProps> = ({
  art,
  dropletCount,
  qiPerDay,
  selectedRoom,
  selectedEmptyRoom,
  showCondense,
  showMeditate,
  showStorage,
  showTrophy,
  setShowMeditate,
  playSfx,
  houseBuilding,
  houseState,
  setShowMeditationChamber,
  setShowCondense,
  setShowTrophy,
  setShowStorage,
  setShowCleanse,
  setSelectedRoom,
  setSelectedEmptyRoom,
  setDemolishRoom,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  const createRoomButton = (buttonDef: RoomButtonDef, left: boolean) => {
    const Icon = buttonDef.icon;
    return (
      <RoomButton
        onClick={buttonDef.onClick}
        sx={{
          position: 'relative',
          display: 'flex',
          gap: '10px',
          height: '50px',
        }}
        style={{
          flexDirection: left ? 'row' : 'row-reverse',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            height: '100%',
            minWidth: 0,
          }}
        >
          <ResponsiveTypography
            sizeToContent={Boolean(buttonDef.secondaryName)}
            fontSize={buttonDef.secondaryName ? '82%' : undefined}
            sx={{
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
            style={{
              lineHeight: buttonDef.secondaryName ? 1.05 : undefined,
              opacity: buttonDef.name === 'Empty Room' ? 0.7 : undefined,
            }}
          >
            {t(buttonDef.name)}
          </ResponsiveTypography>
          {buttonDef.secondaryName && (
            <ResponsiveTypography
              sizeToContent
              fontSize="68%"
              sx={{
                lineHeight: 1,
                opacity: 0.75,
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t(buttonDef.secondaryName)}
            </ResponsiveTypography>
          )}
        </Box>
        <Icon
          sx={{
            color: 'white',
            opacity: 0.5,
          }}
        />
      </RoomButton>
    );
  };

  const getButtonDefs = (): {
    left: RoomButtonDef[];
    right: RoomButtonDef[];
  } => {
    const left: RoomButtonDef[] = [];
    const right: RoomButtonDef[] = [];

    left.push({
      name: t('Meditation Chamber'),
      icon: SelfImprovement,
      onClick: () => {
        setShowMeditationChamber(true);
        playSfx('ChangeTab');
      },
    });

    if (art?.kind === 'condensation_art' && breakthrough.qiCondensation?.vessel) {
      left.push({
        name: t('Condensation Chamber'),
        icon: WaterDrop,
        onClick: () => {
          setShowCondense(true);
          playSfx('ChangeTab');
        },
      });
    }

    left.push({
      name: t('Trophy Cabinet'),
      icon: EmojiEvents,
      onClick: () => {
        setShowTrophy(true);
        playSfx('ChangeTab');
      },
    });
    left.push({
      name: t('Storage Chest'),
      icon: HomeRepairService,
      onClick: () => {
        setShowStorage('choice');
        playSfx('ChangeTab');
      },
    });
    left.push({
      name: t('Cleansing Chamber'),
      icon: Shower,
      onClick: () => {
        setShowCleanse(true);
        playSfx('ChangeTab');
      },
    });

    const roomBonus =
      100 *
      getRoomEffectivenessBonus([
        ...houseBuilding.houseDef.fixedRooms,
        ...houseState.houseData.rooms.map((room) =>
          room && room.buildingMonths <= 0 ? roomMap[room.name] : undefined,
        ),
      ]);
    const previewRoom = (room: Room): Room =>
      room.kind === 'buff'
        ? {
            ...room,
            buffs: room.buffs.map((buff) => ({
              ...buff,
              additionalVariables: { ...buff.additionalVariables, roomEffectiveness: roomBonus },
            })),
          }
        : room.kind === 'crafting'
          ? {
              ...room,
              buffs: room.buffs.map((buff) => ({
                ...buff,
                additionalVariables: { ...buff.additionalVariables, roomEffectiveness: roomBonus },
              })),
            }
          : room;

    for (let i = 0; i < houseBuilding.houseDef.fixedRooms.length; i++) {
      const roomDef = houseBuilding.houseDef.fixedRooms[i];
      right.push({
        name: roomDef.name,
        icon: roomDef.icon,
        onClick: () => {
          playSfx('ChangeTab');
          setSelectedRoom({ room: previewRoom(roomDef), index: i, demolishable: false });
        },
      });
    }

    const roomCount = Math.max(
      evalExp(houseBuilding.houseDef.freeRooms, flags),
      houseState.houseData.rooms.findLastIndex((room) => room !== undefined) + 1,
    );
    for (let i = 0; i < roomCount; i++) {
      const roomDef = houseState.houseData.rooms[i];

      if (roomDef) {
        const actual = roomMap[roomDef.name];
        if (!actual) {
          continue;
        }

        if (roomDef.buildingMonths > 0) {
          right.push({
            name: t('Building: {months} [[{months} | 1 : month | months]] remaining', {
              months: roomDef.buildingMonths,
            }),
            secondaryName: actual.name,
            icon: DeleteForever,
            onClick: () => {
              setDemolishRoom(i);
              playSfx('ChangeTab');
            },
          });
        } else {
          right.push({
            name: actual.name,
            icon: actual.icon,
            onClick: () => {
              playSfx('ChangeTab');
              setSelectedRoom({ room: previewRoom(actual), index: i, demolishable: true });
            },
          });
        }
      } else {
        right.push({
          name: t('Empty Room'),
          icon: Carpenter,
          onClick: () => {
            playSfx('ChangeTab');
            setSelectedEmptyRoom(i);
          },
        });
      }
    }

    return { left, right };
  };

  const getRealmVfx = () => {
    if (player.realm === 'bodyForging') {
      return (
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(cracks)})`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            opacity: 0.2,
            backgroundSize: '400px',
          }}
        />
      );
    } else if (player.realm === 'meridianOpening') {
      return (
        <Box
          component="img"
          src={meridian1}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            opacity: 0.7,
          }}
        />
      );
    } else if (player.realm === 'coreFormation') {
      return (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <CoreFormationBodySlots />
        </Box>
      );
    } else if (player.realm === 'pillarCreation') {
      return (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            pointerEvents: 'all',
          }}
        >
          <PillarCreationBodySlots />
        </Box>
      );
    }

    return null;
  };

  const buttonDefs = getButtonDefs();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        flexGrow: 1,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignSelf: 'center',
          mt: '-50px',
          position: 'relative',
        }}
      >
        <Box
          style={cssVariableStyle({
            '--afnm-cultivationchamber-13-0': createGoldenCrosshatchPreset('largeCircle'),
          })}
          sx={{
            position: 'relative',
            width: '500px',
            height: '500px',
            alignSelf: 'center',

            background: `
              radial-gradient(
                circle,
                rgb(10, 6, 4) 0%,
                rgb(15, 10, 6) 20%,
                rgb(20, 13, 8) 40%,
                rgb(25, 16, 10) 60%,
                rgb(30, 19, 12) 80%,
                rgb(35, 22, 14) 100%
              )
            `,

            border: '8px solid #d4af37',
            borderRadius: '50%',

            boxShadow: `
              inset 0 8px 16px rgba(0, 0, 0, 0.5),
              inset 0 -8px 16px rgba(0, 0, 0, 0.7),
              inset 8px 0 16px rgba(0, 0, 0, 0.3),
              inset -8px 0 16px rgba(0, 0, 0, 0.3),
              0 4px 12px rgba(0, 0, 0, 0.4),
              0 0 20px rgba(212, 175, 55, 0.3)
            `,

            '&::before': {
              content: '""',
              position: 'absolute',
              top: '0',
              left: '0',
              right: '0',
              bottom: '0',
              background: 'var(--afnm-cultivationchamber-13-0)',
              mask: `
                radial-gradient(
                  circle at center,
                  transparent 0%,
                  transparent 35%,
                  rgba(0,0,0,0.1) 45%,
                  rgba(0,0,0,0.3) 60%,
                  rgba(0,0,0,0.7) 75%,
                  black 85%,
                  transparent 95%,
                  transparent 100%
                )
              `,
              WebkitMask: `
                radial-gradient(
                  circle at center,
                  transparent 0%,
                  transparent 35%,
                  rgba(0,0,0,0.1) 45%,
                  rgba(0,0,0,0.3) 60%,
                  rgba(0,0,0,0.7) 75%,
                  black 85%,
                  transparent 95%,
                  transparent 100%
                )
              `,
              borderRadius: '50%',
              pointerEvents: 'none',
            },

            '&::after': {
              content: '""',
              position: 'absolute',
              top: '6px',
              left: '6px',
              right: '6px',
              bottom: '6px',
              border: '2px solid rgba(212, 175, 55, 0.4)',
              borderRadius: '50%',
              pointerEvents: 'none',
            },
          }}
        >
          {art?.kind === 'condensation_art' && (
            <Box
              component="img"
              src={art.patternBg}
              style={{
                opacity: art.patternOpacity * 0.75,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: '0px',
                left: '0px',
                objectFit: 'cover',
                animation: `rotatePattern 120s linear infinite`,

                [`@keyframes rotatePattern`]: {
                  '0%': {
                    transform: `rotate3d(0,0,1,0turn)`,
                  },
                  '100%': {
                    transform: `rotate3d(0,0,1,1turn)`,
                  },
                },
              }}
            />
          )}

          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              containerType: 'size',
              borderRadius: '50%',
              overflow: 'hidden',
              opacity: 0.7,
            }}
          >
            <MemoBubbles />
          </Box>

          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              containerType: 'size',
              borderRadius: '50%',
              overflow: 'hidden',
            }}
          >
            {getRealmVfx()}
          </Box>

          {[...Array(dropletCount).keys()].map((e) => (
            <Box
              key={`${dropletCount}${e}`}
              style={{
                animationDelay: `-${(20 / dropletCount) * e}s`,
              }}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                animation: `rotateDroplet 20s linear infinite`,

                [`@keyframes rotateDroplet`]: {
                  '0%': {
                    transform: `rotate3d(0,0,1,0turn) translate3d(200px,0,0)`,
                  },
                  '100%': {
                    transform: `rotate3d(0,0,1,1turn) translate3d(200px,0,0)`,
                  },
                },
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    background: 'gold',
                    borderRadius: '50%',
                    width: '15px',
                    height: '15px',
                    filter: 'blur(10px)',
                    transform: 'translate3d(-50%, -50%, 0)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    background: 'white',
                    borderRadius: '50%',
                    width: '15px',
                    height: '15px',
                    transform: 'translate3d(-50%, -50%, 0)',
                  }}
                />
              </Box>
            </Box>
          ))}

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'The <name>Qi</name> that can be gained per day of meditating here. Can be increased by collecting more <name>Trophies</name>, upgrading the Meditation Chamber <name>Qi Density Formation</name>, and increasing your <name>Qi Absorption</name>. Currently <num>{qiPerDay}</num> per day.',
                      { qiPerDay: formatNumber(qiPerDay) },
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
                position: 'absolute',
                width: '100%',
                top: '-30px',
                zIndex: 10,
              }}
            >
              <Box
                style={cssVariableStyle({
                  '--afnm-cultivationchamber-26-0': createGoldenCrosshatchPreset('smallBox'),
                })}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',

                  background: `
                    radial-gradient(
                      ellipse at center,
                      rgb(10, 6, 4) 0%,
                      rgb(15, 10, 6) 30%,
                      rgb(20, 13, 8) 50%,
                      rgb(25, 16, 10) 70%,
                      rgb(30, 19, 12) 100%
                    )
                  `,

                  alignSelf: 'center',
                  borderRadius: '5px',
                  border: '2px solid #d4af37',

                  boxShadow: `
                    inset 0 2px 4px rgba(0, 0, 0, 0.3),
                    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                    0 2px 4px rgba(0, 0, 0, 0.3),
                    0 0 8px rgba(212, 175, 55, 0.2)
                  `,

                  position: 'relative',

                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    bottom: '0',
                    width: '50%',
                    background: 'var(--afnm-cultivationchamber-26-0)',
                    mask: `
                      linear-gradient(90deg,
                        transparent 0%,
                        transparent 40%,
                        black 100%
                      )
                    `,
                    WebkitMask: `
                      linear-gradient(90deg,
                        transparent 0%,
                        transparent 40%,
                        black 100%
                      )
                    `,
                    borderRadius: '5px',
                    pointerEvents: 'none',
                  },

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '2px',
                    left: '2px',
                    right: '2px',
                    bottom: '2px',
                    border: '1px solid rgba(212, 175, 55, 0.4)',
                    borderRadius: '3px',
                    pointerEvents: 'none',
                  },

                  '& > *': {
                    position: 'relative',
                    zIndex: 1,
                  },
                }}
              >
                <Typography
                  sx={{
                    pr: 2,
                    lineHeight: '5px',
                    fontSize: '90%',
                    color: '#f4e4bc',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t('Qi Density')}
                </Typography>
                <Typography
                  sx={{
                    px: 2,
                    fontSize: '150%',
                    textAlign: 'center',
                    color: '#f4e4bc',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',
                  }}
                >
                  {parseTooltipLine(
                    t('<gold>{qiPerDay}</gold> per day', {
                      qiPerDay: formatNumber(qiPerDay),
                    }),
                  )}
                </Typography>
              </Box>
            </Box>
          </GameTooltip>

          <ArcLayout
            radius={263}
            angleStart={-105}
            arcLength={-170}
            sx={{ position: 'absolute', top: '50%', left: '6%', zIndex: 5 }}
          >
            {[<Box />, ...buttonDefs.left.map((e) => createRoomButton(e, true)), <Box />]}
          </ArcLayout>

          <ArcLayout
            radius={263}
            angleStart={-75}
            arcLength={170}
            sx={{ position: 'absolute', top: '50%', left: '50%', zIndex: 5 }}
          >
            {[<Box />, ...buttonDefs.right.map((e) => createRoomButton(e, false)), <Box />]}
          </ArcLayout>

          <GameButton
            keybinding={
              !selectedRoom &&
              selectedEmptyRoom === undefined &&
              !showCondense &&
              !showMeditate &&
              !showStorage &&
              !showTrophy
                ? 'Enter'
                : undefined
            }
            onClick={() => {
              setShowMeditate(true);
              playSfx('ChangeTab');
            }}
            sx={{
              position: 'absolute',
              bottom: 0,
              px: 5,
              left: '50%',
              transform: 'translate3d(-50%, 50%, 0)',
              fontSize: '200%',
              whiteSpace: 'nowrap',
              fontWeight: 100,
              zIndex: 10,
            }}
          >
            {t('Meditate')}
          </GameButton>
        </Box>
      </Box>
    </Box>
  );
};

export default CultivationChamber;
