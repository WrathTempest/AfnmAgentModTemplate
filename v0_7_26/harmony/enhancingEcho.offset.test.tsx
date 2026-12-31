// @vitest-environment jsdom
/** Regression test for issue #10796. Asserts Enhancing Echo routes through
 * the same HarmonyFrame positioning the other harmonies use. */
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { enhancingEchoHarmony } from './enhancingEcho';
import {
  HARMONY_FRAME_LEFT,
  HARMONY_FRAME_TOP,
  HARMONY_FRAME_WIDTH,
  HARMONY_FRAME_HEIGHT,
} from './HarmonyFrame';
import { HarmonyData } from '../types/craftingState';

const collectRules = (): string[] => {
  const rules: string[] = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    const sheet = document.styleSheets[i];
    if (!sheet) continue;
    let cssRules: CSSRuleList | null = null;
    try {
      cssRules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!cssRules) continue;
    for (let j = 0; j < cssRules.length; j++) {
      rules.push(cssRules[j].cssText);
    }
  }
  return rules;
};

const findRuleForClass = (rules: string[], classAttr: string): string | undefined => {
  const classes = classAttr.split(/\s+/).filter((c) => c.startsWith('css-'));
  for (const className of classes) {
    const match = rules.find(
      (rule) => rule.startsWith(`.${className} `) || rule.startsWith(`.${className}{`),
    );
    if (match) return match;
  }
  return undefined;
};

const rulePct = (rule: string, property: string): number => {
  const match = rule.match(new RegExp(`${property}:\\s*(-?[\\d.]+)%`));
  if (!match) throw new Error(`Missing ${property} percentage in CSS rule: ${rule}`);
  return Number(match[1]);
};

const makeData = (): HarmonyData => ({
  recommendedTechniqueTypes: [],
  enhancingEcho: {
    attunedType: undefined,
    lastOutcome: undefined,
    lastActionType: undefined,
    pulseKey: 0,
  },
});

describe('Enhancing Echo positioning (issue #10796)', () => {
  it('sizes the outer box off --harmony-size, not off the viewport', () => {
    const result = render(
      React.createElement('div', { style: { ['--harmony-size' as never]: '500px' } },
        enhancingEchoHarmony.renderComponent(makeData())),
    );

    const outer = result.container.querySelector('#enhancingEcho');
    if (!outer) throw new Error('Enhancing Echo did not render its #enhancingEcho element');
    const outerBox = outer.querySelector(':scope > div');
    if (!outerBox) throw new Error('Enhancing Echo outer wrapper is missing');

    const rules = collectRules();
    const outerClass = outerBox.getAttribute('class') ?? '';
    const outerRule = findRuleForClass(rules, outerClass);
    if (!outerRule) throw new Error(`No CSS rule found for class ${outerClass}`);

    expect(outerRule).toContain('var(--harmony-size');
    expect(outerRule).not.toMatch(/width:\s*calc\(min\(35vw,\s*35vh\)\)/);
    expect(outerRule).not.toMatch(/height:\s*calc\(min\(35vw,\s*35vh\)\)/);
  });

  it('positions the art area using HARMONY_FRAME_* constants', () => {
    const result = render(
      React.createElement('div', { style: { ['--harmony-size' as never]: '500px' } },
        enhancingEchoHarmony.renderComponent(makeData())),
    );

    const outer = result.container.querySelector('#enhancingEcho');
    if (!outer) throw new Error('Enhancing Echo did not render its #enhancingEcho element');
    const outerBox = outer.querySelector(':scope > div');
    if (!outerBox) throw new Error('Enhancing Echo outer wrapper is missing');
    const artArea = outerBox.querySelector(':scope > div');
    if (!artArea) throw new Error('Enhancing Echo art-area wrapper is missing');

    const rules = collectRules();
    const artClass = artArea.getAttribute('class') ?? '';
    const artRule = findRuleForClass(rules, artClass);
    if (!artRule) throw new Error(`No CSS rule found for class ${artClass}`);

    expect(rulePct(artRule, 'left')).toBeCloseTo(HARMONY_FRAME_LEFT, 4);
    expect(rulePct(artRule, 'top')).toBeCloseTo(HARMONY_FRAME_TOP, 4);
    expect(rulePct(artRule, 'width')).toBeCloseTo(HARMONY_FRAME_WIDTH, 4);
    expect(rulePct(artRule, 'height')).toBeCloseTo(HARMONY_FRAME_HEIGHT, 3);
  });
});
