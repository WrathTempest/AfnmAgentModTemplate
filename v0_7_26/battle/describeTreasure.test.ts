import { jadeSeedJarMap, jadeSeedJarMapS } from '../data/items/battleTreasures/jadeSeedJar';
import { impactCatcherJarMapS } from '../data/items/battleTreasures/impactCatcherJar';
import { siegefireHammer } from '../data/items/battleTreasures/siegefireHammer';
import { beastwardStandard } from '../data/items/battleTreasures/beastwardStandard';
import type { BattleTreasureItem } from '../types/item';
import { describe, expect, it } from 'vitest';
import { describeBattleTreasure } from './describeTreasure';
import { getBattleTreasureTooltipString } from './tooltipTemplates';
import {
  battleTreasures,
  expandedBattleTreasures,
} from '../data/items/battleTreasures/battleTreasures';
import { applyHarmonyAugment } from '../util/harmonyAugment';

describe('battle treasure effect descriptions', () => {
  it.each([false, true])(
    'resolves Beastward Standard percentages after serialization: %s',
    (serialized) => {
      const item: BattleTreasureItem = serialized
        ? JSON.parse(JSON.stringify(beastwardStandard))
        : beastwardStandard;
      const description = describeBattleTreasure(item)
        .flatMap((section) => section.effects)
        .join(' ')
        .replace(/<[^>]+>/g, '');
      expect(description).toContain('+5% Damage Reduction');
      expect(description).toContain('Every 15s');
      expect(description).toContain('12% of their maximum barrier');
      expect(description).toContain('4% of their maximum health');
      expect(description).not.toMatch(/[{}]/);
    },
  );

  it('resolves every treasure placeholder after a save round trip', () => {
    for (const treasure of battleTreasures) {
      const restored: BattleTreasureItem = JSON.parse(JSON.stringify(treasure));
      const sections = describeBattleTreasure(restored);
      expect(sections, treasure.name).toEqual(describeBattleTreasure(treasure));
      const text = sections
        .flatMap((section) => [...section.effects, ...section.notes, section.cooldown ?? ''])
        .join(' ');
      expect(text, treasure.name).not.toMatch(/[{}]/);
    }
  });

  it("shows Siegefire Hammer damage as a percentage of the triggering ally's Power", () => {
    const [section] = describeBattleTreasure(siegefireHammer);
    const description = section.effects[0].replace(/<[^>]+>/g, '');
    expect(description).toContain('After allies use 8 Martials in total');
    expect(description).toContain("200% of the triggering ally's Power");
    expect(description).toContain('the enemy with the most health');
    expect(description).not.toContain('deal 2 damage');
    expect(section.cooldown).toContain('<num>4s</num>');
  });

  it('keeps every treasure edition to one effect sentence without rule paragraphs', () => {
    for (const item of expandedBattleTreasures) {
      const sections = describeBattleTreasure(item);
      expect(sections, item.name).toHaveLength(1);
      expect(sections[0].effects, item.name).toHaveLength(1);
      expect(sections[0].notes, item.name).toEqual([]);
      expect(sections[0].effects[0].match(/[.!?](?:\s|$)/g), item.name).toHaveLength(1);
      expect(sections[0].effects[0], item.name).not.toMatch(
        /\{|\}|;|eligible|supplier|recipient|burst allowance|baseline/i,
      );
    }
  });

  it('describes Jade Seed Jar as bonus generation without a cost or loadout restriction', () => {
    const [section] = describeBattleTreasure(jadeSeedJarMap.qiCondensation);
    expect(section.effects[0].replace(/<[^>]+>/g, '')).toContain('grant up to 1.5 bonus Bloom Sap');
    expect(section.effects[0]).not.toMatch(/spend|consume|cannot fuel|Special|75%/);
  });

  it('highlights Impact Catcher Jar damage reduction in its tooltip', () => {
    const tooltip = getBattleTreasureTooltipString(impactCatcherJarMapS.pillarCreation);

    expect(tooltip).toContain('32%');
    expect(tooltip).toContain('<name>Damage Reduction</name>');
  });

  it('updates the exchange amount for an owned harmony copy without extra descriptions', () => {
    const item = structuredClone(jadeSeedJarMapS.coreFormation);
    const before = describeBattleTreasure(item)[0].effects[0];
    item.harmonyAugment = { type: 'alchemical', quality: 4 };
    applyHarmonyAugment(item);
    const [after] = describeBattleTreasure(item);
    expect(after.effects).toHaveLength(1);
    expect(after.notes).toEqual([]);
    expect(after.effects[0]).not.toBe(before);
  });

  it('preserves translated fragment case and spacing while joining sentence punctuation', () => {
    const item = structuredClone(jadeSeedJarMapS.coreFormation);
    item.harmonyAugment = { type: 'alchemical', quality: 4 };
    applyHarmonyAugment(item);
    item.tooltip = 'Localized base。';
    item.tooltipBonuses = [
      {
        when: 'triggeredEffects.0.effects.0.amount',
        tooltip: ' localized continuation',
      },
    ];
    expect(describeBattleTreasure(item)[0].effects[0]).toBe(
      'Localized base localized continuation.',
    );
  });
});
