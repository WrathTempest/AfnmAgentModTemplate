import { afterEach, describe, expect, it } from 'vitest';
import { auctionAbilities } from '../data/auction/abilities/auctionAbilities';
import { sowDoubt } from '../data/auction/abilities/sowDoubt';
import { dualCultivationTechniques } from '../data/dualCultivation/dualCultivationTechniques';
import { inflameDesire } from '../data/dualCultivation/passionate';
import { rarities } from '../types/rarity';
import { realms } from '../types/realm';
import { activityPool } from './activityMastery';
import {
  getActivityMasteryTooltipString,
  getIntimateMasteryBuffTooltipString,
} from './getActivityMasteryTooltipString';
import { setGlobalLanguage, setGlobalTranslations } from './translation';

afterEach(() => {
  setGlobalLanguage('en');
  setGlobalTranslations({});
});

function text(tooltip: string) {
  return tooltip.replace(/<[^>]*>/g, '');
}

describe('auction and intimate mastery translation', () => {
  it('translates before inserting chance, amount and duration in the translated order', () => {
    setGlobalLanguage('fr');
    setGlobalTranslations({
      '<num>{0}</num> chance to recover <num>{1}</num> <name>Bid Power</name>.':
        'Récupérez <num>{1}</num> points avec <num>{0}</num> de chances.',
      'Reduce <name>Energy</name> costs by <num>{0}</num> for <num>{1}</num> turns.':
        'Pendant <num>{1}</num> tours, réduisez les coûts de <num>{0}</num>.',
      'Reduce <name>Energy</name> costs by <num>{0}</num>.':
        'Réduisez les coûts de <num>{0}</num>.',
      '<num>{0}</num> chance to gain <num>{1}</num> additional <name>Excitement</name>.':
        'Gagnez <num>{1}</num> point avec <num>{0}</num> de chances.',
    });
    const refund = activityPool(sowDoubt, 'qiCondensation').doubleRefund;
    for (const tier of rarities) {
      const mastery = refund[tier];
      if (mastery?.kind !== 'bidPower') throw new Error('Expected a Bid Power refund');
      const rendered = getActivityMasteryTooltipString(
        { name: 'doubleRefund', tier, mastery },
        sowDoubt,
      );
      expect(text(rendered)).toBe(`Récupérez 2 points avec ${mastery.percentage}% de chances.`);
    }
    const mastery = activityPool(inflameDesire, 'pillarCreation').cadence.empowered;
    if (mastery?.kind !== 'effect' || mastery.effects[0].kind !== 'createBuff')
      throw new Error('Expected a five-turn buff');
    expect(
      text(
        getActivityMasteryTooltipString(
          { name: 'cadence', tier: 'empowered', mastery },
          inflameDesire,
        ),
      ),
    ).toBe('Pendant 5 tours, réduisez les coûts de 3%.');
    expect(text(getIntimateMasteryBuffTooltipString(mastery.effects[0].buff))).toBe(
      'Réduisez les coûts de 3%.',
    );
    const upgrade = activityPool(inflameDesire, 'coreFormation').excitement.empowered;
    expect(
      text(
        getActivityMasteryTooltipString(
          { name: 'excitement', tier: 'empowered', mastery: upgrade },
          inflameDesire,
        ),
      ),
    ).toBe('Gagnez 1 point avec 9% de chances.');
  });
  it('uses the extracted key for every available realm, effect and rarity', () => {
    const surfaces: Array<(rawTemplate: boolean) => string> = [];
    for (const technique of [...auctionAbilities, ...dualCultivationTechniques]) {
      for (const realm of realms.slice(1)) {
        for (const [name, map] of Object.entries(activityPool(technique, realm))) {
          for (const tier of rarities) {
            const mastery = map[tier];
            if (!mastery) continue;
            surfaces.push((rawTemplate) =>
              getActivityMasteryTooltipString({ name, tier, mastery }, technique, { rawTemplate }),
            );
            if (mastery.kind === 'effect')
              for (const effect of mastery.effects) {
                if (effect.kind === 'createBuff')
                  surfaces.push((rawTemplate) =>
                    getIntimateMasteryBuffTooltipString(effect.buff, { rawTemplate }),
                  );
              }
          }
        }
      }
    }
    const keys = new Set(surfaces.map((render) => render(true)));
    setGlobalLanguage('fr');
    setGlobalTranslations(Object.fromEntries([...keys].map((key) => [key, 'Translated ' + key])));
    for (const render of surfaces) {
      const key = render(true);
      expect(key).not.toMatch(/\{change\}|<num>\d/);
      const output = text(render(false));
      expect(output).toMatch(/^Translated /);
      expect(output).not.toMatch(/\{|\}|undefined|NaN/);
    }
  });
});
