import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import {
  DualCultivationReceiving,
  IntimateTrait,
  satisfactionLossPerTurn,
  satisfactionLossPerPain,
  IntimateTechnique,
  IntimateTechniqueEffect,
  IntimateTechniqueType,
} from '../../types/dualCultivation';
import { DualCultivationState, GameEventState } from '../../types/reduxState';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat } from '../../util/translation';

let messageCounter = 0;

const initialState: DualCultivationState = {
  satisfactionMultiplier: 1,
  animations: [],
  messages: [],
};

type FloatingMessageTerm =
  'satisfaction' | 'satisfaction (pain)' | 'energy' | 'pain' | 'harmony' | 'excitement' | 'rhythm';

const floatingMessageTerms: Record<FloatingMessageTerm, Translatable> = {
  satisfaction: tr('satisfaction', {}, 'dualCultivationMessage'),
  'satisfaction (pain)': tr('satisfaction (pain)', {}, 'dualCultivationMessage'),
  energy: tr('energy', {}, 'dualCultivationMessage'),
  pain: tr('pain', {}, 'dualCultivationMessage'),
  harmony: tr('harmony', {}, 'dualCultivationMessage'),
  excitement: tr('excitement', {}, 'dualCultivationMessage'),
  rhythm: tr('rhythm', {}, 'dualCultivationMessage'),
};

const addMessage = (
  state: DualCultivationState,
  text: Translatable,

  bindPoint: 'energy' | 'satisfaction' | 'resource' | 'player' | 'partner',
  color: string,
) => {
  state.messages.push({ id: messageCounter++, text, bindPoint, lifetime: 2000, color });
};

const addAmountMessage = (
  state: DualCultivationState,
  amount: string,
  term: FloatingMessageTerm,
  bindPoint: 'energy' | 'satisfaction' | 'resource' | 'player' | 'partner',
  color: string,
) => {
  addMessage(state, trConcat([amount, ' ', floatingMessageTerms[term]]), bindPoint, color);
};

const changeSatisfaction = (
  state: DualCultivationState,
  techniqueType: IntimateTechniqueType,
  amount: number,
) => {
  if (!state.progressState) {
    return;
  }

  const mult = state.partner?.typeMultiplier[techniqueType];
  if (mult) {
    amount += amount * mult;
  }

  if (state.progressState.resources.excitement) {
    amount += amount * state.progressState.resources.excitement * 0.1;
  }

  if (amount > 0) {
    amount *= state.satisfactionMultiplier ?? 1;
  }

  amount = Math.round(amount);

  state.progressState.satisfaction += amount;
  addAmountMessage(state, `+${amount}`, 'satisfaction', 'satisfaction', 'pink');
  state.animations = [...state.animations, 'satisfaction'];
};

const applyTechniqueEffect = (
  state: DualCultivationState,
  type: IntimateTechniqueType,
  effect: IntimateTechniqueEffect,
) => {
  if (!state.progressState) {
    return;
  }

  switch (effect.kind) {
    case 'satisfaction':
      changeSatisfaction(state, type, effect.amount);
      break;
    case 'pain':
    case 'harmony':
    case 'excitement':
    case 'rhythm':
      state.progressState.resources[effect.kind] = Math.max(
        0,
        state.progressState.resources[effect.kind] + effect.amount,
      );
      addAmountMessage(state, `+${effect.amount}`, effect.kind, 'resource', 'gold');
      state.animations = [...state.animations, 'buff'];
      break;
    default:
      console.error(`Unknown effect kind: ${(effect as { kind: string }).kind}`);
  }
};

const applyTechniqueCosts = (state: DualCultivationState, technique: IntimateTechnique) => {
  if (!state.progressState) return;

  const rhythmReduction = Math.min(0.5, state.progressState.resources.rhythm * 0.1); // Max 50% reduction
  const adjustedEnergyCost = Math.floor(technique.energyCost * (1 - rhythmReduction));

  if (adjustedEnergyCost) {
    state.progressState.energy -= adjustedEnergyCost;
    addAmountMessage(state, `-${adjustedEnergyCost}`, 'energy', 'energy', 'lime');
    state.animations = [...state.animations, 'energy'];
  }

  if (technique.resourceCosts) {
    for (const cost of technique.resourceCosts) {
      state.progressState.resources[cost.resource] -= cost.amount;
      addAmountMessage(state, `-${cost.amount}`, cost.resource, 'resource', 'gold');
    }
  }
};

const doExecuteTechnique = (state: DualCultivationState, technique: IntimateTechnique) => {
  state.progressState!.lastUsedTechnique = technique.name;

  applyTechniqueCosts(state, technique);

  technique.effects.forEach((effect) => applyTechniqueEffect(state, technique.type, effect));

  addMessage(state, `${technique.name}`, 'player', 'white');
  state.animations = [...state.animations, 'bump'];
};

const afterTechnique = (state: DualCultivationState, technique: IntimateTechnique) => {
  if (!state.progressState || !state.partner) return;
  state.progressState.masteryBuffs = technique.masteryBuffs
    ?.filter((buff) => buff.turns > 1)
    .map((buff) => ({ ...buff, turns: buff.turns - 1 }));
  const energyRefund = technique.energyRefund;
  if (energyRefund) {
    state.progressState.energy += energyRefund;
    addAmountMessage(state, '+' + energyRefund, 'energy', 'energy', 'lime');
  }
  // satisfaction decay
  if (
    !technique.effects.find((e) => e.kind === 'satisfaction') &&
    state.progressState.satisfaction > 0
  ) {
    const loss = technique.satisfactionLoss ?? satisfactionLossPerTurn;
    state.progressState.satisfaction -= loss;
    addAmountMessage(state, '-' + loss, 'satisfaction', 'satisfaction', 'purple');
  }

  // Pain effect
  const painThreshold = state.partner.stats.painThreshold;
  if (state.progressState.resources.pain > painThreshold) {
    const penalty = state.progressState.resources.pain - painThreshold;

    const satisfactionPenalty = penalty * satisfactionLossPerPain;
    state.progressState.satisfaction = state.progressState.satisfaction - satisfactionPenalty;
    addAmountMessage(
      state,
      `-${satisfactionPenalty}`,
      'satisfaction (pain)',
      'satisfaction',
      'purple',
    );
  }

  // Excitement effect
  if (state.progressState.resources.excitement > 0) {
    state.progressState.resources.excitement -= 1;
    addAmountMessage(state, '-1', 'excitement', 'resource', 'gold');
  }

  // Rhythm decay
  if (state.progressState.resources.rhythm > 0) {
    state.progressState.resources.rhythm -= 1;
    addAmountMessage(state, '-1', 'rhythm', 'resource', 'gold');
  }

  // harmony effect
  if (state.progressState.resources.harmony > 0) {
    state.progressState.energy += 3;
    addAmountMessage(state, '+3', 'energy', 'energy', 'lime');

    addAmountMessage(state, '-1', 'harmony', 'resource', 'gold');
    state.progressState.resources.harmony--;
  }

  if (state.progressState.satisfaction >= state.partner.stats.satisfaction) {
    state.progressState.completionState = 'success';
    state.progressState.satisfaction = state.partner.stats.satisfaction;
  } else if (state.progressState.energy <= 0) {
    state.progressState.completionState = 'failure';
  }

  state.progressState.satisfaction = Math.round(state.progressState.satisfaction);

  if (state.progressState.satisfaction < 0) {
    state.progressState.satisfaction = 0;
  }
  if (state.progressState.energy < 0) {
    state.progressState.energy = 0;
  } else if (state.progressState.energy > state.partner.stats.energy) {
    state.progressState.energy = state.partner.stats.energy;
  }

  state.progressState.turn++;
};

const dualCultivationSlice = createSlice({
  name: 'dualCultivation',
  initialState,
  reducers: {
    initDualCultivation: (
      state,
      action: PayloadAction<{
        character: string;
        traits: IntimateTrait[];
        satisfactionMultiplier?: number;
        eventStateSnapshot?: GameEventState;
      }>,
    ) => {
      state.partner = {
        character: action.payload.character,
        stats: {
          satisfaction: 100,
          energy: 100,
          painThreshold: 4,
        },
        typeMultiplier: {
          rough: 0,
          tender: 0,
          passionate: 0,
        },
        traits: action.payload.traits,
      };

      for (const trait of state.partner.traits) {
        if (trait.stats.satisfaction) {
          state.partner.stats.satisfaction += trait.stats.satisfaction;
        }
        if (trait.stats.energy) {
          state.partner.stats.energy += trait.stats.energy;
        }
        if (trait.stats.painThreshold) {
          state.partner.stats.painThreshold += trait.stats.painThreshold;
        }

        for (const [type, multiplier] of Object.entries(trait.typeMultiplier)) {
          state.partner.typeMultiplier[type] = multiplier;
        }
      }

      state.progressState = {
        satisfaction: 0,
        energy: state.partner.stats.energy,
        turn: 0,
        resources: {
          pain: 0,
          harmony: 0,
          excitement: 0,
          rhythm: 0,
        },
      };
      state.messages = [];
      state.animations = [];
      state.satisfactionMultiplier = action.payload.satisfactionMultiplier ?? 1;
      state.eventStateSnapshot = action.payload.eventStateSnapshot;
    },
    executeTechnique: (state, action: PayloadAction<IntimateTechnique>) => {
      const progress = state.progressState;
      if (!progress) return;

      const {
        satisfaction,
        resources: { pain },
      } = progress;
      doExecuteTechnique(state, action.payload);
      afterTechnique(state, action.payload);

      const receiving: DualCultivationReceiving[] = [];
      if (progress.satisfaction > satisfaction) receiving.push('satisfaction');
      if (progress.resources.pain > pain) receiving.push('pain');
      progress.receiving = receiving;
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    clearAnimations: (state) => {
      state.animations = [];
    },
    cleanupDualCultivation: (state) => {
      state.partner = undefined;
      state.progressState = undefined;
      state.messages = [];
      state.animations = [];
      state.satisfactionMultiplier = 1;
      state.eventStateSnapshot = undefined;
    },
    failDualCultivation: (state) => {
      state.progressState!.completionState = 'failure';
    },
  },
});

export const {
  initDualCultivation,
  executeTechnique,
  clearMessages,
  clearAnimations,
  cleanupDualCultivation,
  failDualCultivation,
} = dualCultivationSlice.actions;

export default dualCultivationSlice.reducer;
