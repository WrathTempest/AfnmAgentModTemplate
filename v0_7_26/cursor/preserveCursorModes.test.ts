// @vitest-environment jsdom

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cursorModeProperty } from './cursorPolicy';

const sheetDescriptors = Object.getOwnPropertyDescriptors(CSSStyleSheet.prototype);
const styleDescriptors = Object.getOwnPropertyDescriptors(CSSStyleDeclaration.prototype);

beforeAll(async () => {
  await import('./preserveCursorModes');
});

afterEach(() => vi.restoreAllMocks());

afterAll(() => {
  Object.defineProperties(CSSStyleSheet.prototype, sheetDescriptors);
  Object.defineProperties(CSSStyleDeclaration.prototype, styleDescriptors);
});

describe('cursor styles inserted into existing stylesheets', () => {
  it('mirrors new media rules without rescanning existing rules', () => {
    const sheet = new CSSStyleSheet();
    for (let index = 0; index < 1000; index += 1) {
      sheet.insertRule(`.existing-${index} { color: red; }`, sheet.cssRules.length);
    }
    const existingRule = sheet.cssRules[0];
    if (!(existingRule instanceof CSSStyleRule)) throw new Error('Expected a style rule');
    const readExistingStyle = vi.spyOn(existingRule.style, 'getPropertyValue');

    for (let index = 0; index < 20; index += 1) {
      const inserted = sheet.insertRule(
        `@media (min-width: 600px) { .new-${index} { cursor: pointer; } }`,
        sheet.cssRules.length,
      );
      const rule = sheet.cssRules[inserted];
      if (!(rule instanceof CSSMediaRule)) throw new Error('Expected a media rule');
      const child = rule.cssRules[0];
      if (!(child instanceof CSSStyleRule)) throw new Error('Expected a style rule');
      expect(child.style.getPropertyValue(cursorModeProperty)).toBe('pointer');
    }

    expect(readExistingStyle).not.toHaveBeenCalled();
  });

  it('mirrors nested groups and preserves cursor priority at the insertion index', () => {
    const sheet = new CSSStyleSheet();
    sheet.insertRule('.existing { cursor: text; }', 0);
    sheet.insertRule(
      '@media (min-width: 600px) { @supports (display: grid) { button { cursor: grab !important; } } }',
      0,
    );
    const media = sheet.cssRules[0];
    if (!(media instanceof CSSMediaRule)) throw new Error('Expected a media rule');
    const supports = media.cssRules[0];
    if (!(supports instanceof CSSSupportsRule)) throw new Error('Expected a supports rule');
    const button = supports.cssRules[0];
    if (!(button instanceof CSSStyleRule)) throw new Error('Expected a style rule');

    expect(button.style.getPropertyValue(cursorModeProperty)).toBe('grab');
    expect(button.style.getPropertyPriority(cursorModeProperty)).toBe('important');
    const existing = sheet.cssRules[1];
    if (!(existing instanceof CSSStyleRule)) throw new Error('Expected a style rule');
    expect(existing.style.getPropertyValue(cursorModeProperty)).toBe('text');
  });

  it('mirrors cursor modes in newly inserted keyframes', () => {
    const sheet = new CSSStyleSheet();
    sheet.insertRule(
      '@keyframes cursor-change { from { cursor: grab; } to { cursor: grabbing; } }',
      0,
    );
    const animation = sheet.cssRules[0];
    if (!(animation instanceof CSSKeyframesRule)) throw new Error('Expected a keyframes rule');

    expect(
      Array.from(animation.cssRules, (frame) => {
        if (!(frame instanceof CSSKeyframeRule)) throw new Error('Expected a keyframe');
        return frame.style.getPropertyValue(cursorModeProperty);
      }),
    ).toEqual(['grab', 'grabbing']);
  });
});
