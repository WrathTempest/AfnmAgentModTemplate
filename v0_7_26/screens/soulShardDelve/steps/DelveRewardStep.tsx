import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addReward, advanceStage } from '../../../store/slices/soulShardDelveSlice';
import type { AppDispatch } from '../../../store';
import {
  PendingReward,
  RewardStage,
  SoulShardDelveRunState,
} from '../../../types/soulShardDelve';

interface Props {
  stage: RewardStage;
  currentRun: SoulShardDelveRunState;
  stageCount: number;
  onRewardReady: (reward: PendingReward, onCollect: () => void) => void;
}

export const DelveRewardStep: React.FC<Props> = ({ stage, stageCount, onRewardReady }) => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // A merged challenge drops every collected vestige's remnant together: queue one
    // chest per remnant and only advance once the last of them has been taken.
    let remaining = stage.rewards.length;
    if (remaining === 0) {
      dispatch(advanceStage({ stageCount }));
      return;
    }
    for (const reward of stage.rewards) {
      const pending: PendingReward = { pool: reward.pool, increasedRarity: reward.increasedRarity };
      onRewardReady(pending, () => {
        dispatch(addReward(pending));
        remaining -= 1;
        if (remaining === 0) {
          dispatch(advanceStage({ stageCount }));
        }
      });
    }
  }, []);

  return null;
};
