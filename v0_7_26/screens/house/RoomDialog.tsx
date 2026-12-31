import { addMetric } from '../../util/playerMetrics';
import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import { DeleteForever, Diamond } from '@mui/icons-material';
import { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { BuffIcon } from '../../components/game/BuffIcon';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { t } from '../../util/translation';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../components/tooltip/defaultCraftingState';
import { getItemCost } from '../../util/getItemCost';
import { navigate } from '../../store/slices/screenSlice';
import { setActiveAltarHouse, setActiveCraftingRoom } from '../../store/slices/houseSlice';
import { compressionAltarBreakthroughReward } from '../../data/house/compressionAltarRoom';
import { getAltarRewardText } from '../compressionAltar/getAltarRewardText';
import { addItem, removeMoney } from '../../store/slices/inventorySlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { RootState } from '../../store';
import { Room } from '../../types/house';
import { HouseBuilding } from '../../types/location';
import { getIconStroke } from '../../util/getIconStroke';

interface RoomDialogProps {
  selectedRoom: { room: Room; index: number; demolishable: boolean } | undefined;
  setSelectedRoom: (room: undefined) => void;
  setDemolishRoom: (index: number) => void;
  setCreatedTeleportSeal: (created: { sealCount: number } | false) => void;
  houseBuilding: HouseBuilding;
}

const RoomDialog: React.FC<RoomDialogProps> = ({
  selectedRoom,
  setSelectedRoom,
  setDemolishRoom,
  setCreatedTeleportSeal,
  houseBuilding,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  const createRoomEffect = (
    room: Room,
    roomIndex: number,
    isDemolishable: boolean,
  ): {
    effects: ReactNode;
    button: { name: string; disabled?: boolean; onClick: () => void } | undefined;
    buttons?:
      | Array<{
          name: string;
          disabled?: boolean;
          onClick: () => void;
          stacks: number;
        }>
      | undefined;
  } => {
    switch (room.kind) {
      case 'buff':
        return {
          effects: (
            <>
              <Box
                sx={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {room.otherRoomEffectBonus
                    ? parseTooltipLine(
                        t("Other rooms' effects: <num>+{power}%</num>", {
                          power: room.otherRoomEffectBonus * 100,
                        }),
                      )
                    : parseTooltipLine(t(`For every day meditating gain:`))}
                </Typography>
                {room.buffs.map((e, i) => (
                  <BuffIcon
                    key={String(e.name ?? i)}
                    buff={{ ...e, buffType: 'House' }}
                    entity={getPlayerCombatEntity()}
                  />
                ))}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    t('Meditation Spirit Stone Cost: {cost}', {
                      cost: `<gold>${formatNumber(room.moneyCost)}</gold>`,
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
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(t(`per day`))}
                </Typography>
              </Box>
            </>
          ),
          button: undefined,
        };
      case 'crafting': {
        // roomIndex / isDemolishable were passed into createRoomEffect at
        // call time so the onClick closure can read them without falling
        // back out to the (possibly undefined) `selectedRoom` closure var.
        // isDemolishable distinguishes fixed rooms (houseDef.fixedRooms)
        // from built rooms (houseData.rooms).
        return {
          effects: (
            <>
              <Box
                sx={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {parseTooltipLine(t(`Crafting here gains:`))}
                </Typography>
                {room.buffs.map((e) => (
                  <GameTooltip
                    provider={() => (
                      <CraftingBuffTooltip
                        buff={e}
                        entity={getPlayerCraftingEntity()}
                        recipe={defaultRecipeStats}
                        progressState={defaultProgressState}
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
                            {e.stacks}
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
                        src={e.icon}
                      />
                    </Badge>
                  </GameTooltip>
                ))}
              </Box>
              <Typography
                sx={{
                  fontSize: '120%',
                  mt: 2,
                  textAlign: 'center',
                }}
              >
                {parseTooltipLine(
                  t('Crafting here costs {cost} spirit stones', {
                    cost: `<num>${formatNumber(room.moneyCost)}</num>`,
                  }),
                )}
              </Typography>
            </>
          ),
          button: {
            name: t('Enter'),
            onClick: () => {
              // Record which crafting room the player entered so the recipe
              // screen can apply this room's buffs (rather than the house's
              // default fixed crafting room).
              dispatch(
                setActiveCraftingRoom({
                  source: isDemolishable ? 'free' : 'fixed',
                  index: roomIndex,
                }),
              );
              dispatch(navigate('recipe'));
              playSfx('BuildingEnter');
            },
          },
        };
      }
      case 'compressionAltar': {
        const canUseAltar = player.realm === 'coreFormation';
        return {
          effects: (
            <Box
              sx={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {t('On first compression gain:')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {parseTooltipLine(t(getAltarRewardText(compressionAltarBreakthroughReward)))}
                </Typography>
              </Box>
              {!canUseAltar && (
                <Typography
                  sx={{
                    fontSize: '110%',
                    alignSelf: 'center',
                    opacity: 0.7,
                    fontStyle: 'italic',
                  }}
                >
                  {t('Only usable while in the Core Formation realm')}
                </Typography>
              )}
            </Box>
          ),
          button: {
            name: t('Enter the Altar'),
            disabled: !canUseAltar,
            onClick: () => {
              dispatch(setActiveAltarHouse(houseBuilding.houseDef.name));
              dispatch(navigate('altar'));
              playSfx('BuildingEnter');
            },
          },
        };
      }
      case 'compendium':
        return {
          effects: null,
          button: {
            name: t('Enter'),
            onClick: () => {
              dispatch(navigate('compendium'));
              playSfx('BuildingEnter');
            },
          },
        };
      case 'healer':
        return {
          effects: (
            <Typography
              sx={{
                fontSize: '120%',
                textAlign: 'center',
              }}
            >
              {parseTooltipLine(
                t('Reduces healing time by {percent}', {
                  percent: '<num>50%</num>',
                }),
              )}
            </Typography>
          ),
          button: {
            name: t('Enter'),
            onClick: () => {
              dispatch(navigate('healer'));
              playSfx('BuildingEnter');
            },
          },
        };
      case 'teleport':
        const sealProduceCost = getItemCost(houseBuilding.houseDef.transportSeal);
        const sealHeld =
          inventory.items.find((i) => i.name === houseBuilding.houseDef.transportSeal.name)
            ?.stacks ?? 0;
        const createSeal = (stacks: number) => () => {
          setCreatedTeleportSeal({ sealCount: stacks });
          dispatch(
            addItem({
              name: houseBuilding.houseDef.transportSeal.name,
              stacks,
            }),
          );
          dispatch(removeMoney(sealProduceCost * stacks));
          addMetric('houseSealsProduced/' + houseBuilding.houseDef.name, stacks);
          playSfx('TakeItem');
        };
        return {
          effects: (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={houseBuilding.houseDef.transportSeal}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent
                    item={houseBuilding.houseDef.transportSeal}
                    equipped={false}
                    size="75px"
                  />
                </Box>
              </GameTooltip>
              <Typography
                sx={{
                  fontSize: '140%',
                  fontWeight: 600,
                }}
              >
                {parseTooltipLine(
                  t('Held: {count}', {
                    count: `<num>${formatNumber(sealHeld)}</num>`,
                  }),
                )}
              </Typography>
            </Box>
          ),
          button: undefined,
          buttons: [
            {
              name: t('One Seal'),
              disabled: inventory.money < sealProduceCost,
              onClick: createSeal(1),
              stacks: 1,
            },
            {
              name: t('Ten Seals'),
              disabled: inventory.money < sealProduceCost * 10,
              onClick: createSeal(10),
              stacks: 10,
            },
            {
              name: t('One Hundred Seals'),
              disabled: inventory.money < sealProduceCost * 100,
              onClick: createSeal(100),
              stacks: 100,
            },
          ],
        };
    }
  };

  const sealProduceCost =
    selectedRoom?.room.kind === 'teleport' ? getItemCost(houseBuilding.houseDef.transportSeal) : 0;

  if (!selectedRoom) {
    return null;
  }

  const roomEffect = createRoomEffect(
    selectedRoom.room,
    selectedRoom.index,
    selectedRoom.demolishable,
  );

  return (
    <GameDialog
      id="house-room"
      showBackdrop
      onClose={() => setSelectedRoom(undefined)}
      width="md"
      height="50vh"
      removePad
      title={t(selectedRoom.room.displayName ?? selectedRoom.room.name)}
    >
      {selectedRoom.demolishable && (
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Demolish room')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <GameIconButton
              onClick={() => {
                setDemolishRoom(selectedRoom.index);
                playSfx('ChangeTab');
              }}
              sx={{ m: 2, zIndex: 2, width: '52px', height: '52px' }}
            >
              <DeleteForever sx={{ width: '36px', height: '36px' }} />
            </GameIconButton>
          </GameTooltip>
        </Box>
      )}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          mx: 5,
          mt: 5,
        }}
      >
        <Box
          sx={{
            flexGrow: 2,
            position: 'relative',
            flexBasis: 0,
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              overflowY: 'auto',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                textAlign: 'center',
                mt: 2,
              }}
            >
              {t(selectedRoom.room.description)}
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            mx: 5,
          }}
        >
          {roomEffect.effects}
        </Box>

        {roomEffect.button ? (
          <GameButton
            keybinding="Enter"
            disabled={roomEffect.button.disabled}
            onClick={() => roomEffect.button!.onClick()}
            sx={{ alignSelf: 'center', my: 3 }}
          >
            <Typography
              sx={{
                fontSize: '150%',
              }}
            >
              {roomEffect.button.name}
            </Typography>
          </GameButton>
        ) : roomEffect.buttons ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {roomEffect.buttons.map((b, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <GameButton disabled={b.disabled} onClick={b.onClick} sx={{ minWidth: '120px' }}>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {b.name}
                    </Typography>
                  </GameButton>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      mt: 0.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '100%',
                      }}
                    >
                      {parseTooltipLine(
                        t('for {cost}', {
                          cost: `<num>${formatNumber(sealProduceCost * b.stacks)}</num>`,
                        }),
                      )}
                    </Typography>
                    <Diamond
                      sx={{
                        color: 'gold',
                        strokeWidth: '1px',
                        width: '14px',
                        height: '14px',
                      }}
                      style={{
                        stroke: getIconStroke(theme),
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                mt: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '110%',
                }}
              >
                {parseTooltipLine(
                  t('({money} held)', {
                    money: `<num>${formatNumber(inventory.money)}</num>`,
                  }),
                )}
              </Typography>
              <Diamond
                sx={{
                  color: 'gold',
                  strokeWidth: '1px',
                  width: '16px',
                  height: '16px',
                }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        )}
      </Box>
    </GameDialog>
  );
};

export default RoomDialog;
