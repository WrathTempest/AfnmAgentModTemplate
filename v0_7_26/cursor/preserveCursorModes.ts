import { cursorModeProperty } from './cursorPolicy';

// Preserve the existing CSS cascade as metadata for the native cursor controller. The
// actual `cursor` property stays suppressed by the preload's user stylesheet.
// This runs before React/Emotion, so newly inserted rules already carry a mode.
const nativeSetProperty = CSSStyleDeclaration.prototype.setProperty;
const nativeRemoveProperty = CSSStyleDeclaration.prototype.removeProperty;

function mirror(style: CSSStyleDeclaration): void {
  const value = style.getPropertyValue('cursor');
  const priority = style.getPropertyPriority('cursor');
  if (!value) {
    if (style.getPropertyValue(cursorModeProperty)) {
      nativeRemoveProperty.call(style, cursorModeProperty);
    }
  } else if (
    style.getPropertyValue(cursorModeProperty) !== value ||
    style.getPropertyPriority(cursorModeProperty) !== priority
  ) {
    nativeSetProperty.call(style, cursorModeProperty, value, priority);
  }
}

function mirrorRule(rule: CSSRule): void {
  if (rule instanceof CSSStyleRule || rule instanceof CSSKeyframeRule) mirror(rule.style);
  if (rule instanceof CSSGroupingRule || rule instanceof CSSKeyframesRule) {
    mirrorRules(rule.cssRules);
  }
  if (rule instanceof CSSImportRule && rule.styleSheet) mirrorSheet(rule.styleSheet);
}

function mirrorRules(rules: CSSRuleList): void {
  for (const rule of rules) mirrorRule(rule);
}

function mirrorSheet(sheet: CSSStyleSheet): void {
  try {
    mirrorRules(sheet.cssRules);
  } catch (error) {
    // Cross-origin stylesheets may be opaque. They still cannot enable a native
    // cursor; the native cursor controller uses the inherited/default mode in that case.
    if (!(error instanceof DOMException && error.name === 'SecurityError'))
      throw error;
  }
}

const insertRule = CSSStyleSheet.prototype.insertRule;
CSSStyleSheet.prototype.insertRule = function (
  this: CSSStyleSheet,
  rule,
  index,
) {
  const inserted = insertRule.call(this, rule, index);
  // Emotion inserts responsive styles as grouping rules. Scanning the whole
  // sheet for each one makes screen rendering quadratic as styles accumulate.
  mirrorRule(this.cssRules[inserted]);
  return inserted;
};

const replaceSync = CSSStyleSheet.prototype.replaceSync;
CSSStyleSheet.prototype.replaceSync = function (this: CSSStyleSheet, text) {
  replaceSync.call(this, text);
  mirrorSheet(this);
};

const replace = CSSStyleSheet.prototype.replace;
CSSStyleSheet.prototype.replace = async function (this: CSSStyleSheet, text) {
  const sheet = await replace.call(this, text);
  mirrorSheet(sheet);
  return sheet;
};

CSSStyleDeclaration.prototype.setProperty = function (
  this: CSSStyleDeclaration,
  property,
  value,
  priority,
) {
  nativeSetProperty.call(this, property, value, priority);
  if (property.toLowerCase() === 'cursor') mirror(this);
};
CSSStyleDeclaration.prototype.removeProperty = function (
  this: CSSStyleDeclaration,
  property,
) {
  const previous = nativeRemoveProperty.call(this, property);
  if (property.toLowerCase() === 'cursor') mirror(this);
  return previous;
};

// React and animation libraries usually assign style.cursor directly.
for (const property of ['cursor', 'cssText']) {
  const descriptor = Object.getOwnPropertyDescriptor(
    CSSStyleDeclaration.prototype,
    property,
  );
  const setter = descriptor?.set;
  if (setter) {
    Object.defineProperty(CSSStyleDeclaration.prototype, property, {
      ...descriptor,
      set(this: CSSStyleDeclaration, value: string) {
        setter.call(this, value);
        mirror(this);
      },
    });
  }
}

function mirrorElement(element: Element): void {
  if (element instanceof HTMLElement || element instanceof SVGElement)
    mirror(element.style);
  if (
    element instanceof HTMLStyleElement ||
    element instanceof HTMLLinkElement
  ) {
    if (element.sheet) mirrorSheet(element.sheet);
  }
}

function mirrorTree(node: Node): void {
  if (!(node instanceof Element)) return;
  mirrorElement(node);
  node
    .querySelectorAll('[style], style, link[rel="stylesheet"]')
    .forEach(mirrorElement);
}

new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === 'attributes' && record.target instanceof Element) {
      mirrorElement(record.target);
    } else {
      record.addedNodes.forEach(mirrorTree);
      const parent =
        record.target instanceof Element
          ? record.target
          : record.target.parentElement;
      if (parent instanceof HTMLStyleElement && parent.sheet)
        mirrorSheet(parent.sheet);
    }
  }
}).observe(document, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['style'],
});

document.addEventListener(
  'load',
  (event) => {
    if (event.target instanceof HTMLLinkElement && event.target.sheet)
      mirrorSheet(event.target.sheet);
  },
  true,
);
for (const sheet of document.styleSheets) mirrorSheet(sheet);
document.querySelectorAll('[style]').forEach(mirrorElement);
