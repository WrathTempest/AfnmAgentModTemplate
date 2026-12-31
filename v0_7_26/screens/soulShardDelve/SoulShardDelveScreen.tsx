import { Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import {
  soulShardDelveConfigs,
  soulShardDelveMap,
} from '../../data/soulShardDelve/soulShardDelves';
import type { AppDispatch, RootState } from '../../store';
import { exitDelve } from '../../store/slices/soulShardDelveSlice';
import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { SoulShardDelveRun } from './SoulShardDelveRun';
import { SoulShardDelveGrid } from './SoulShardDelveGrid';
import DelveBackground from './DelveBackground';
import { locationMap } from '../../data/locations/locations';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';

export const SoulShardDelveScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const delveKey = useSelector((state: RootState) => state.soulShardDelve.delveKey);
  const currentRun = useSelector((state: RootState) => state.soulShardDelve.currentRun);
  const [lastDelveConfig, setLastDelveConfig] = useState(soulShardDelveConfigs[0]);

  useDiscordPresence(t('Delving a Soul Shard'));

  // Keep the selected config while this screen fades out after exitDelve clears
  // the key. Falling back immediately changes the persistent background to the
  // first shard for a frame before the location screen replaces it.
  const selectedConfig = delveKey ? soulShardDelveMap[delveKey] : undefined;
  const config: SoulShardDelveConfig = selectedConfig ?? lastDelveConfig;
  useEffect(() => {
    if (selectedConfig) setLastDelveConfig(selectedConfig);
  }, [selectedConfig]);

  const delveLocation = locationMap[config.location];

  // Valid run: the merged node list must be present (older saves stored a `shards`
  // string array instead, which we can no longer restore, so they read as invalid).
  const firstNode = currentRun?.nodes?.[0];
  const validRun =
    currentRun != null &&
    Array.isArray(currentRun.nodes) &&
    (currentRun.nodes.length === 0 ||
      (typeof firstNode === 'object' && firstNode !== null && 'room' in firstNode))
      ? currentRun
      : null;

  // If there's a stale run we can't restore, clear it so the grid renders cleanly.
  useEffect(() => {
    if (currentRun != null && validRun == null) {
      dispatch(exitDelve());
    }
  }, [currentRun, validRun]);

  // Escape closes the delve, but only outside an active run. The run dialog
  // owns its own close/confirm bindings, so we drop out of the scope while it
  // is open. Priority 0.1 narrowly beats PlayerComponent's integer-0
  // player-menu binding without preempting other player hotkeys.
  useKeybinding(
    0.1,
    validRun
      ? undefined
      : {
          Escape: () => {
            playSfx('Cancel');
            dispatch(exitDelve());
          },
        },
  );

  return (
    <Box
      sx={{
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        background: '#000',
        zIndex: 1000,
        overflow: 'hidden',
        animation: 'fadeIn 0.25s forwards',

        '@keyframes fadeIn': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      }}
    >
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)',
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            opacity: 0.5,
            filter: 'saturate(0.5) brightness(0.5) contrast(1.3)',
          }}
        >
          <BackgroundImage image={delveLocation.image} screenEffect={delveLocation.screenEffect} />
        </Box>
      </Box>

      <DelveBackground />

      <Box
        sx={{
          width: '100%',
          height: '100%',
          animation: 'growAppear 0.25s forwards',

          '@keyframes growAppear': {
            from: { transform: 'scale3d(0,0,1)' },
            to: { transform: 'scale3d(1,1,1)' },
          },
        }}
      >
        {validRun ? (
          <>
            <GameDialog
              title={t(config.location)}
              id="soul-shard-delve-encounter"
              removePad
              borderType="mystic"
              allowKeybinding
            >
              <SoulShardDelveRun config={config} currentRun={validRun} />
            </GameDialog>
            <Box
              id="player"
              sx={{
                position: 'fixed',
                width: '100vw',
                height: '100vh',
                top: 0,
                left: 0,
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
          </>
        ) : (
          <SoulShardDelveGrid config={config} />
        )}
      </Box>
    </Box>
  );
};
