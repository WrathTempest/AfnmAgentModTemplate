import { afterAll, beforeAll, expect, it } from 'vitest';
import { flattenTranslations } from '../../shared/translations/format';
import { expandTooltipTags } from '../components/tooltip/tooltipTagExpander';
import { stormwardPrismS } from '../data/items/artefacts/stormwardPrism';
import { thornwrapBindingsS } from '../data/items/clothing/thornwrapBindings';
import { getBuffTooltipString } from './getBuffTooltipString';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { getFirmamentBreachBuff, getFirmamentBreachCraftingBuff } from './getEffectivePhysicalStats';
import { resolveHarmonyUpgrades } from './harmonyAugment';
import { translateHarmonyUpgrade } from './harmonyUpgradeHelpers';
import {
  resolveEnglish,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
  translateItemBuffGain,
} from './translation';
import { loadTranslationFile } from './translationFiles';

beforeAll(async () => {
  setGlobalTranslations(flattenTranslations(await loadTranslationFile('zh-CN')));
  setGlobalLanguage('zh-CN');
}, 15000);

afterAll(() => {
  setGlobalLanguage('en');
  setGlobalTranslations({});
});

const visible = (text: string) => expandTooltipTags(text).replace(/<[^>]+>/g, '');

it('uses the contextual Incursion sentence in combat and crafting', () => {
  const state = {
    previous: {},
    lifeFlourishing: {
      unlockedSpecies: [],
      storedFigments: [],
      activeIncursions: [{ id: 'test', spawnedYear: 1, spawnedMonth: 1 }],
    },
  };
  const combat = getFirmamentBreachBuff(state);
  const crafting = getFirmamentBreachCraftingBuff(state);
  if (!combat?.tooltip || !crafting) throw new Error('Missing Incursion tooltip');
  const expected = visible(t(combat.tooltip));
  expect(expected).not.toBe(visible(resolveEnglish(combat.tooltip)));
  expect(visible(getBuffTooltipString(combat).tooltip)).toBe(expected);
  expect(visible(getCraftingBuffTooltipString(crafting))).toBe(expected);
});

it.each([stormwardPrismS, thornwrapBindingsS])(
  'localizes both Enhancing Echo buffs for $name',
  (item) => {
    const [upgrade] = resolveHarmonyUpgrades(item, 'enhancingEcho');
    if (!upgrade.buffNames) throw new Error('Expected paired buffs');
    const rendered = visible(translateHarmonyUpgrade(upgrade));
    for (const name of upgrade.buffNames) {
      expect(t(name)).not.toBe(resolveEnglish(name));
      expect(rendered).toContain(t(name));
    }
    expect(rendered).not.toMatch(/ and |\{buff\}/);
    expect(rendered).toContain(String(upgrade.change));
  },
);

it.each([
  ['Uplift S', 3, 1],
  ['Void Compression', 18, 6],
])('keeps the comparison delta out of the %s lookup', (name, stacks, delta) => {
  const suffix = ` <good>(+${delta})</good>`;
  const plain = visible(translateItemBuffGain(stacks, name));
  const compared = visible(translateItemBuffGain(stacks, name, suffix));
  expect(plain).not.toContain(name);
  expect(compared).toContain(`${stacks} (+${delta})`);
  expect(compared.replace(visible(suffix), '')).toBe(plain);
});
