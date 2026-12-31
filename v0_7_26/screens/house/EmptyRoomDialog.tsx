import { Typography } from '@mui/material';
import { t } from '../../util/translation';
import { useDispatch } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import { ItemPicker } from '../../components/game/ItemPicker';
import { removeItem } from '../../store/slices/inventorySlice';
import { updateBuildingState } from '../../store/slices/locationSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { compressionAltarBuilt } from '../../data/flags/eventFlags';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { GameLocation, HouseBuildingState } from '../../types/location';
import { roomMap } from '../../data/house/rooms';

interface EmptyRoomDialogProps {
  selectedEmptyRoom: number | undefined;
  setSelectedEmptyRoom: (index: number | undefined) => void;
  houseState: HouseBuildingState;
  location: GameLocation;
}

const EmptyRoomDialog: React.FC<EmptyRoomDialogProps> = ({
  selectedEmptyRoom,
  setSelectedEmptyRoom,
  houseState,
  location,
}) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  if (selectedEmptyRoom === undefined) {
    return null;
  }

  const existingRooms = houseState.houseData.rooms.filter((e) => e).map((e) => roomMap[e!.name]);

  return (
    <GameDialog
      id="house-empty-room-select-blueprint"
      showBackdrop
      onClose={() => setSelectedEmptyRoom(undefined)}
      width="md"
      title={t('Empty Room')}
    >
      <Typography
        sx={{
          fontSize: '200%',
          fontWeight: 600,
          textAlign: 'center',
          mt: 2,
        }}
      >
        {t('Select Room Blueprint to construct')}
      </Typography>
      <Typography
        sx={{
          fontSize: '120%',
          textAlign: 'center',
          mb: 2,
        }}
      >
        {t('Blueprint will be consumed upon use')}
      </Typography>
      <ItemPicker
        isValid={(e) =>
          e.kind === 'blueprint' &&
          !existingRooms.find((r) => r?.name.split('(')[0] === e?.room?.name?.split('(')[0]) &&
          (e.room?.kind === 'buff' || !existingRooms.find((r) => r?.kind === e.room?.kind))
        }
        onClick={(e) => {
          if (e.kind !== 'blueprint') {
            return;
          }

          analytics.addDesignEvent(['roomBlueprint'], {
            roomKind: e.room.kind,
            roomName: e.room.name,
          });

          dispatch(removeItem({ name: e.name, stacks: 1 }));

          // Record that a Compression Altar room was built so rumours pointing
          // to the altar-contract stay 'Found' after the blueprint is consumed.
          if (e.room.kind === 'compressionAltar') {
            dispatch(setFlag({ flag: compressionAltarBuilt, value: 1 }));
          }

          const newState = { ...houseState };
          newState.houseData = { ...newState.houseData };
          newState.houseData.rooms = [...newState.houseData.rooms];
          newState.houseData.rooms[selectedEmptyRoom] = {
            name: e.room.name,
            buildingMonths: e.room.buildMonths,
          };
          dispatch(
            updateBuildingState({ location: location.name, building: 'house', state: newState }),
          );

          playSfx('Confirm');
          setSelectedEmptyRoom(undefined);
        }}
        noValidMessage={t('No valid Blueprints in spatial ring')}
      />
    </GameDialog>
  );
};

export default EmptyRoomDialog;
