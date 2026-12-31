import type { ScreenType } from '../../types/GameScreen';

export type PlayerEscapeAction = 'none' | 'map' | 'settings';

interface PlayerEscapeState {
  currentScreen: ScreenType;
  hasLeaveAction?: boolean;
  hasTutorial?: boolean;
}

export const getPlayerEscapeAction = ({
  currentScreen,
  hasLeaveAction,
  hasTutorial,
}: PlayerEscapeState): PlayerEscapeAction => {
  if (hasTutorial) return 'none';
  if (currentScreen === 'location' && !hasLeaveAction) return 'map';
  return 'settings';
};
