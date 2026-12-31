import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { StoneCuttingStep } from '../../../../types';
import { initStoneCutting } from '../../stoneCuttingSlice';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

export const handleStoneCutting = (
  state: RootState,
  nextEvent: StoneCuttingStep,
  flags: Record<string, number>,
) => {
  const discount =
    nextEvent.discountPercentage != null
      ? evalExpWithCatch(nextEvent.discountPercentage, flags, 0)
      : undefined;
  const freeCount =
    nextEvent.freeCount != null ? evalExpWithCatch(nextEvent.freeCount, flags, 0) : undefined;
  const minimumCuts =
    nextEvent.minimumCuts != null ? evalExpWithCatch(nextEvent.minimumCuts, flags, 0) : undefined;
  initStoneCutting(state.stoneCutting, nextEvent.realm, discount, freeCount, minimumCuts);

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Stone Cutting', undefined, 'screenLabel')}...</i>`,
    sfx: 'Text',
  });

  state.stoneCutting.eventStateSnapshot = cloneDeep(state.gameEvent);
};
