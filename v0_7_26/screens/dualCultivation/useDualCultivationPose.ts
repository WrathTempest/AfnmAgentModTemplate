import { useEffect, useState } from 'react';
import type { DualCultivationReceiving } from '../../types/dualCultivation';

export function useDualCultivationPose(
  image: string,
  event?: DualCultivationReceiving[],
  poses?: Partial<Record<DualCultivationReceiving, string>>,
) {
  const [finishedReaction, setFinishedReaction] = useState<DualCultivationReceiving[]>();
  const pose = event?.includes('pain')
    ? poses?.pain
    : event?.includes('satisfaction')
      ? poses?.satisfaction
      : undefined;
  const displayImage = event !== finishedReaction && pose ? pose : image;

  useEffect(() => {
    if (!pose) return;
    const timer = setTimeout(() => setFinishedReaction(event), 500);
    return () => clearTimeout(timer);
  }, [event, pose]);

  return displayImage;
}
