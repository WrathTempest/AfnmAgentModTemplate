import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { CraftingStep } from '../../../../types/event';
import {
  buildEmpathyPresenceCrafting,
  getManifestationVisuals,
} from '../../../../data/manifestation/manifestationBuffs';
import {
  ASPECT_MAX,
  EMPATHY_COMPANION_COOLDOWN_MONTHS,
  EMPATHY_COMPANION_TRIGGER_CHANCE,
} from '../../../../data/life/manifestationAspects';
import { t } from '../../../../util/translation';

export const handleCrafting = (state: RootState, nextEvent: CraftingStep) => {
  if (nextEvent.useCurrentBackground) {
    state.gameEvent.useLocationbg = true;
  }

  // Roll the empathy companion crafting buff. Skipped when the step disables
  // companion buffs (e.g. forced-solo crafting events), and never applies in
  // a context that already has an explicit crafting teamup override.
  state.gameEvent.empathyCraftingOverride = undefined;
  if (!nextEvent.noCompanionBuff) {
    const manifestation = state.breakthrough.lifeFlourishing?.manifestation;
    if (
      manifestation &&
      manifestation.empathy >= ASPECT_MAX &&
      manifestation.empathyCompanionCooldown <= 0 &&
      Math.random() < EMPATHY_COMPANION_TRIGGER_CHANCE
    ) {
      const visuals = getManifestationVisuals(state.breakthrough.lifeFlourishing);
      if (visuals) {
        state.gameEvent.empathyCraftingOverride = buildEmpathyPresenceCrafting(visuals);
        manifestation.empathyCompanionCooldown = EMPATHY_COMPANION_COOLDOWN_MONTHS;
      }
    }
  }

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Cancel')}...</i>`,
    sfx: 'Text',
  });

  state.crafting.eventStateSnapshot = cloneDeep(state.gameEvent);
};
