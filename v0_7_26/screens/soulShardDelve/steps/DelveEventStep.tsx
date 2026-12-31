import { Typography } from '@mui/material';
import React from 'react';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { advanceStage } from '../../../store/slices/soulShardDelveSlice';
import type { AppDispatch, RootState } from '../../../store';
import { EventStage, SoulShardDelveRunState } from '../../../types/soulShardDelve';
import { t } from '../../../util/translation';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';

import bossPortal from '../../../assets/screens/mysticalRegion/bossPortal.png';

interface Props {
  stage: EventStage;
  currentRun: SoulShardDelveRunState;
  stageCount: number;
}

export const DelveEventStep: React.FC<Props> = ({ stage, currentRun, stageCount }) => {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);

  const portalRng = new Prando(currentRun.currentRoomIndex + currentRun.currentStageIndex);

  return (
    <PortalComponent
      img={bossPortal}
      rng={portalRng}
      ariaLabel={t('Experience a vision')}
      onClick={() => {
        const started = dispatch(startEvent({ player, gameEvent: stage.event }));
        if (!started) {
          return;
        }
        dispatch(advanceStage({ stageCount }));
      }}
      footer={
        <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
          {t('Enter Vision')}
        </Typography>
      }
    />
  );
};
