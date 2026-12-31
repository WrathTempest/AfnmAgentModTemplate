import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { locationMap } from '../../data/locations/locations';
import type { RootState } from '../../store';
import { GameLocation, HouseBuildingState } from '../../types/location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { setInHouse } from '../../store/slices/houseSlice';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import { getFullItem } from '../../util/getFullItem';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CondensationComponent } from '../../components/game/CondensationComponent';
import { MonthEndDialog } from '../../components/game/MonthEndDialog';
import { QiDensityFormationItem } from '../../types/item';
import { getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import { useStickyState } from '../../components/hooks/useStickyState';

import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { Room } from '../../types/house';
import { roomMap } from '../../data/house/rooms';

import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';

// Import dialog components
import MeditationDialog from './MeditationDialog';
import StorageDialog from './StorageDialog';
import TrophyDialog from './TrophyDialog';
import CleanseDialog from './CleanseDialog';
import MeditationAnimation from './MeditationAnimation';
import FormationPicker from './FormationPicker';
import MeditationChamberDialog from './MeditationChamberDialog';
import CreatedSealDialog from './CreatedSealDialog';
import DemolishDialog from './DemolishDialog';
import EmptyRoomDialog from './EmptyRoomDialog';
import RoomDialog from './RoomDialog';
import CultivationChamber from './CultivationChamber';
import { baseMeditationQiPenalty } from './baseMeditationQiPenalty';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { resolveHouse } from '../../util/resolveHouse';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { houseConstructionFlow } from '../../mcp/houseConstructionFlow';
import { evalExp } from '../../util/evalExpNoFloor';
import { removeItem } from '../../store/slices/inventorySlice';
import { updateBuildingState } from '../../store/slices/locationSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { compressionAltarBuilt } from '../../data/flags/eventFlags';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { addMetric, startMetricClock } from '../../util/playerMetrics';

export const HouseScreen: React.FC = () => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  const locationData = useSelector((state: RootState) => state.location);
  const inventory = useSelector((state: RootState) => state.inventory);
  const month = useSelector((state: RootState) => state.month);
  const location: GameLocation = locationMap[locationData.current];
  const { flags } = useGameFlags();
  const baseHouseBuilding = location.buildings?.find((e) => e.kind === 'house');
  const houseBuilding = useMemo(
    () =>
      baseHouseBuilding && {
        ...baseHouseBuilding,
        houseDef: resolveHouse(baseHouseBuilding.houseDef, flags),
      },
    [baseHouseBuilding, flags],
  );
  const houseState: HouseBuildingState = (locationData.locations[locationData.current]
    ?.buildingState['house'] as HouseBuildingState) ?? { kind: 'house', houseData: { rooms: [] } };

  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const art = breakthrough.qiCondensation?.art
    ? getFullItem(breakthrough.qiCondensation.art)
    : undefined;

  const [showCondense, setShowCondense] = useState<boolean>(false);
  const [showMeditate, setShowMeditate] = useState<boolean>(false);
  useEffect(() => {
    if (showMeditate || showCondense) {
      return startMetricClock((ms, at) => addMetric('cultivationRoomMs', ms, at));
    }
  }, [showMeditate, showCondense]);
  const [meditateDays, setMeditateDays] = useStickyState<number>(1, 'meditateDays');
  const [showStorage, setShowStorage] = useState<'choice' | 'deposit' | 'withdraw' | undefined>(
    undefined,
  );
  const [showCleanse, setShowCleanse] = useState<boolean>(false);
  const [showTrophy, setShowTrophy] = useState<boolean>(false);
  const [createdTeleportSeal, setCreatedTeleportSeal] = useState<{ sealCount: number } | false>(
    false,
  );
  const [selectedRoom, setSelectedRoom] = useState<
    { room: Room; index: number; demolishable: boolean } | undefined
  >(undefined);
  const [selectedEmptyRoom, setSelectedEmptyRoom] = useState<number | undefined>(undefined);
  const [demolishRoom, setDemolishRoom] = useState<number | undefined>(undefined);
  const [showMeditationChamber, setShowMeditationChamber] = useState<boolean>(false);

  const formationRef = useRef<HTMLElement | null>(null);
  const [pickFormation, setPickFormation] = useState<boolean>(false);

  const densityFormation: QiDensityFormationItem | undefined = houseState.houseData.densityFormation
    ? (getFullItem(houseState.houseData.densityFormation) as QiDensityFormationItem)
    : undefined;

  const [meditationAnimation, setMeditationAnimation] = useState<
    { startQi: number; endQi: number } | undefined
  >(undefined);

  useDiscordPresence(
    t('Relaxing in the {houseName}', {
      houseName: houseBuilding?.houseDef.name ?? location.name,
    }),
  );

  useEffect(() => {
    if (!baseHouseBuilding) {
      dispatch(setInHouse(false));
    }
  }, [baseHouseBuilding, dispatch]);

  const heldTrophies = useMemo(() => {
    return new Set<string>(
      [...inventory.items, ...(inventory.storage ?? [])]
        .map(getFullItem)
        .filter((e) => e.kind === 'trophy')
        .map((e) => e.name),
    );
  }, [inventory.items, inventory.storage]);

  if (!houseBuilding) {
    return null;
  }

  const dropletCount = Math.max(
    0,
    Math.min(player.qiDroplets ?? 0, getMaxQiDroplets(player, breakthrough)),
  );

  const baseQiPerDay = Math.floor(
    (houseBuilding.houseDef.qiDensity * baseMeditationQiPenalty) / 30,
  );
  const qiMultipliers =
    (1 + heldTrophies.size / 100) * getQiAbsorptionMultiplier(player, breakthrough);

  const qiPerDay = Math.floor((baseQiPerDay + (densityFormation?.qi ?? 0)) * qiMultipliers);

  let costPerDay = densityFormation?.moneyCost ?? 0;
  for (const room of houseBuilding.houseDef.fixedRooms) {
    if (room.kind === 'buff') {
      costPerDay += room.moneyCost;
    }
  }

  for (const roomDef of houseState.houseData.rooms) {
    if (roomDef) {
      const actual = roomMap[roomDef.name];
      if (actual?.kind === 'buff') {
        costPerDay += actual.moneyCost;
      }
    }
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
      <BackgroundImage
        image={houseBuilding.houseDef.background}
        screenEffect={houseBuilding.houseDef.screenEffect}
      />
      <GameDialog
        id={tutorialContexts.house}
        onClose={() => dispatch(setInHouse(false))}
        removePad
        closeSfx="BuildingLeave"
        title={t(houseBuilding.houseDef.name)}
      >
        <GameFlowBinding flow={() => houseConstructionFlow({
          rooms: houseState.houseData.rooms,
          roomCount: Math.max(evalExp(houseBuilding.houseDef.freeRooms, flags), houseState.houseData.rooms.findLastIndex((room) => room !== undefined) + 1),
          blueprints: inventory.items.map(getFullItem).filter((item) => item.kind === 'blueprint'),
          commit: (builds) => {
            const rooms = [...houseState.houseData.rooms];
            for (const { slot, blueprint } of builds) {
              rooms[slot] = { name: blueprint.room.name, buildingMonths: blueprint.room.buildMonths };
              dispatch(removeItem({ name: blueprint.name, stacks: 1 }));
              if (blueprint.room.kind === 'compressionAltar') dispatch(setFlag({ flag: compressionAltarBuilt, value: 1 }));
              analytics.addDesignEvent(['roomBlueprint'], { roomKind: blueprint.room.kind, roomName: blueprint.room.name });
            }
            dispatch(updateBuildingState({ location: location.name, building: 'house', state: { ...houseState, houseData: { ...houseState.houseData, rooms } } }));
            playSfx('Confirm');
          },
        })} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            mt: 4,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              textAlign: 'center',
              mt: 2,
              mx: 10,
            }}
          >
            {t(houseBuilding.houseDef.description)}
          </Typography>

          <CultivationChamber
            art={art}
            dropletCount={dropletCount}
            qiPerDay={qiPerDay}
            selectedRoom={selectedRoom}
            selectedEmptyRoom={selectedEmptyRoom}
            showCondense={showCondense}
            showMeditate={showMeditate}
            showStorage={showStorage}
            showTrophy={showTrophy}
            setShowMeditate={setShowMeditate}
            playSfx={playSfx}
            houseBuilding={houseBuilding}
            houseState={houseState}
            setShowMeditationChamber={setShowMeditationChamber}
            setShowCondense={setShowCondense}
            setShowTrophy={setShowTrophy}
            setShowStorage={setShowStorage}
            setShowCleanse={setShowCleanse}
            setSelectedRoom={setSelectedRoom}
            setSelectedEmptyRoom={setSelectedEmptyRoom}
            setDemolishRoom={setDemolishRoom}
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
      {showCondense && <CondensationComponent onClose={() => setShowCondense(false)} />}
      <MeditationDialog
        showMeditate={showMeditate}
        setShowMeditate={setShowMeditate}
        meditateDays={meditateDays}
        setMeditateDays={setMeditateDays}
        qiPerDay={qiPerDay}
        costPerDay={costPerDay}
        setMeditationAnimation={setMeditationAnimation}
        houseBuilding={houseBuilding}
        houseState={houseState}
        densityFormation={densityFormation}
      />
      <StorageDialog showStorage={showStorage} setShowStorage={setShowStorage} />
      <TrophyDialog
        showTrophy={showTrophy}
        setShowTrophy={setShowTrophy}
        heldTrophies={heldTrophies}
      />
      <RoomDialog
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
        setDemolishRoom={setDemolishRoom}
        setCreatedTeleportSeal={setCreatedTeleportSeal}
        houseBuilding={houseBuilding}
      />
      <EmptyRoomDialog
        selectedEmptyRoom={selectedEmptyRoom}
        setSelectedEmptyRoom={setSelectedEmptyRoom}
        houseState={houseState}
        location={location}
      />
      <CreatedSealDialog
        createdTeleportSeal={createdTeleportSeal}
        setCreatedTeleportSeal={setCreatedTeleportSeal}
        houseBuilding={houseBuilding}
      />
      <DemolishDialog
        demolishRoom={demolishRoom}
        setDemolishRoom={setDemolishRoom}
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
        houseState={houseState}
        location={location}
      />
      <MeditationChamberDialog
        showMeditationChamber={showMeditationChamber}
        setShowMeditationChamber={setShowMeditationChamber}
        setPickFormation={setPickFormation}
        formationRef={formationRef}
        densityFormation={densityFormation}
        houseBuilding={houseBuilding}
        qiPerDay={qiPerDay}
        costPerDay={costPerDay}
      />
      <FormationPicker
        pickFormation={pickFormation}
        setPickFormation={setPickFormation}
        formationRef={formationRef}
        densityFormation={densityFormation}
        houseState={houseState}
        location={location}
      />
      <MeditationAnimation
        meditationAnimation={meditationAnimation}
        setMeditationAnimation={setMeditationAnimation}
      />
      <CleanseDialog showCleanse={showCleanse} setShowCleanse={setShowCleanse} />
      {month.monthEnd && <MonthEndDialog />}
    </Box>
  );
};
