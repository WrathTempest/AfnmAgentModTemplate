import { Children, isValidElement, type ReactNode } from 'react';
import type { ControllerDirection } from './controllerTypes';
import type { ControllerTabButtons } from '../../types/controller';

const TARGET_SELECTOR =
  'button,a[href],input:not([type="hidden"]),textarea,select,summary,[role="button"],[role="checkbox"],[role="radio"],[role="option"],[role="menuitem"],[role="combobox"],[role="slider"],[data-controller-focusable],[data-controller-inspect]';

export function controllerTooltipText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(controllerTooltipText).join(' ');
  if (isValidElement<{ children?: ReactNode }>(node))
    return Children.toArray(node.props.children).map(controllerTooltipText).join(' ');
  return '';
}

export function controllerPanOffset(element: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2;
  const left = Math.min(320, innerWidth * 0.24),
    right = innerWidth - Math.min(280, innerWidth * 0.22);
  const top = 100,
    bottom = innerHeight - 100;
  return {
    x: x < left ? left - x : x > right ? right - x : 0,
    y: y < top ? top - y : y > bottom ? bottom - y : 0,
  };
}

export function findControllerTooltipTarget(
  anchor: Element | undefined | null,
): HTMLElement | undefined {
  if (!anchor) return;
  if (!(anchor instanceof HTMLElement)) return anchor.closest<HTMLElement>('button') ?? undefined;
  if (anchor.matches('.virtuoso-item,button,[role="button"],input,[tabindex]')) return anchor;
  return (
    anchor.querySelector<HTMLElement>('.virtuoso-item,button,[role="button"],input,[tabindex]') ??
    anchor
  );
}

export function controllerRendered(element: HTMLElement) {
  if (!element.isConnected || element.closest('[hidden],[inert],[aria-hidden="true"]'))
    return false;
  const bounds = element.getBoundingClientRect();
  return (
    bounds.width > 0 &&
    bounds.height > 0 &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== 'hidden'
  );
}

export function controllerCloseTarget(scope: HTMLElement): HTMLElement | undefined {
  return [...scope.querySelectorAll<HTMLElement>('[data-controller-close]')].find(
    (element) => controllerRendered(element) && controllerCanActivate(element),
  );
}

export function controllerActivate(element: HTMLElement) {
  if (!controllerCanActivate(element)) return;
  const action = controllerPrimaryTarget(element);
  if (!action) return;
  const bounds = action.getBoundingClientRect();
  action.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 0,
      detail: 1,
      clientX: bounds.x + bounds.width / 2,
      clientY: bounds.y + bounds.height / 2,
    }),
  );
}

export function controllerScope(root: HTMLElement = document.body) {
  const native = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
    .filter(controllerRendered)
    .at(-1);
  const boundary = native ?? root;
  const tutorial = document.querySelector<HTMLElement>('[data-controller-tutorial-target="true"]');
  if (
    tutorial &&
    !tutorial.closest('[data-controller-ignore]') &&
    boundary.contains(tutorial) &&
    controllerRendered(tutorial)
  )
    return tutorial;
  const overlays = [
    ...boundary.querySelectorAll<HTMLElement>(
      '.MuiModal-root,.MuiAutocomplete-popper,[data-controller-modal]',
    ),
  ].filter(controllerRendered);
  const overlay =
    overlays
      .map((element, index) => ({
        element,
        index,
        z: element.matches('dialog[open]')
          ? Number.MAX_SAFE_INTEGER
          : Number.parseInt(getComputedStyle(element).zIndex, 10) || 1300,
      }))
      .sort((a, b) =>
        a.element.contains(b.element)
          ? -1
          : b.element.contains(a.element)
            ? 1
            : a.z - b.z || a.index - b.index,
      )
      .at(-1)?.element ?? boundary;
  return (
    [...overlay.querySelectorAll<HTMLElement>('[data-controller-scope]')]
      .filter(controllerRendered)
      .at(-1) ?? overlay
  );
}

function controllerEligibleTarget(element: HTMLElement, scope: HTMLElement) {
  const selector = scope.dataset.controllerFocusSelector;
  if (selector && !element.matches(selector)) return false;
  if (
    element.closest('[data-controller-cursor-map]') &&
    element.closest('.react-flow__node-location,.react-flow__controls')
  )
    return false;
  if (
    !controllerRendered(element) ||
    element.closest('[data-controller-ignore]') ||
    (element.closest('[data-controller-item]') !== null &&
      !element.matches('[data-controller-item]')) ||
    (element.matches(':disabled,[aria-disabled="true"]') &&
      !element.hasAttribute('data-controller-inspect')) ||
    element.closest('[role="tablist"],[data-controller-tabs]')
  )
    return false;
  const interactiveParent = element.parentElement?.closest<HTMLElement>(
    'button,[role="button"],[data-controller-focusable]',
  );
  if (
    interactiveParent &&
    scope.contains(interactiveParent) &&
    !element.matches('button,a[href],input,textarea,select,[role="button"],[role="combobox"]')
  )
    return false;
  if (
    element.matches('[data-controller-inspect]') &&
    !element.matches('button,input,textarea,select,[role]') &&
    element.querySelector(TARGET_SELECTOR)
  )
    return false;
  return true;
}

/** Ordinary controls can retain focus without measuring all their neighbours. */
export function controllerCanRetainFocus(element: HTMLElement, scope: HTMLElement) {
  return (
    element.matches(
      'button,a[href],input:not([type="hidden"]),textarea,select,summary,[role="button"],[data-controller-map-cursor]',
    ) &&
    !element.matches('[data-controller-close],[data-controller-beam-cell]') &&
    // Disabled inspect targets in beam grids use the overlap checks below.
    (!element.hasAttribute('data-controller-inspect') ||
      controllerCanActivate(element) ||
      !scope.querySelector('[data-controller-beam-cell]')) &&
    controllerEligibleTarget(element, scope)
  );
}

export function controllerTargets(scope: HTMLElement) {
  const cells = [...scope.querySelectorAll<HTMLElement>('[data-controller-beam-cell]')];
  const gridControls = cells.length
    ? [...scope.querySelectorAll<HTMLElement>('button,[role="button"]')].filter(
        controllerCanActivate,
      )
    : [];
  const targets = [
    ...(scope.matches(TARGET_SELECTOR) ? [scope] : []),
    ...scope.querySelectorAll<HTMLElement>(TARGET_SELECTOR),
  ].filter((element) => {
    if (!controllerEligibleTarget(element, scope)) return false;
    if (element.hasAttribute('data-controller-beam-cell')) {
      const bounds = element.getBoundingClientRect();
      if (
        gridControls.some((control) => {
          if (!controllerRendered(control)) return false;
          const other = control.getBoundingClientRect();
          return (
            Math.abs(bounds.x + bounds.width / 2 - other.x - other.width / 2) < 4 &&
            Math.abs(bounds.y + bounds.height / 2 - other.y - other.height / 2) < 4
          );
        })
      )
        return false;
    }
    if (
      cells.length &&
      element.matches('[data-controller-inspect]') &&
      !controllerCanActivate(element)
    ) {
      const bounds = element.getBoundingClientRect();
      if (
        cells.some((cell) => {
          const other = cell.getBoundingClientRect();
          return (
            Math.abs(bounds.x + bounds.width / 2 - other.x - other.width / 2) < 4 &&
            Math.abs(bounds.y + bounds.height / 2 - other.y - other.height / 2) < 4
          );
        })
      )
        return false;
    }
    return true;
  });
  return targets.some((element) => !element.hasAttribute('data-controller-close'))
    ? targets.filter((element) => !element.hasAttribute('data-controller-close'))
    : targets;
}

export function controllerElementLabel(element: HTMLElement) {
  const inputLabel =
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
      ? element.labels?.[0]?.textContent
      : undefined;
  const label =
    element.getAttribute('aria-label') ||
    inputLabel ||
    element.getAttribute('title') ||
    element.textContent?.trim() ||
    '';
  return label.replace(/^[\d,.]+ stacks? of /, '').trim();
}

export function controllerElementKey(element: HTMLElement) {
  return (
    element.closest<HTMLElement>('[data-controller-key]')?.dataset.controllerKey ??
    (element.matches('.virtuoso-item,[data-controller-key]')
      ? element.getAttribute('aria-label')
      : null)
  );
}

/** Keep the same item after a remount, or advance into its former list position. */
export function controllerPositionTarget(
  source: HTMLElement | null | undefined,
  region: HTMLElement | null,
  targets: readonly HTMLElement[],
): HTMLElement | undefined {
  const position = source?.dataset.controllerPosition;
  if (position === undefined || !region || !Number.isFinite(Number(position))) return;
  const positioned = targets.filter(
    (element) =>
      element.dataset.controllerPosition !== undefined &&
      element.closest('[data-controller-region]') === region,
  );
  const key = source ? controllerElementKey(source) : null;
  return (
    (key ? positioned.find((element) => controllerElementKey(element) === key) : undefined) ??
    positioned.find((element) => Number(element.dataset.controllerPosition) >= Number(position)) ??
    positioned.at(-1)
  );
}

export function controllerFavouriteTarget(element: HTMLElement | null) {
  return element
    ?.closest<HTMLElement>('[data-controller-favourite-label]')
    ?.querySelector<HTMLElement>('[data-controller-favourite]');
}

export function controllerCanActivate(element: HTMLElement) {
  const action = controllerPrimaryTarget(element);
  if (!action) return false;
  return (
    !action.matches(':disabled,[aria-disabled="true"]') &&
    (action.matches(
      'button,a[href],summary,input,textarea,select,[role="button"],[role="option"],[role="menuitem"],[role="combobox"],[role="checkbox"],[role="radio"]',
    ) ||
      typeof action.onclick === 'function')
  );
}

export function controllerPrimaryTarget(element: HTMLElement) {
  return element.matches('[data-controller-item]') &&
    !element.hasAttribute('data-controller-primary')
    ? element.querySelector<HTMLElement>('[data-controller-primary]')
    : element;
}

export function controllerScrollParent(element: HTMLElement, scope: HTMLElement) {
  for (
    let parent: HTMLElement | null = element === scope ? scope : element.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const style = getComputedStyle(parent);
    if (
      (/(auto|scroll)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight + 1) ||
      (/(auto|scroll)/.test(style.overflowX) && parent.scrollWidth > parent.clientWidth + 1)
    )
      return parent;
    if (parent === scope) break;
  }
  return undefined;
}

export function controllerFallbackScroller(scope: HTMLElement) {
  return [scope, ...scope.querySelectorAll<HTMLElement>('div,section,article')]
    .filter((element) => {
      if (!controllerRendered(element)) return false;
      const style = getComputedStyle(element);
      return (
        (/(auto|scroll)/.test(style.overflowY) &&
          element.scrollHeight > element.clientHeight + 1) ||
        (/(auto|scroll)/.test(style.overflowX) && element.scrollWidth > element.clientWidth + 1)
      );
    })
    .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
}

export function controllerInViewport(element: HTMLElement, scope: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  const scroller = controllerScrollParent(element, scope);
  const viewport = (scroller ?? scope).getBoundingClientRect();
  const padding = scroller
    ? Number.parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0
    : 0;
  return (
    bounds.bottom > viewport.top + padding &&
    bounds.top < viewport.bottom &&
    bounds.right > viewport.left &&
    bounds.left < viewport.right
  );
}

function point(element: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
}

export function controllerNextFocus(
  current: HTMLElement,
  targets: HTMLElement[],
  direction: ControllerDirection,
) {
  const origin = point(current);
  const horizontal = direction === 'left' || direction === 'right';
  const region = current.closest<HTMLElement>('[data-controller-region]');
  const spatial = region?.dataset.controllerLayout === 'spatial';
  const grid = current.closest<HTMLElement>('[data-controller-grid]');
  if (horizontal && grid && !spatial) {
    const row = targets
      .filter(
        (target) =>
          target.closest('[data-controller-grid]') === grid &&
          Math.abs(point(target).y - origin.y) < current.getBoundingClientRect().height / 2,
      )
      .sort((a, b) => point(a).x - point(b).x);
    const index = row.indexOf(current);
    if (index >= 0) return row[(index + (direction === 'left' ? -1 : 1) + row.length) % row.length];
  }
  let candidates = targets.filter((target) => {
    const next = point(target);
    const primary =
      direction === 'right'
        ? next.x - origin.x
        : direction === 'left'
          ? origin.x - next.x
          : direction === 'down'
            ? next.y - origin.y
            : origin.y - next.y;
    return target !== current && primary > 8;
  });
  if (region) {
    const nextRegion =
      !horizontal &&
      (region.dataset.controllerRegion === 'items' && direction === 'up'
        ? 'equipment'
        : region.dataset.controllerRegion === 'equipment'
          ? direction === 'down'
            ? 'items'
            : 'loadout'
          : undefined);
    const preferred = nextRegion
      ? candidates.filter(
          (target) =>
            target.closest('[data-controller-region]')?.getAttribute('data-controller-region') ===
            nextRegion,
        )
      : [];
    const local = candidates.filter(
      (target) =>
        target.closest('[data-controller-region]') === region &&
        (!horizontal ||
          spatial ||
          Math.abs(point(target).y - origin.y) < current.getBoundingClientRect().height / 2),
    );
    if (preferred.length && !local.length) candidates = preferred;
    else if (
      local.length ||
      (horizontal && region.hasAttribute('data-controller-grid')) ||
      (!horizontal && region.dataset.controllerAxis === 'vertical')
    )
      candidates = local;
    else if (!horizontal && region.dataset.controllerRegion === 'loadout') {
      candidates = candidates.filter(
        (target) =>
          target.closest('[data-controller-region]')?.getAttribute('data-controller-region') ===
          'equipment',
      );
    }
  }
  if (!candidates.length) return current;
  if (spatial) {
    const score = (target: HTMLElement) => {
      const next = point(target);
      const primary = horizontal ? Math.abs(next.x - origin.x) : Math.abs(next.y - origin.y);
      // Prefer nearby controls that advance in the requested direction, rather
      // than jumping sideways to whichever control happens to share a row.
      return Math.hypot(next.x - origin.x, next.y - origin.y) - primary * 0.4;
    };
    return candidates.sort((a, b) => score(a) - score(b))[0];
  }
  if (horizontal)
    return candidates.sort(
      (a, b) =>
        Math.abs(point(a).x - origin.x) +
        Math.abs(point(a).y - origin.y) * 3 -
        Math.abs(point(b).x - origin.x) -
        Math.abs(point(b).y - origin.y) * 3,
    )[0];
  const nearestRow = Math.min(...candidates.map((target) => Math.abs(point(target).y - origin.y)));
  return candidates
    .filter((target) => Math.abs(point(target).y - origin.y) < nearestRow + 18)
    .sort((a, b) => Math.abs(point(a).x - origin.x) - Math.abs(point(b).x - origin.x))[0];
}

export function controllerTabGroup(
  scope: HTMLElement,
  focused: HTMLElement | null,
  buttons: ControllerTabButtons = 'bumpers',
) {
  const containingGroup = scope.closest<HTMLElement>('[role="tablist"]');
  const groups = [
    ...new Set([
      ...(scope.matches('[role="tablist"]') ? [scope] : []),
      ...scope.querySelectorAll<HTMLElement>('[role="tablist"]'),
      ...(containingGroup ? [containingGroup] : []),
    ]),
  ].filter(
    (group) =>
      controllerRendered(group) &&
      (group.closest<HTMLElement>('[data-controller-tab-buttons]')?.dataset.controllerTabButtons ??
        'bumpers') === buttons,
  );
  if (!groups.length) return undefined;
  const current = focused?.getBoundingClientRect();
  return groups.sort((a, b) => {
    if (!current) return 0;
    const first = a.getBoundingClientRect(),
      second = b.getBoundingClientRect();
    return Math.abs(first.bottom - current.top) - Math.abs(second.bottom - current.top);
  })[0];
}

export function controllerChangeTab(group: HTMLElement, offset: number) {
  const tabs = [...group.querySelectorAll<HTMLElement>('[role="tab"]')].filter(
    (element) => !element.matches(':disabled,[aria-disabled="true"]'),
  );
  const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  tabs[(current + offset + tabs.length) % tabs.length]?.click();
}

export function setControllerInputValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) {
  // Use the native setter so React's change tracking observes the input event.
  const prototype: object =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}
