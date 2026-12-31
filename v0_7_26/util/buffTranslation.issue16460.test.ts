import { afterAll, beforeAll, expect, it } from 'vitest';
import { flattenTranslations } from '../../shared/translations/format';
import { barrierDebtBuff } from '../combat/barrierDebt';
import { extractNumericPlaceholders } from '../components/tooltip/tooltipUtils';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import { physicalStatistics } from '../types/stat';
import { getBuffTooltipString } from './getBuffTooltipString';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { buildCraftingStatLine } from './getCraftingStatLineTooltip';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from './getThresholdBuffs';
import {
  getGlobalTranslations,
  insertNumericPlaceholders,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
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

it('localizes Infinite Dantian and its live stored barrier in combat', () => {
  const { buff } = getThresholdCombatBuff('dantian', 'major', 1, 'Infinite Dantian');
  const key = getBuffTooltipString(buff, { rawTemplate: true }).tooltip;
  buff.internalState = { barrierStored: 92_878_000_000 };
  expect(getBuffTooltipString(buff, { rawTemplate: true }).tooltip).toBe(key);
  const { tooltip } = getBuffTooltipString(buff);
  const text = tooltip.replace(/<[^>]+>/g, '');
  expect(text).toContain('储存初始护体灵光');
  expect(text).toContain('150%');
  expect(text).toContain('失去1层');
  expect(text).toContain('已储存护体灵光：928.78亿');
});

it('includes the live barrier debt in the extracted sentence', () => {
  const buff = { ...barrierDebtBuff, internalState: { barrierDebt: 73 } };
  const key = getBuffTooltipString(buff, { rawTemplate: true }).tooltip;
  expect(key).toContain('<br />Barrier debt: <num>{0}</num>');
  expect(getGlobalTranslations()[key]).toBeTruthy();
  expect(getBuffTooltipString(buff).tooltip.replace(/<[^>]+>/g, '')).toContain('护体灵光债务：73');
});

it('keeps the authored recovery amount and the live count in one crafting template', () => {
  const { buff } = getThresholdCraftingBuff('flesh', 'major', 1, 'Eternal Flesh');
  const key = getCraftingBuffTooltipString(buff, { rawTemplate: true });
  expect(key).toContain('restore <num>{amount}</num> stability');
  buff.internalState = { stabilityRecoveries: 1, recoveryLimit: 2 };
  expect(getCraftingBuffTooltipString(buff, { rawTemplate: true })).toBe(key);
  const text = getCraftingBuffTooltipString(buff).replace(/<[^>]+>/g, '');
  expect(text).toContain('恢复30点稳定度');
  expect(text).toContain('已恢复次数：1 / 2');
});

it('keeps the combined translation for the base Dantian', () => {
  const { buff } = getThresholdCombatBuff('dantian', 'major', 1);
  const { tooltip } = getBuffTooltipString(buff);
  expect(tooltip.replace(/<[^>]+>/g, '')).toContain('已储存护体灵光：0');
});

it('uses translated stat labels for Heavenbinding Insight while preserving the bonus', () => {
  const { buff } = getThresholdCraftingBuff('digestion', 'major', 1, 'Heavenbinding Insight');
  for (const stat of ['cauldronBoost', 'flameBoost'] as const) {
    const exp = buff.stats?.[stat];
    if (!exp) throw new Error(stat);
    const line = buildCraftingStatLine(stat, exp, {});
    if (!line) throw new Error(stat);
    const { template, values } = extractNumericPlaceholders(line);
    expect(getGlobalTranslations()[template]).toBeTruthy();
    const translated = insertNumericPlaceholders(t(template), values);
    expect(translated).toContain(stat === 'cauldronBoost' ? '丹鼎加成' : '炉火加成');
    expect(translated).toContain('<num>+40%</num>');
  }
});

it('keeps the combined English template for extraction', () => {
  const { buff } = getThresholdCombatBuff('dantian', 'major', 1, 'Infinite Dantian');
  const { tooltip } = getBuffTooltipString(buff, { rawTemplate: true });
  expect(tooltip).toContain('Store <num>{0}</num>');
  expect(tooltip).toContain('lose <num>{1}</num> stack.<br />Stored Barrier: <num>{2}</num>');
});

it('renders every forging path in combat and crafting, including referenced buff names', () => {
  for (const stat of physicalStatistics) {
    for (const path of [undefined, ...Object.keys(forgedStats[stat].paths)]) {
      for (const threshold of [0, 2]) {
        const combat = getThresholdCombatBuff(stat, 'major', threshold, path).buff;
        const craft = getThresholdCraftingBuff(stat, 'major', threshold, path).buff;
        for (const key of [
          getBuffTooltipString(combat, { rawTemplate: true }).tooltip,
          getCraftingBuffTooltipString(craft, { rawTemplate: true }),
        ]) {
          if (key) expect(getGlobalTranslations()[key], key).toBeTruthy();
        }
        const text = [getBuffTooltipString(combat).tooltip, getCraftingBuffTooltipString(craft)]
          .join(' ')
          .replace(/<[^>]+>/g, '');
        expect(text, combat.name).not.toMatch(/[a-z]{3}|[{}]|\[\[/i);
      }
    }
  }
});
