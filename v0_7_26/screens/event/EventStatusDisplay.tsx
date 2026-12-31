import React from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { MemoTitledBar } from '../crafting/TitledBar';
import { EventStatusBar } from '../../types';
import { t } from '../../util/translation';

const getActiveThreshold = (bar: EventStatusBar, value: number) => {
  let active = bar.thresholds[0];
  for (const threshold of bar.thresholds) {
    if (value >= threshold.at) {
      active = threshold;
    }
  }
  return active;
};

const EventStatusDisplay: React.FC = () => {
  const statusDisplay = useSelector((state: RootState) => state.gameEvent.statusDisplay);
  const flags = useSelector((state: RootState) => state.gameEvent.flags);

  if (!statusDisplay) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        pb: 1,
      }}
    >
      {statusDisplay.bars.map((bar) => {
        const value = flags[bar.variable] ?? bar.min;
        const percentage = Math.max(
          0,
          Math.min(100, ((value - bar.min) / (bar.max - bar.min)) * 100),
        );
        const threshold = getActiveThreshold(bar, value);
        const contents = threshold.label ? `${t(bar.label)}: ${t(threshold.label)}` : t(bar.label);

        return (
          <Box
            key={bar.variable}
            sx={{
              width: '60%',
              maxWidth: '500px',
            }}
          >
            <MemoTitledBar
              contents={contents}
              percentage={percentage}
              colour={threshold.colour}
              height="25px"
              dontAvoid
              noBorder
            />
          </Box>
        );
      })}
    </Box>
  );
};

export default EventStatusDisplay;
