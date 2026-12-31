import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { DualCultivationStep } from '../../../../types';
import { t } from '../../../../util/translation';

export const handleDualCultivation = (state: RootState, step: DualCultivationStep) => {
  state.dualCultivation.partner = {
    character: step.character,
    traits: step.traits,
    stats: {
      satisfaction: 0,
      energy: 0,
      painThreshold: 0,
    },
    typeMultiplier: {},
  };

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Dual Cultivation', undefined, 'screenLabel')}...</i>`,
    sfx: 'Text',
  });

  state.dualCultivation.eventStateSnapshot = cloneDeep(state.gameEvent);
};
