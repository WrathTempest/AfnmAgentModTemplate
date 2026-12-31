import { Typography } from '@mui/material';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Prando from 'prando';
import { startEvent } from '../../store/slices/event/eventSlice';
import type { AppDispatch, RootState } from '../../store';
import { EventStep, RegionProgress } from '../../types';
import { t } from '../../util/translation';
import { PortalComponent } from './PortalComponent';
import { getPortalImg } from './getPortalImg';

interface MysticalRegionEventStepProps {
  /**
   * Event steps to dispatch when the player enters this portal. Mods supply
   * these via a `MysticalRegionDefinition.eventSteps` entry for the current
   * progress stage.
   */
  events: EventStep[];
  /** Progress stage this event portal is being shown for. */
  currentProgress: RegionProgress;
  /** Seed for portal animation. Pass the same rng the parent screen uses. */
  rng: Prando;
}

/**
 * Renders a mystical-region portal that, when clicked, dispatches a mod-supplied
 * sequence of event steps. The player progresses through the event as normal
 * and is returned to the region's default step at this stage once the events
 * resolve.
 */
export const MysticalRegionEventStep: React.FC<MysticalRegionEventStepProps> = ({
  events,
  currentProgress,
  rng,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);

  const ariaLabel = useMemo(() => t('Experience a moment of {desc}', { desc: t('fate') }), []);

  return (
    <PortalComponent
      img={getPortalImg(currentProgress)}
      rng={rng}
      ariaLabel={ariaLabel}
      onClick={() => {
        dispatch(
          startEvent({
            player,
            gameEvent: {
              location: 'Mystical Region',
              steps: events,
            },
          }),
        );
      }}
      footer={
        <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
          {t('Experience')}
        </Typography>
      }
    />
  );
};
