import { Box } from '@mui/material';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import { useState } from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { navigate } from '../../store/slices/screenSlice';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import PlayerComponent from '../../components/game/PlayerComponent';

import background from '../../assets/screens/reforgeHall/reforgeHall.png';

import { ModeSelection } from './ModeSelection';
import { UpgradeModeScreen } from './UpgradeModeScreen';
import { ReforgeModeScreen } from './ReforgeModeScreen';
import { RetargetModeScreen } from './RetargetModeScreen';

export const ReforgeScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const [mode, setMode] = useState<'upgrade' | 'reforge' | 'retarget' | undefined>(undefined);

  const playSfx = usePlaySfx();

  useDiscordPresence(t('Upgrading Equipment'));

  useKeybinding(0.1, {
    Escape: () => {
      playSfx('Cancel');
      dispatch(navigate('location'));
    },
  });

  const closeMode = () => setMode(undefined);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100vh"
      }}>
      <MemoBackgroundImage image={background} screenEffect="forge" />
      {!mode && (
        <ModeSelection
          onSelectMode={setMode}
          onExit={() => {
            dispatch(navigate('location'));
          }}
          playSfx={playSfx}
        />
      )}
      {mode === 'upgrade' && <UpgradeModeScreen onClose={closeMode} />}
      {mode === 'reforge' && <ReforgeModeScreen onClose={closeMode} />}
      {mode === 'retarget' && <RetargetModeScreen onClose={closeMode} />}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100
        }}>
        <Box sx={{
          flexGrow: 1
        }} />
        <Box sx={{
          display: "flex"
        }}>
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
