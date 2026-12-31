import { describe, expect, it } from 'vitest';
import { spiritMine } from '../../locations/sect/spiritMine';
import { spiritMineMissions } from './spiritMineMissions';

describe('Yinying Flare deliveries', () => {
  it.each<[string, string, number]>([
    ['meridianOpening', 'II', 20],
    ['qiCondensation', 'III', 40],
    ['coreFormation', 'IV', 60],
    ['pillarCreation', 'V', 100],
  ])('registers both contribution sizes for %s', (realm, tier, amount) => {
    const name = `Delivery: Yinying Flare ${tier}`;
    const offers = spiritMine.missions?.filter((offer) => offer.quest === name);
    expect(offers).toEqual([{ realm, quest: name, rarity: 'mundane', condition: '1' }]);
    const matches = spiritMineMissions.filter((quest) => quest.name === name);
    expect(matches).toHaveLength(1);
    const quest = matches[0];
    expect(quest.category).toBe('missionHall');
    expect(quest.steps[0]).toMatchObject({
      kind: 'collect',
      item: 'Yinying Flare',
      amount,
      hint: { key: 'Collect {items} ({held} held).' },
      craftableHint: { key: 'Craft or collect {items} ({held} held).' },
    });
    expect(quest.rewards).toEqual([{ kind: 'favour', amount: amount * 50 }]);
    const delivery = quest.steps[1];
    if (delivery.kind !== 'event') throw new Error('Missing delivery event');
    const choice = delivery.event.steps.find((step) => step.kind === 'choice');
    if (!choice || choice.kind !== 'choice') throw new Error('Missing delivery choice');
    const [standard, bulk, defer] = choice.choices;
    const contributions: [typeof standard, number][] = [
      [standard, amount],
      [bulk, amount * 3],
    ];
    for (const [option, count] of contributions) {
      const item = { name: 'Yinying Flare' };
      expect(option.condition).toEqual({ kind: 'item', item, amount: count });
      expect(option.children.filter((step) => step.kind === 'removeItem')).toEqual([
        { kind: 'removeItem', item, amount: String(count) },
      ]);
    }
    expect(standard.children.some((step) => step.kind === 'questRewardMultiplier')).toBe(false);
    expect(bulk.children).toContainEqual({ kind: 'questRewardMultiplier', multiplier: 3 });
    expect(defer.children).toEqual([{ kind: 'exit', preventQuestStepCompletion: true }]);
    expect(quest.steps[2].kind).toBe('missionHall');
  });
});
