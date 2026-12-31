import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import background from '../assets/screens/furnace/background.png';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';

import { RecipesComponent } from '../components/game/RecipesComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { closeRecipeScreen } from '../data/tutorial/tutorialIds';
import { navigate } from '../store/slices/screenSlice';
import { locationMap } from '../data/locations/locations';
import type { RootState } from '../store';
import {
  CraftingBuilding,
  GameLocation,
  HouseBuilding,
  HouseBuildingState,
} from '../types/location';
import { Translatable } from '../types/translatable';
import { CraftingRoom } from '../types/house';
import { MonthEndDialog } from '../components/game/MonthEndDialog';
import { resolveEnglish, t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { evalExp } from '../util/evalExpNoFloor';
import { pickCraftingRoom } from '../util/pickCraftingRoom';
import { setActiveCraftingRoom } from '../store/slices/houseSlice';
import { roomMap } from '../data/house/rooms';
import { resolveHouse } from '../util/resolveHouse';
import { getRoomEffectivenessBonus } from '../util/getRoomEffectivenessBonus';

export const RecipeScreen: React.FC = () => {
  const dispatch = useDispatch();

  const locationData = useSelector((state: RootState) => state.location);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const activeCraftingRoom = useSelector((state: RootState) => state.house.activeCraftingRoom);
  const location: GameLocation = locationMap[locationData.current];
  const houseBuilding = location.buildings?.find((e) => e.kind === 'house') as HouseBuilding;
  const houseState: HouseBuildingState = (locationData.locations[locationData.current]
    ?.buildingState?.['house'] as HouseBuildingState) ?? {
    kind: 'house',
    houseData: { rooms: [] },
  };
  const month = useSelector((state: RootState) => state.month);

  const { flags } = useGameFlags();

  // The room the player entered from the house room dialog only needs to
  // survive for one visit, so clear it on unmount. Otherwise a stale entry
  // would silently overwrite the fixed room's behaviour the next time the
  // player opens the recipe screen without first re-clicking Enter.
  useEffect(() => {
    return () => {
      dispatch(setActiveCraftingRoom(undefined));
    };
  }, [dispatch]);

  useDiscordPresence(t('Looking through recipes'));

  const craftingRoom: CraftingRoom | undefined = inHouse
    ? pickCraftingRoom(
        inHouse,
        houseBuilding && {
          ...houseBuilding,
          houseDef: resolveHouse(houseBuilding.houseDef, flags),
        },
        houseState,
        activeCraftingRoom,
      )
    : undefined;
  const furnace = !inHouse
    ? location.buildings?.find(
        (building): building is CraftingBuilding => building.kind === 'crafting',
      )
    : undefined;

  const roomEffectiveness =
    inHouse && houseBuilding
      ? 100 *
        getRoomEffectivenessBonus([
          ...resolveHouse(houseBuilding.houseDef, flags).fixedRooms,
          ...houseState.houseData.rooms.map((room) =>
            room && room.buildingMonths <= 0 ? roomMap[room.name] : undefined,
          ),
        ])
      : 0;
  const craftingRoomBuffs = craftingRoom?.buffs.map((buff) => ({
    ...buff,
    additionalVariables: {
      ...buff.additionalVariables,
      roomEffectiveness,
    },
  }));

  let fixedCraftingRoomName: Translatable | undefined = undefined;
  let fixedCraftingRoomBuffs: CraftingRoom['buffs'] | undefined = undefined;
  let fixedCraftingRoomCost: number | undefined = undefined;
  if (!inHouse) {
    // Outside of a house, fall back to the location's Furnace Pagoda
    // `fixedCraftingRoom` payload. Used by the Wasteland Workshop's
    // Forgelord's Crafting Chamber, which is a permanent facility rather
    // than a player-built room. The payload's `condition` gates whether
    // the facility is currently active.
    const furnace = location.buildings?.find((e) => e.kind === 'crafting') as
      CraftingBuilding | undefined;
    const fixed = furnace?.fixedCraftingRoom;
    if (fixed && (!fixed.condition || Boolean(evalExp(fixed.condition, flags)))) {
      fixedCraftingRoomName = fixed.name;
      fixedCraftingRoomBuffs = fixed.buffs;
      fixedCraftingRoomCost = fixed.moneyCost;
    }
  }

  const titleTranslatable: Translatable = (craftingRoom?.name ??
    fixedCraftingRoomName ??
    t('{name} Furnace Pagoda', { name: location.displayName ?? location.name })) as Translatable;

  const roomNameString: string | undefined =
    craftingRoom?.name ??
    (fixedCraftingRoomName ? resolveEnglish(fixedCraftingRoomName) : undefined);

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
        screenEffect={inHouse && houseBuilding ? houseBuilding.houseDef.screenEffect : 'forge'}
      />
      <GameDialog
        id={tutorialContexts.recipe}
        onClose={() => dispatch(navigate('location'))}
        removePad
        closeElementId={closeRecipeScreen}
        closeSfx="BuildingLeave"
        title={t(titleTranslatable)}
      >
        <Box
          sx={{
            mt: 2,
            flexGrow: 1,
            display: 'flex',
          }}
        >
          <RecipesComponent
            canStartCraft={true}
            baseDaysOverride={furnace?.baseDaysOverride}
            craftingBuffs={craftingRoomBuffs ?? fixedCraftingRoomBuffs}
            roomName={roomNameString}
            craftingCost={craftingRoom?.moneyCost ?? fixedCraftingRoomCost}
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
          {/* Mirror RequestBoardScreen: share priority with the recipe-screen dialog so Q/I/M/etc. survive the strict priority filter. */}
          <PlayerComponent keybindingPriority={1.1} />
        </Box>
      </Box>
      {month.monthEnd && <MonthEndDialog />}
    </Box>
  );
};
