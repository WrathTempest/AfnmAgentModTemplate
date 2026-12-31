import { Box, Divider, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { locationMap } from '../../data/locations/locations';
import { GameLocation, Rumour, RumoursBuilding, RumoursBuildingState } from '../../types/location';
import { evalExp } from '../../util/evalExpNoFloor';
import { useGameFlags } from '../hooks/useGameFlags';
import { t } from '../../util/translation';

interface RumourEntryProps {
  rumour: Rumour;
  found: boolean;
}

const RumourEntry: React.FC<RumourEntryProps> = ({ rumour, found }) => {
  return (
    <Box
      style={{
        backgroundColor: found ? 'rgba(0,0,0,0.35)' : undefined,
      }}
      sx={[{
        mb: 2,
        position: "relative"
      }, (theme) => ({
        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(212,175,55,0.3)' : 'rgba(120,80,0,0.3)'}`,
        borderRadius: 1,
        p: 2,
      })]}>
      <Typography
        sx={{
          fontSize: "140%",
          fontWeight: 600,
          mb: 0.5
        }}>
        {t(rumour.title)}
      </Typography>
      <Typography
        sx={{
          fontSize: "110%",
          fontStyle: 'italic',
          opacity: 0.9
        }}>
        {t(rumour.hint)}
      </Typography>
      {found && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            pointerEvents: 'none'
          }}>
          <Typography
            sx={{
              fontSize: "300%",
              fontWeight: 600,
              color: "#7ec47e",
              textAlign: "center",
              textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
              transform: 'rotate3d(0,0,1,-0.1turn)'
            }}>
            {t('Found')}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

interface TraderRumoursProps {
  location: GameLocation;
  building: RumoursBuilding;
  found: boolean;
}

const TraderRumours: React.FC<TraderRumoursProps> = ({ location, building, found }) => {
  const { flags } = useGameFlags();
  const purchased = useSelector((s: RootState) => {
    const state = s.location.locations[location.name]?.buildingState?.['rumours'] as
      RumoursBuildingState | undefined;
    return new Set<string>(state?.purchased ?? []);
  });

  const isFound = (r: Rumour) =>
    Boolean(r.foundCondition) && evalExp(r.foundCondition!, flags) !== 0;

  const visibleRumours = building.rumours
    .filter((r) => purchased.has(r.key))
    .filter((r) => !r.condition || evalExp(r.condition, flags))
    .filter((r) => isFound(r) === found);

  if (visibleRumours.length === 0) {
    return null;
  }

  const locationName = location.displayName ?? location.name;

  return (
    <Box sx={{
      mb: 3
    }}>
      <Typography
        sx={{
          fontSize: "150%",
          fontWeight: 600,
          mb: 0.5
        }}>
        {t(building.traderName)}
      </Typography>
      <Typography
        sx={{
          fontSize: "100%",
          mb: 1.5,
          opacity: 0.7
        }}>
        {t(locationName)}
      </Typography>
      {visibleRumours.map((r) => (
        <RumourEntry key={r.key} rumour={r} found={found} />
      ))}
    </Box>
  );
};

export const RumoursComponent: React.FC = () => {
  const traders = Object.values(locationMap)
    .map((location) => {
      const building = location.buildings?.find((b) => b.kind === 'rumours') as
        RumoursBuilding | undefined;
      return building ? { location, building } : null;
    })
    .filter(
      (entry): entry is { location: GameLocation; building: RumoursBuilding } => entry !== null,
    );

  if (traders.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexGrow: 1,
          p: 4
        }}>
        <Typography sx={{ opacity: 0.6 }}>{t('No rumours yet.')}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        p: 2
      }}>
      <Divider sx={{ mb: 2 }} />
      {traders.map(({ location, building }) => (
        <TraderRumours
          key={`unfound-${location.name}`}
          location={location}
          building={building}
          found={false}
        />
      ))}
      {traders.map(({ location, building }) => (
        <TraderRumours
          key={`found-${location.name}`}
          location={location}
          building={building}
          found={true}
        />
      ))}
    </Box>
  );
};
