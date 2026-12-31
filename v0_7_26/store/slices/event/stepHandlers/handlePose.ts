import type { RootState } from '../../..';
import type { PoseStep } from '../../../../types/event';

export const handlePose = (state: RootState, { character, pose }: PoseStep): boolean => {
  const scene = state.gameEvent;
  const group = scene.multiCharacters;
  const visible = group
    ? character === group.leftShown || character === group.rightShown
    : character === scene.character;
  if (visible) {
    scene.poseOverrides = { ...scene.poseOverrides, [character]: pose };
  }
  return true;
};
