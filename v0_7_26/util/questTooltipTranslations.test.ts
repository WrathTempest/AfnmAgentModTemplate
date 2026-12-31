import { afterEach, expect, it } from 'vitest';
import { flattenTranslations } from '../../shared/translations/format';
import { craftingTechniques } from '../data/crafting/allActions';
import { temptationsFusion, temptationsRefine } from '../data/crafting/starObserverActions';
import { cruiserCannonBuffUVI } from '../data/items/mount/observerMounts';
import { enhancedSoulHoarder } from '../data/monsters/qiCondensation/soulHoarder';
import { enhancedEmpoweredGuimancer } from '../data/monsters/qiCondensation/empoweredGuimancer';
import { enhancedLinghunTorchbearer } from '../data/monsters/qiCondensation/linghunTorchbearer';
import { getBuffTooltipString } from './getBuffTooltipString';
import { getCraftingTechniqueTooltipString } from './getCraftingTechniqueTooltipString';
import { getTechniqueTooltipString } from './getTechniqueTooltipString';
import { setGlobalLanguage, setGlobalTranslations } from './translation';
import { loadTranslationFile } from './translationFiles';

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

it('renders the reported quest, inventory and crafting tooltips from the shipped Chinese catalogue', async () => {
  setGlobalLanguage('zh-CN');
  setGlobalTranslations(flattenTranslations(await loadTranslationFile('zh-CN')));
  for (const [enemy, name, translated] of [
    [enhancedSoulHoarder, 'Rending Claws', '已增强'],
    [enhancedEmpoweredGuimancer, 'Void Soulmass', '魂团'],
    [enhancedLinghunTorchbearer, 'Soulcombustion', '魂焰'],
  ] as const) {
    const technique = enemy.stances
      .flatMap((stance) => stance.techniques)
      .find((tech) => tech.name === name);
    if (!technique) throw new Error(name);
    const text = getTechniqueTooltipString(technique);
    expect(text).toContain(translated);
    expect(text).not.toMatch(/damage|stacks|\[\[|\{\d+\}/);
  }
  for (const technique of [temptationsFusion, temptationsRefine]) {
    expect(getCraftingTechniqueTooltipString(technique)).toContain('当前增加');
  }
  const inventory = getBuffTooltipString(cruiserCannonBuffUVI, { inventoryItems: [] }).tooltip;
  expect(inventory).toContain('背包中有');
  expect(inventory).not.toMatch(/Cruiser Shot|in inventory/);
});

it('keeps the shipped Chinese catalogue in sync with every crafting technique tooltip', async () => {
  const translations = flattenTranslations(await loadTranslationFile('zh-CN'));
  for (const technique of craftingTechniques) {
    const key = getCraftingTechniqueTooltipString(technique, { rawTemplate: true });
    if (key) expect(translations[key], technique.name).toBeTruthy();
  }
});
