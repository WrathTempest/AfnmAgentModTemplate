import { describe, expect, it } from 'vitest';
import { scarletEngorgement } from '../data/techniques/blood/5/scarletEngorgement';
import { createDefaultEntity } from './buffTooltipHelpers';
import { getVariablesFromEntity } from './getVariablesFromEntity';

const makeEntity = (startingHealth: number, healthRatio: number, stacks = 10) => {
  const entity = createDefaultEntity();
  const effect = scarletEngorgement.effects.find((effect) => effect.kind === 'buffSelf');
  if (!effect || effect.kind !== 'buffSelf') throw new Error('Missing Scarlet Engorgement buff');
  entity.stats.maxhp = startingHealth;
  entity.combatStartMaxhp = startingHealth;
  entity.stats.hp = startingHealth * healthRatio;
  entity.stats.power = 1000;
  entity.buffs = [{ ...effect.buff, stacks }];
  return entity;
};

describe('Scarlet Engorgement', () => {
  it.each([1000, 1_000_000_000])(
    'rewards health growth equally at %i starting health',
    (health) => {
      expect(getVariablesFromEntity(makeEntity(health, 1.5)).get('power')).toBe(1900);
    },
  );

  it('grants no power at or below the starting maximum', () => {
    for (const baseline of [1900, 2000]) {
      const entity = makeEntity(1000, 1);
      entity.combatStartMaxhp = baseline;
      expect(getVariablesFromEntity(entity).get('power')).toBe(1000);
    }
  });

  it('uses the captured effective maximum rather than unbuffed health', () => {
    const entity = makeEntity(1000, 3, 40);
    entity.combatStartMaxhp = 2000;
    expect(getVariablesFromEntity(entity).get('power')).toBe(2300);
  });

  it('keeps the health cap and does not multiply power by stacks again', () => {
    const entity = makeEntity(1000, 4.6, 40);
    expect(getVariablesFromEntity(entity).get('maxhp')).toBe(4600);
    expect(getVariablesFromEntity(entity).get('power')).toBe(4600);
    expect(getVariablesFromEntity(makeEntity(1000, 1.5, 40)).get('power')).toBe(4600);
  });

  it('retains the power bonus when current health drops', () => {
    expect(getVariablesFromEntity(makeEntity(1000, 0.1)).get('power')).toBe(1900);
    expect(getVariablesFromEntity(makeEntity(1000, 1.9)).get('power')).toBe(1900);
  });
});
