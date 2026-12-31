import { Box, Typography } from '@mui/material';
import { useDispatch } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { updateBuildingState } from '../../store/slices/locationSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameLocation, HouseBuildingState } from '../../types/location';
import { Room } from '../../types/house';
import { t } from '../../util/translation';
import { roomMap } from '../../data/house/rooms';

interface DemolishDialogProps {
  demolishRoom: number | undefined;
  setDemolishRoom: (index: undefined) => void;
  selectedRoom: { room: Room; index: number; demolishable: boolean } | undefined;
  setSelectedRoom: (room: undefined) => void;
  houseState: HouseBuildingState;
  location: GameLocation;
}

const DemolishDialog: React.FC<DemolishDialogProps> = ({
  demolishRoom,
  setDemolishRoom,
  selectedRoom,
  setSelectedRoom,
  houseState,
  location,
}) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();

  if (demolishRoom === undefined) {
    return null;
  }

  const roomDef = houseState.houseData.rooms[demolishRoom];
  const roomName = roomDef ? roomMap[roomDef.name]?.displayName ?? roomDef.name : 'Room';

  return (
    <GameDialog
      id="house-demolish-room"
      showBackdrop
      onClose={() => setDemolishRoom(undefined)}
      removePad
      width="sm"
      height="40vh"
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
            textAlign: 'center',
            mt: 2,
          }}
        >
          {t('Demolish {roomName}', {
            roomName: t(selectedRoom?.room.displayName ?? selectedRoom?.room.name ?? roomName),
          })}
        </Typography>
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
            mt: 5,
          }}
        >
          {t('Are you sure you want to demolish this room?')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mt: 5,
          }}
        >
          <GameButton onClick={() => setDemolishRoom(undefined)}>{t('Cancel')}</GameButton>
          <GameButton
            onClick={() => {
              const newState = { ...houseState };
              newState.houseData = { ...newState.houseData };
              newState.houseData.rooms = [...newState.houseData.rooms];
              newState.houseData.rooms[demolishRoom] = undefined;
              dispatch(
                updateBuildingState({
                  location: location.name,
                  building: 'house',
                  state: newState,
                }),
              );

              playSfx('Confirm');
              setDemolishRoom(undefined);
              setSelectedRoom(undefined);
            }}
          >
            {t('Demolish')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};

export default DemolishDialog;
