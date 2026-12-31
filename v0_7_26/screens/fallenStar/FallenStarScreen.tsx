import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import BackgroundImage from '../../components/mui/BackgroundImage';
import PlayerComponent from '../../components/game/PlayerComponent';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { navigate } from '../../store/slices/screenSlice';
import { rarities } from '../../types';
import { locationMap } from '../../data/locations/locations';
import { useLocationCharacters } from '../../components/hooks/useLocationCharacters';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import LocationCharacterList from '../../components/game/LocationCharacterList';
import { MonthEndDialog } from '../../components/game/MonthEndDialog';
import { setFlag } from '../../store/slices/gameDataSlice';
import { doneFallenStar } from '../../data/flags/auctionFlags';

import { StarHeader } from './StarHeader';
import { StarContent } from './StarContent';
import { RaidActions } from './RaidActions';
import { RaidConfirmationDialog } from './RaidConfirmationDialog';

export const FallenStarScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const locationData = useSelector((state: RootState) => state.location);
  const fallenStarData = useSelector((state: RootState) => state.fallenStar);
  const month = useSelector((state: RootState) => state.month);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const { flags, flagsJSON } = useGameFlags();

  const getLocationCharacters = useLocationCharacters(flags, flagsJSON);

  const currentLocation = locationData.current;
  const currentLocationDef = locationMap[currentLocation];
  const fallenStar = currentLocation ? fallenStarData.activeSites?.[currentLocation] : undefined;
  const [showRaidConfirmation, setShowRaidConfirmation] = useState(false);

  useDiscordPresence(t('Suppressing a Fallen Star'));

  useEffect(() => {
    if (!fallenStar) {
      dispatch(navigate('map'));
    } else {
      dispatch(
        setFlag({
          flag: doneFallenStar,
          value: 1,
        }),
      );
    }
  }, [fallenStar, dispatch]);

  if (!fallenStar) {
    return null;
  }

  const difficultyTierIndex = Math.floor(
    (fallenStar.remainingThreatPercentage / 100) * (rarities.length - 1),
  );
  const difficultyTier = rarities[difficultyTierIndex];
  const slicedBuffs = fallenStar.chosenBuffs.slice(0, difficultyTierIndex + 1);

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
        image={currentLocationDef.image}
        screenEffect={currentLocationDef.screenEffect}
      />

      <StarHeader fallenStar={fallenStar} difficultyTier={difficultyTier} />

      <StarContent
        fallenStar={fallenStar}
        slicedBuffs={slicedBuffs}
        player={player}
        breakthrough={breakthrough}
      />

      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            mb: '250px',
            mt: '150px',
            position: 'relative',
            display: 'flex',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              ml: 1,
            }}
          >
            <LocationCharacterList
              location={locationData.current}
              characters={getLocationCharacters(locationMap[locationData.current])}
              canClick={true}
              flags={flags}
            />
          </Box>
        </Box>
      </Box>

      <RaidActions onRaidClick={() => setShowRaidConfirmation(true)} />

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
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

      <RaidConfirmationDialog
        show={showRaidConfirmation}
        onClose={() => setShowRaidConfirmation(false)}
        difficultyTier={difficultyTier}
        difficultyTierIndex={difficultyTierIndex}
        slicedBuffs={slicedBuffs}
        player={player}
        getLocationCharacters={getLocationCharacters}
        currentLocation={locationMap[locationData.current]}
        fallenStar={fallenStar}
      />

      {month.monthEnd && <MonthEndDialog />}
    </Box>
  );
};
