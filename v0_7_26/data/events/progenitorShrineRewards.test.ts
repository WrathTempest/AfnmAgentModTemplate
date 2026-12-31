import { describe, expect, it } from 'vitest';
import { CombatStep, EventStep } from '../../types/event';
import { venerateCurrentProgenitorSteps } from './progenitorShrineEvents';
import { recipes } from '../items/recipes/recipes';

const findCombats = (steps: EventStep[]): CombatStep[] =>
  steps.flatMap((step): CombatStep[] => {
    if (step.kind === 'combat') return [step];
    if (step.kind === 'choice')
      return step.choices.flatMap((choice) => findCombats(choice.children));
    if (step.kind === 'conditional')
      return step.branches.flatMap((branch) => findCombats(branch.children));
    return [];
  });

describe('progenitor echo recipe rewards', () => {
  const combats = findCombats(venerateCurrentProgenitorSteps);

  it('covers open and pure trials for all six progenitors at both realms', () => {
    expect(combats).toHaveLength(24);
  });

  it.each(combats)('grants matching school recipes for $enemies.0.name', (combat) => {
    const enemy = combat.enemies[0];
    const grants = combat.victory.filter((step) => step.kind === 'addRecipe');
    const tiers = enemy.realm === 'lifeFlourishing' ? ['V', 'VI'] : ['V'];
    const progenitor = enemy.name.replace('Echo of ', '').replace(/ \(VI\)$/, '');
    expect(grants.map((step) => step.recipe).sort()).toEqual(
      tiers
        .flatMap((tier) => [
          `${progenitor} Sash (${tier}) Recipe`,
          `${progenitor} Insignia (${tier}) Recipe`,
        ])
        .sort(),
    );
    for (const grant of grants) {
      expect(recipes.some((recipe) => recipe.name === grant.recipe)).toBe(true);
    }
    expect(combat.defeat.some((step) => step.kind === 'addRecipe')).toBe(false);
  });
});
