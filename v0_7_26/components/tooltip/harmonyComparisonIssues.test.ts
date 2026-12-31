import { describe, expect, test } from 'vitest';
import { formatNumber } from '../../util/formatNumber';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { getFullItem } from '../../util/getFullItem';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { getBuffStatsTooltipString } from '../../util/getBuffStatsTooltipString';
import { getTechniqueEffectTemplate } from './artefactTechniqueTemplate';
import { ArtefactTechniqueTooltip } from './ArtefactTechniqueTooltip';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { applyBuffStatDiff, applyTechniqueDiff } from './tooltipUtils';
import { statRowDiff } from './renderCombatStats';
import { rootReducer } from '../../store';
import type { Buff } from '../../types/buff';

const makeEntity = () => {
  const entity = createDefaultEntity();
  entity.realm = 'lifeFlourishing';
  entity.realmProgress = 'Late';
  entity.stats.power = 1_000_000;
  entity.stats.artefactpower = 1_000_000;
  return entity;
};

const testStore = configureStore({
  reducer: rootReducer,
  middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
});

type TestedHarmony = 'alchemical' | 'eccentricDecree' | 'inscription' | 'resonance';

const getTalismanBuff = (itemName: string, harmony?: TestedHarmony) => {
  const item = getFullItem({
    name: itemName,
    harmonyAugment: harmony ? { type: harmony, quality: 12 } : undefined,
  });
  if (item.kind !== 'talisman') throw new Error(`Expected ${itemName} to resolve as a talisman`);
  return item.buffs[0].buff;
};

const getFirstAppliedBuff = (itemName: string, harmony?: TestedHarmony) => {
  const effect = getTalismanBuff(itemName, harmony).onRoundStartEffects?.[0];
  if (!effect || effect.kind !== 'buffSelf') {
    throw new Error(`Expected ${itemName} to apply a buff at round start`);
  }
  if (!('name' in effect.buff)) throw new Error(`Expected ${itemName} to apply a concrete buff`);
  return effect.buff;
};

const renderBuffComparison = (buff: Buff, otherBuff: Buff): string =>
  renderToStaticMarkup(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store: testStore },
      createElement(
        KeyStateContext.Provider,
        { value: { keyDown: {} } },
        createElement(
          GameTooltipContext.Provider,
          { value: INLINE_TOOLTIP_CONTEXT },
          createElement(BuffTooltip, { buff, otherBuff, entity: makeEntity() }),
        ),
      ),
    ),
  );

describe('harmony item comparison regressions', () => {
  test('#9732 keeps the Tempestbloom threshold aligned with the base technique', () => {
    const base = getFullItem({ name: 'Tempestbloom Orb S' });
    const augmented = getFullItem({
      name: 'Tempestbloom Orb S',
      harmonyAugment: { type: 'alchemical', quality: 12 },
    });
    if (base.kind !== 'artefact' || augmented.kind !== 'artefact') {
      throw new Error('Expected Tempestbloom Orb S to resolve as an artefact');
    }

    const entity = makeEntity();
    expect(getTechniqueEffectTemplate(augmented, augmented.techniques[0], entity)).toBe(
      getTechniqueEffectTemplate(base, base.techniques[0], entity),
    );
  });

  test('#9732 renders the Tempestbloom threshold as 6 (-4) in green', () => {
    const base = getFullItem({ name: 'Tempestbloom Orb S' });
    const augmented = getFullItem({
      name: 'Tempestbloom Orb S',
      harmonyAugment: { type: 'alchemical', quality: 12 },
    });
    if (base.kind !== 'artefact' || augmented.kind !== 'artefact') {
      throw new Error('Expected Tempestbloom Orb S to resolve as an artefact');
    }

    const markup = renderToStaticMarkup(
      createElement(ArtefactTechniqueTooltip, {
        artefact: augmented,
        technique: augmented.techniques[0],
        otherArtefact: base,
        otherTechnique: base.techniques[0],
        entity: makeEntity(),
        nonStandalone: true,
        skipBuffs: true,
      }),
    );

    expect(markup).toContain('6');
    expect(markup).toMatch(/color:#32cd32[^>]*>\(-4\)<\/span>/);
    expect(markup).not.toMatch(/color:#ff6347[^>]*>\(-4\)<\/span>/);
  });

  test('#9733 reconciles the Tempestbloom damage delta with its displayed integers', () => {
    const result = applyTechniqueDiff(
      `Deal <num>${formatNumber(1257137)}</num> damage.`,
      { '[0].amount': 1_257_137.4 },
      { '[0].amount': 727_509.5 },
      'Deal {[0].amount} damage.',
    );

    expect(result).toContain(`(+${formatNumber(529628)})`);
    expect(result).not.toContain('529,627.9');
  });

  test('#9736 adds Abyssal Seal harmony percentages across thresholds', () => {
    const armour = getFirstAppliedBuff('Abyssal Seal S', 'resonance');
    expect(armour.stats?.barrierMitigation?.value).toBeCloseTo(4.8);
    expect(armour.stats?.barrierMitigation?.max?.value).toBeCloseTo(38.4);
  });

  test('#9737 compares the Abyssal Armour cap in displayed stack units', () => {
    const armour = getFirstAppliedBuff('Abyssal Seal S', 'eccentricDecree');
    const baseArmour = getFirstAppliedBuff('Abyssal Seal S');
    const result = getBuffStatsTooltipString(armour, {
      variables: makeEntity().stats,
      realm: 'lifeFlourishing',
    });
    const baseResult = getBuffStatsTooltipString(baseArmour, {
      variables: makeEntity().stats,
      realm: 'lifeFlourishing',
    });
    const dr = result?.statValues.get('dr');

    expect(dr?.value).toBeCloseTo(4.8);
    expect(dr?.maxValue).toBe(8);
    expect(dr?.maxPercent).toBe(false);
    expect(result?.statLines.join(' ')).toContain('maximum of <num>8</num>');

    if (!result || !baseResult) throw new Error('Expected Abyssal Armour stat tooltips');
    const compared = applyBuffStatDiff(
      result.statLines.join(' '),
      result.statValues,
      baseResult.statValues,
    );
    expect(compared).toContain('(+1.8%)');
    expect(compared).toContain('<num>8</num>');
    expect(compared).not.toMatch(/<num>8<\/num>\s*<(?:good|bad)>/);
  });

  test('#9738 renders one Crystal Phase healing delta for Resonant Stone Seal S', () => {
    const base = getTalismanBuff('Resonant Stone Seal S');
    const augmented = getTalismanBuff('Resonant Stone Seal S', 'alchemical');
    const markup = renderBuffComparison(augmented, base);

    expect(markup).toContain('Crystal Phase');
    expect(markup).toContain(`(+${formatNumber(120000)})`);
    expect(markup.match(/\(\+/g)).toHaveLength(1);
  });

  test('#9739 renders one healing delta for Heliolunar Eclipseheart S', () => {
    const base = getTalismanBuff('Heliolunar Eclipseheart S');
    const augmented = getTalismanBuff('Heliolunar Eclipseheart S', 'inscription');
    const markup = renderBuffComparison(augmented, base);

    expect(markup).toContain('Heliolunar Eclipseheart S');
    expect(markup).toContain(`(+${formatNumber(240000)})`);
    expect(markup.match(/\(\+/g)).toHaveLength(1);
  });

  test('#9738 and #9739 do not repeat fully added root stats', () => {
    const result = statRowDiff(227_070, 0);
    expect(result.rowSx).toBeDefined();
    expect(result.diff).toBe('');
  });
});
