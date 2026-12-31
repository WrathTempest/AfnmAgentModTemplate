import { Typography } from '@mui/material';
import React from 'react';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { completeThresholdEvent } from '../../../store/slices/soulShardDelveSlice';
import type { AppDispatch, RootState } from '../../../store';
import { SoulShardDelveConfig } from '../../../types/soulShardDelve';
import { t } from '../../../util/translation';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';
import { locationMap } from '../../../data/locations/locations';

interface Props {
  config: SoulShardDelveConfig;
}

export const DelveThresholdStep: React.FC<Props> = ({ config }) => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const progression = useSelector(
    (state: RootState) => state.soulShardDelve.progression?.[config.key],
  );

  const thresholdIndex = progression?.thresholdIndex ?? 0;
  const event = config.thresholdEvents[thresholdIndex];
  const delveLocation = locationMap[config.location];

  const portalRng = new Prando();

  return (
    <PortalComponent
      img={delveLocation.icon}
      rng={portalRng}
      ariaLabel={t('Experience a vision')}
      onClick={() => {
        if (event) {
          const started = dispatch(startEvent({ player, gameEvent: event }));
          if (!started) {
            return;
          }
        }
        dispatch(completeThresholdEvent());
      }}
      footer={
        <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
          {t('Enter Vision')}
        </Typography>
      }
    />
  );
};
