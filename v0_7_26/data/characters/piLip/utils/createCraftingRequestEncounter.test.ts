import { describe, expect, it } from 'vitest';
import type { RecipeItem } from '../../../../types/item';
import { evalExp } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { ironfleshPillRecipe } from '../../../items/recipes/pill/temperedMarrowPillRecipes';
import { pathOfSublimeCraftingComplete } from '../../../quests/pathOfSublimeCrafting';
import { createCraftingRequestEncounter } from './createCraftingRequestEncounter';

describe('Pi Lip crafting request encounters', () => {
  it.each([
    ['bodyForging', '1 day', '1'],
    ['meridianOpening', '2 days', '2'],
    ['coreFormation', '4 days', '4'],
  ] as const)('charges only the accepted %s request for the displayed time', (realm, label, days) => {
    const encounter = createCraftingRequestEncounter({ ...ironfleshPillRecipe, realm });
    const request = encounter.event.find((step) => step.kind === 'choice');
    if (!request) throw new Error('Missing crafting request');
    for (const choice of request.choices) {
      const costs = choice.children?.filter((step) => step.kind === 'passTime');
      if (choice.recapMetric === 'piLipRequestsAccepted') {
        expect(t(choice.text)).toBe(`"Of course" (${label})`);
        expect(costs).toEqual([{ kind: 'passTime', days }]);
      } else {
        expect(costs).toEqual([]);
      }
    }
  });

  it('distinguishes accepting, declining and asking him to stop before the craft result', () => {
    const encounter = createCraftingRequestEncounter(ironfleshPillRecipe);
    const request = encounter.event.find((step) => step.kind === 'choice');
    expect(request?.choices.map((choice) => choice.recapMetric)).toEqual([
      'piLipRequestsDeclined',
      'piLipRequestsDeclined',
      'piLipRequestsAccepted',
    ]);
  });
  it('waits for the sublime crafting unlock before requesting a sublime recipe', () => {
    const encounter = createCraftingRequestEncounter(ironfleshPillRecipe);
    const normalRecipe: RecipeItem = {
      ...ironfleshPillRecipe,
      sublimeItem: undefined,
      forceSublimeCrafting: undefined,
    };
    const normalEncounter = createCraftingRequestEncounter(normalRecipe);
    const readyRequestFlags = { piLipDoNotDisturb: 0, month: 10, lastCraftingRequestMonth: 0 };

    expect(ironfleshPillRecipe.forceSublimeCrafting).toBe(true);
    expect(encounter.condition).toContain(pathOfSublimeCraftingComplete);
    expect(evalExp(encounter.condition, readyRequestFlags)).toBe(0);
    expect(
      evalExp(encounter.condition, { ...readyRequestFlags, [pathOfSublimeCraftingComplete]: 1 }),
    ).toBe(1);
    expect(evalExp(normalEncounter.condition, readyRequestFlags)).toBe(1);
  });
});
