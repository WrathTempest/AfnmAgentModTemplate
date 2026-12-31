// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  controllerFocusMutation,
  createControllerFocusMutationFilter,
} from './controllerFocusMutation';

afterEach(() => document.body.replaceChildren());

function fixture() {
  const parent = document.createElement('div');
  const focused = document.createElement('button');
  const decoration = document.createElement('span');
  parent.append(focused);
  document.body.append(parent, decoration);
  const observer = new MutationObserver(() => {});
  observer.observe(document.body, { subtree: true, childList: true, attributes: true });
  const relevant = (change: () => void, awaiting = false) => {
    change();
    return observer
      .takeRecords()
      .some((mutation) => controllerFocusMutation(mutation, focused, awaiting));
  };
  return { parent, focused, decoration, observer, relevant };
}

describe('controller focus invalidation', () => {
  it('caches subtree searches during movement and notices added and removed modal boundaries', () => {
    const { focused, decoration, observer } = fixture();
    const filter = createControllerFocusMutationFilter();
    const search = vi.spyOn(decoration, 'querySelector');
    const change = (update: () => void) => {
      update();
      return filter(observer.takeRecords(), focused, false);
    };
    for (let index = 0; index < 120; index++) {
      expect(
        change(() => {
          decoration.style.transform = `translateX(${index}px)`;
        }),
      ).toBe(false);
    }
    expect(search).toHaveBeenCalledOnce();
    const modal = document.createElement('div');
    decoration.append(modal);
    filter(observer.takeRecords(), focused, false);
    expect(
      change(() => {
        modal.dataset.controllerModal = 'true';
      }),
    ).toBe(true);
    expect(
      change(() => {
        decoration.hidden = true;
      }),
    ).toBe(true);
    expect(
      change(() => {
        modal.remove();
      }),
    ).toBe(true);
    expect(
      change(() => {
        decoration.hidden = false;
      }),
    ).toBe(false);
    observer.disconnect();
    search.mockRestore();
  });
  it('ignores changing combat numbers and decoration without reading layout', () => {
    const { decoration, relevant, observer } = fixture();
    expect(
      relevant(() => {
        decoration.textContent = '1234';
      }),
    ).toBe(false);
    expect(
      relevant(() => {
        decoration.className = 'pulse';
      }),
    ).toBe(false);
    expect(
      relevant(() => {
        decoration.style.transform = 'translateX(10px)';
      }),
    ).toBe(false);
    observer.disconnect();
  });
  it('rechecks labels, disabled controls, hidden ancestors and removed focus', () => {
    const { parent, focused, relevant, observer } = fixture();
    expect(
      relevant(() => {
        focused.textContent = 'Attack';
      }),
    ).toBe(true);
    expect(
      relevant(() => {
        focused.disabled = true;
      }),
    ).toBe(true);
    expect(
      relevant(() => {
        parent.hidden = true;
      }),
    ).toBe(true);
    expect(
      relevant(() => {
        focused.remove();
      }),
    ).toBe(true);
    observer.disconnect();
  });
  it.each([
    'dialog',
    '.MuiModal-root',
    '[data-controller-scope]',
    '[data-controller-tutorial-target]',
  ])('rechecks new and removed %s boundaries inside added wrappers', (selector) => {
    const { relevant, observer } = fixture();
    const wrapper = document.createElement('div');
    const boundary = document.createElement(selector === 'dialog' ? 'dialog' : 'div');
    if (selector.startsWith('.')) boundary.className = selector.slice(1);
    else if (selector.startsWith('[')) boundary.setAttribute(selector.slice(1, -1), 'true');
    wrapper.append(boundary);
    expect(
      relevant(() => {
        document.body.append(wrapper);
      }),
    ).toBe(true);
    expect(
      relevant(() => {
        wrapper.remove();
      }),
    ).toBe(true);
    observer.disconnect();
  });
  it('rechecks visibility changes that reveal an existing modal and removals of scope markers', () => {
    const { decoration, relevant, observer } = fixture();
    const modal = document.createElement('div');
    modal.className = 'MuiModal-root';
    decoration.append(modal);
    decoration.hidden = true;
    observer.takeRecords();
    expect(
      relevant(() => {
        decoration.hidden = false;
      }),
    ).toBe(true);
    expect(
      relevant(() => {
        modal.className = '';
      }),
    ).toBe(false);
    // Removing a controller marker must be noticed even though the element no longer matches it.
    modal.dataset.controllerScope = 'true';
    observer.takeRecords();
    expect(
      relevant(() => {
        modal.removeAttribute('data-controller-scope');
      }),
    ).toBe(true);
    observer.disconnect();
  });
  it('keeps looking for default controls while a screen is loading', () => {
    const { decoration, relevant, observer } = fixture();
    expect(
      relevant(() => {
        decoration.append(document.createElement('button'));
      }, true),
    ).toBe(true);
    observer.disconnect();
  });
});
