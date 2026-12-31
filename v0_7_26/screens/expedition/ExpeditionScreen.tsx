import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useEffect } from 'react';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { realmToTier } from '../../types';
import { ExpeditionGridDisplay } from './ExpeditionGridDisplay';
import { FoundItemsDisplay } from './FoundItemsDisplay';
import { locationMap } from '../../data/locations/locations';
import InstabilityDisplay from './InstabilityDisplay';
import { EndExpeditionDialog } from './EndExpeditionDialog';
import { FancyBorder } from '../../components/game/FancyBorder';
import { t } from '../../util/translation';
import { steamService } from '../../util/steamAPI';

export const ExpeditionScreen: React.FC = () => {
  const expedition = useSelector((state: RootState) => state.expedition);
  const { current } = expedition;
  const player = useSelector((state: RootState) => state.player.player);

  useEffect(() => {
    const text = `(${realmToTier[player.realm]}) Exploring ${expedition.name}`;
    window.app?.setDiscordActivity(text);
    void steamService.setRichPresence(text);
  }, []);

  // Guard against a missing or unknown tile name. After Alt-F4 mid-expedition,
  // mod data corruption, or version drift that renamed/removed a tile, current
  // could be undefined or its name could fail to resolve in locationMap.
  // Without this guard, locationMap[current.name].image throws and the
  // AppErrorBoundary flips the screen to its black fatal-error overlay,
  // which presents to the player as a stuck black screen they cannot
  // interact with. Fall back to the expedition's own background so the UI
  // stays usable instead of trapping the player.
  const currentLocation = current ? locationMap[current.name] : undefined;
  const expeditionLocation = locationMap[expedition.name ?? ''];
  const backgroundImage = currentLocation?.image ?? expeditionLocation?.image ?? '';
  const backgroundEffect = currentLocation?.screenEffect ?? expeditionLocation?.screenEffect;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          pointerEvents: 'none',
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
      <Box
        id="backgroundTest"
        sx={{
          height: '100%',
          width: '100%',
          position: 'absolute',
        }}
      >
        <BackgroundImage image={backgroundImage} screenEffect={backgroundEffect} />
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'radial-gradient(ellipse at center, transparent 15%, rgba(0,0,0,0.7) 100%)',
            pointerEvents: 'none',
          }}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          zIndex: 0,
          isolation: 'isolate',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexBasis: 0,
            flexGrow: 1,
            flexDirection: 'row',
            mt: '10px',
            ml: '10px',
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mt: '30px',
              mb: '250px',
              ml: '10px',
              flexBasis: 0,
              flexGrow: 1,
              flexDirection: 'column',
              position: 'relative',
              background: 'rgba(0, 0, 0, 0.75)',
              border: '1px solid #D3AF37',
              borderRadius: '16px',
            }}
          >
            <FoundItemsDisplay />
            <FancyBorder id="found-items-border" borderType="expeditionSmall" />
          </Box>
          <Box
            sx={{
              mx: '35px',
              mt: '30px',
              mb: '100px',
              flexBasis: 0,
              flexGrow: 6,
              flexDirection: 'column',
              position: 'relative',
              background: 'rgba(0, 0, 0, 0.85)',
              border: '1px solid #D3AF37',
              borderRadius: '16px',
            }}
          >
            <ExpeditionGridDisplay />
            <FancyBorder
              id="expedition-border"
              borderType={'expedition'}
              title={expedition.name ?? t('Expedition', undefined, 'screenLabel')}
            />
          </Box>
          <Box
            sx={{
              display: 'flex',
              mb: '100px',
              mt: '30px',
              position: 'fixed',
              top: '-10px',
              bottom: 0,
              right: '20px',
              zIndex: 10,
            }}
          >
            <InstabilityDisplay instability={expedition.instability} />
          </Box>
          {expedition.finishExpedition && <EndExpeditionDialog />}
        </Box>
      </Box>
    </>
  );
};
