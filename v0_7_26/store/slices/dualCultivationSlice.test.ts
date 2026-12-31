import { describe, expect, it } from 'vitest';
import { IntimateTechnique } from '../../types/dualCultivation';
import type { Translatable } from '../../types/translatable';
import dualCultivationReducer, {
  executeTechnique,
  initDualCultivation,
} from './dualCultivationSlice';

const makeSatisfactionTechnique = (amount: number): IntimateTechnique => ({
  name: 'Test Technique',
  condition: '',
  type: 'tender',
  icon: '',
  energyCost: 0,
  effects: [{ kind: 'satisfaction', amount }],
});

const getSatisfactionMessageAmount = (text: Translatable): string | undefined => {
  if (typeof text === 'string' || '_plural' in text || text.key !== '{p0}{p1}{p2}') {
    return undefined;
  }

  const amount = text.variables?.p0;
  const separator = text.variables?.p1;
  const term = text.variables?.p2;
  if (
    typeof amount !== 'string' ||
    separator !== ' ' ||
    typeof term !== 'object' ||
    term === null ||
    '_plural' in term ||
    term.key !== 'satisfaction' ||
    term.context !== 'dualCultivationMessage'
  ) {
    return undefined;
  }

  return amount;
};

describe('dualCultivationSlice Charisma satisfaction scaling', () => {
  it('multiplies positive satisfaction gains by the stored Charisma multiplier', () => {
    const initialized = dualCultivationReducer(
      undefined,
      initDualCultivation({
        character: 'test-partner',
        traits: [],
        satisfactionMultiplier: 1.5,
      }),
    );

    const result = dualCultivationReducer(initialized, executeTechnique(makeSatisfactionTechnique(10)));

    expect(result.progressState?.satisfaction).toBe(15);
    expect(
      result.messages.some((message) => getSatisfactionMessageAmount(message.text) === '+15'),
    ).toBe(true);
  });

  it('does not multiply satisfaction losses', () => {
    const initialized = dualCultivationReducer(
      undefined,
      initDualCultivation({
        character: 'test-partner',
        traits: [],
        satisfactionMultiplier: 1.5,
      }),
    );

    const result = dualCultivationReducer(
      initialized,
      executeTechnique(makeSatisfactionTechnique(-10)),
    );

    expect(
      result.messages.some((message) => getSatisfactionMessageAmount(message.text) === '+-10'),
    ).toBe(true);
    expect(
      result.messages.some((message) => getSatisfactionMessageAmount(message.text) === '+-15'),
    ).toBe(false);
  });
});

describe('dual cultivation receiving poses', () => {
  const initialize = () =>
    dualCultivationReducer(
      undefined,
      initDualCultivation({ character: 'test-partner', traits: [] }),
    );

  it('records both meters when a single technique raises both', () => {
    const technique = makeSatisfactionTechnique(10);
    technique.effects.push({ kind: 'pain', amount: 2 });

    const result = dualCultivationReducer(initialize(), executeTechnique(technique));

    expect(result.progressState?.receiving).toEqual(['satisfaction', 'pain']);
  });

  it('checks the final meter values after pain penalties and resource costs', () => {
    const technique = makeSatisfactionTechnique(10);
    technique.effects.push({ kind: 'pain', amount: 6 });
    const first = dualCultivationReducer(initialize(), executeTechnique(technique));
    expect(first.progressState?.satisfaction).toBe(0);
    expect(first.progressState?.receiving).toEqual(['pain']);

    const followUp = makeSatisfactionTechnique(0);
    followUp.resourceCosts = [{ resource: 'pain', amount: 2 }];
    followUp.effects.push({ kind: 'pain', amount: 1 });
    const second = dualCultivationReducer(first, executeTechnique(followUp));
    expect(second.progressState?.resources.pain).toBe(5);
    expect(second.progressState?.receiving).toEqual([]);
  });
});
