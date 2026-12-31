import { useContext } from 'react';
import { GameSettings } from './gameSettingsContext';

/** Duration multiplier used by reward animations when the fast setting is enabled. */
export const useRewardAnimationSpeed = (): number => {
  const { fastRewardAnimations } = useContext(GameSettings);
  return fastRewardAnimations ? 0.2 : 1;
};
