import React, { useContext, useRef } from 'react';
import { Box } from '@mui/material';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { locationMap } from '../../data/locations/locations';
import EventCharacterComponent from './EventCharacterComponent';
import EventDialogContent from './EventDialogContent';
import EventItemReward from './EventItemReward';
import useEventData from './useEventData';
import EventPlayerComponent from './EventPlayerComponent';
import { useEventController } from './useEventController';
import { EventRewardInspection } from './EventRewardInspection';
export const EventScreen: React.FC = () => {
  const themeContext = useContext(ThemeContext);
  const { eventData, currentStep } = useEventData();
  const controllerRef = useRef<HTMLDivElement>(null);
  const rewards = useEventController(controllerRef, currentStep, eventData);
  const locationName = eventData.locationOverride ?? eventData.gameEvent?.location;
  const location = locationMap[locationName!];

  if (!eventData.gameEvent) {
    return null;
  }

  return (
    <Box
      ref={controllerRef}
      data-controller-scope="event"
      data-controller-focus-initial={
        themeContext.textSpeed === 'instant' && currentStep?.kind === 'choice' ? 'none' : undefined
      }
      data-controller-focus-selector={
        eventData.messageGroupAwaitingInteraction
          ? '[data-controller-event-step] *'
          : '[data-controller-event-choice], [data-controller-event-step] *'
      }
      data-controller-back-blocked="true"
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        '& .tooltip-name, & .tooltip-num': {
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        },
      }}
    >
      <BackgroundImage image={location?.image} screenEffect={location?.screenEffect} />
      <EventCharacterComponent />
      <EventDialogContent />
      <EventItemReward />
      <EventRewardInspection target={controllerRef} rewards={rewards} />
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
          <EventPlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};

export default EventScreen;
