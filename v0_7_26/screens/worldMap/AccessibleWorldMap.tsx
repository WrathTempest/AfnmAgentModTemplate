import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { crossroadsName } from '../../data/locations/locationNames';
import { crossroadsExplorationPercentage } from '../../data/tutorial/tutorialIds';
import { evalExp } from '../../util/evalExpNoFloor';
import React, { useMemo } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Divider, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { locationMap } from '../../data/locations/locations';
import { MapNetwork, NetworkLink } from './layoutMapGraph';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameLocation } from '../../types';
import { t } from '../../util/translation';
import type { TravelHelpers } from './locationTravelHelpers';

interface AccessibleWorldMapProps {
  network: MapNetwork;
  unlockedLocations: Set<string>;
  travelHelpers: Pick<TravelHelpers, 'calculateTravelDistance' | 'doTravel'>;
}

export const AccessibleWorldMap: React.FC<AccessibleWorldMapProps> = ({
  network,
  unlockedLocations,
  travelHelpers,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const locationData = useSelector((state: RootState) => state.location);
  const flags = useSelector((state: RootState) => state.gameData.flags);
  const currentLocation = locationMap[locationData.current];

  const { neighbors, distant } = useMemo(() => {
    // The network can include links to locations that aren't currently unlocked (e.g. an exploration-gated child of an unlocked parent), so filter to neighbours the player can actually travel to.
    const neighbors = (network[locationData.current] || []).filter((link) =>
      unlockedLocations.has(link.location.name),
    );

    const allLocations = Array.from(unlockedLocations)
      .map((name) => locationMap[name])
      .filter((loc) => loc && loc.name !== locationData.current);

    const neighborNames = new Set(neighbors.map((n) => n.location.name));
    const distantLocations = allLocations
      .filter((loc) => !neighborNames.has(loc.name))
      .map((loc) => {
        let minDistance = Infinity;
        const visited = new Set<string>();
        const queue: { location: string; distance: number }[] = [
          { location: locationData.current, distance: 0 },
        ];

        while (queue.length > 0) {
          const { location, distance } = queue.shift()!;
          if (visited.has(location)) continue;
          visited.add(location);

          if (location === loc.name) {
            minDistance = Math.min(minDistance, distance);
            continue;
          }

          const links = network[location] || [];
          for (const link of links) {
            if (!visited.has(link.location.name)) {
              queue.push({
                location: link.location.name,
                distance: distance + link.distance,
              });
            }
          }
        }

        return {
          location: loc,
          distance: minDistance,
        };
      })
      .filter((item) => item.distance < Infinity)
      .sort((a, b) => a.distance - b.distance);

    return { neighbors, distant: distantLocations };
  }, [network, locationData.current, unlockedLocations]);

  const handleLocationClick = (location: GameLocation, isNeighbor: boolean) => {
    if (isNeighbor) {
      const distance = travelHelpers.calculateTravelDistance(location);
      if (distance !== undefined) travelHelpers.doTravel(location.name, distance);
    } else {
      dispatch(setSelectedLocation(location.name));
      playSfx('Select');
    }
  };

  const explorationPercentage = (location: GameLocation) => {
    const links = location.unlocks.filter(
      (link) => link.exploration && (!link.condition || evalExp(link.condition, flags)),
    );
    const total = location.explorationStages?.length ?? links.length;
    if (!total) return null;
    const completed = location.explorationStages
      ? location.explorationStages.filter((condition) => evalExp(condition, flags)).length
      : links.filter((link) => unlockedLocations.has(link.location.name)).length;
    return (
      <TutorialWrapper
        elementId={crossroadsExplorationPercentage}
        enabled={location.name === crossroadsName}
      >
        <Typography>
          {t('{percentage}% Explored', {
            percentage: Math.floor(
              (completed / total) * 100,
            ),
          })}
        </Typography>
      </TutorialWrapper>
    );
  };

  const formatCoordinates = (location: GameLocation) => {
    if (location.position) {
      return t('Coords: ({x}, {y})', {
        x: String(Math.floor(location.position.x)),
        y: String(Math.floor(location.position.y)),
      });
    }
    return '';
  };

  return (
    <Box sx={{ padding: 2, height: '100%', overflowY: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        {t('Current Location: {name}', {
          name: currentLocation?.displayName || currentLocation?.name,
        })}
      </Typography>
      <Box sx={{ mt: 2, mb: 3 }}>
        <TutorialWrapper elementId={locationData.current}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={() => {
              dispatch(setSelectedLocation(locationData.current));
              playSfx('Select');
            }}
            sx={{ py: 1.5 }}
          >
            <Typography variant="h6">
              {t('Enter {name}', { name: currentLocation?.displayName || currentLocation?.name })}
            </Typography>
          </Button>
        </TutorialWrapper>
        {currentLocation && explorationPercentage(currentLocation)}
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ mt: 3 }}>
        <Typography variant="h5" gutterBottom>
          {t('Neighboring Locations (Direct Travel)')}
        </Typography>
        <List>
          {neighbors.length === 0 ? (
            <ListItem>
              <ListItemText primary={t('No neighboring locations available')} />
            </ListItem>
          ) : (
            neighbors.map((link: NetworkLink) => {
              const travelDistance = travelHelpers.calculateTravelDistance(link.location);
              const distance = travelDistance ?? link.distance;
              return (
                <ListItem key={link.location.name}>
                  <Box sx={{ width: '100%' }}>
                    <TutorialWrapper elementId={link.location.name}>
                      <Button
                        fullWidth
                        variant="outlined"
                        disabled={travelDistance === undefined}
                        onClick={() => handleLocationClick(link.location, true)}
                        sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                      >
                        <Box>
                          <Typography variant="body1">
                            {t(link.location.displayName || link.location.name)}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {t('Distance: {distance} {unit} {coords}', {
                              distance,
                              unit: distance === 1 ? t('day') : t('days'),
                              coords: formatCoordinates(link.location),
                            })}
                          </Typography>
                        </Box>
                      </Button>
                    </TutorialWrapper>
                    {explorationPercentage(link.location)}
                  </Box>
                </ListItem>
              );
            })
          )}
        </List>
      </Box>
      <Divider sx={{ my: 3 }} />
      <Box>
        <Typography variant="h5" gutterBottom>
          {t('Distant Locations (View Details)')}
        </Typography>
        <List>
          {distant.length === 0 ? (
            <ListItem>
              <ListItemText primary={t('No distant locations discovered')} />
            </ListItem>
          ) : (
            distant.map(({ location, distance }) => (
              <ListItem key={location.name}>
                <Box sx={{ width: '100%' }}>
                  <TutorialWrapper elementId={location.name}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => handleLocationClick(location, false)}
                      sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                    >
                      <Box>
                        <Typography variant="body1">
                          {t(location.displayName || location.name)}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {t('Travel time: {distance} {unit} {coords}', {
                            distance: distance,
                            unit: distance === 1 ? t('day') : t('days'),
                            coords: formatCoordinates(location),
                          })}
                        </Typography>
                      </Box>
                    </Button>
                  </TutorialWrapper>
                  {explorationPercentage(location)}
                </Box>
              </ListItem>
            ))
          )}
        </List>
      </Box>
    </Box>
  );
};
