// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  controllerCanActivate,
  controllerChangeTab,
  controllerCloseTarget,
  controllerActivate,
  controllerFavouriteTarget,
  controllerNextFocus,
  controllerScope,
  controllerScrollParent,
  controllerTabGroup,
  controllerTargets,
} from './controllerDom';

describe('controller focus boundaries', () => {
  it('keeps close on B while other content is available and retains it for empty dialogs', () => {
    document.body.innerHTML =
      '<button data-controller-close>Close</button><button>Choose item</button>';
    expect(controllerTargets(document.body).map((entry) => entry.textContent)).toEqual([
      'Choose item',
    ]);
    expect(controllerCloseTarget(document.body)?.textContent).toBe('Close');
    document.querySelector('button:not([data-controller-close])')?.remove();
    expect(controllerTargets(document.body).map((entry) => entry.textContent)).toEqual(['Close']);
  });
  it('treats a shop card as one target and activates its real purchase button', () => {
    document.body.innerHTML =
      '<div data-controller-item data-controller-focusable data-controller-favourite-label="Favourite"><span data-controller-item-tooltip data-controller-inspect="item">Item</span><button data-controller-ignore data-controller-favourite>Favourite</button><button data-controller-primary data-controller-context-label="All stacks">Buy</button></div>';
    const card = document.querySelector<HTMLElement>('[data-controller-item]');
    const buy = document.querySelector<HTMLButtonElement>('[data-controller-primary]');
    if (!card || !buy) throw new Error('Missing shop card');
    const click = vi.fn();
    buy.addEventListener('click', click);
    expect(controllerTargets(document.body)).toEqual([card]);
    expect(controllerCanActivate(card)).toBe(true);
    controllerActivate(card);
    expect(click).toHaveBeenCalledOnce();
    buy.disabled = true;
    expect(controllerCanActivate(card)).toBe(false);
    controllerActivate(card);
    expect(click).toHaveBeenCalledOnce();
    expect(controllerTargets(document.body)).toEqual([card]);
    expect(controllerFavouriteTarget(card)?.textContent).toBe('Favourite');
  });
  it('excludes the player HUD subtree and its tutorial targets while leaving menu dialogs accessible', () => {
    document.body.innerHTML =
      '<div id="player-ui" data-controller-ignore><button>Inventory</button><div><span data-controller-inspect="health">Health</span><button data-controller-tutorial-target="true">Techniques</button></div></div><aside data-controller-ignore><div data-controller-inspect="quest"><button>Quest objective</button></div></aside><button>Building</button>';
    expect(controllerScope()).toBe(document.body);
    expect(controllerTargets(controllerScope()).map((entry) => entry.textContent)).toEqual([
      'Building',
    ]);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="MuiModal-root"><button>Spatial Ring</button></div>',
    );
    expect(controllerScope().className).toBe('MuiModal-root');
    expect(controllerTargets(controllerScope()).map((entry) => entry.textContent)).toEqual([
      'Spatial Ring',
    ]);
  });
  it('limits an event to enabled choices and gives a history dialog its own focus-free scope', () => {
    document.body.innerHTML =
      '<button>HUD</button><div data-controller-scope="event" data-controller-focus-selector="[data-choice]"><div role="button">Continue</div><button>Skip</button><div data-controller-inspect="reward">Reward</div><button data-choice>First</button><button data-choice disabled>Locked</button><button data-choice>Last</button></div>';
    expect(controllerTargets(controllerScope()).map((entry) => entry.textContent)).toEqual([
      'First',
      'Last',
    ]);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="MuiModal-root"><div data-controller-scope="history" data-controller-focus-selector=":not(*)"><button>Speaker</button></div><button>Close</button></div>',
    );
    expect(controllerScope().dataset.controllerScope).toBe('history');
    expect(controllerTargets(controllerScope())).toEqual([]);
  });

  it('has no event navigation targets before the choices appear', () => {
    document.body.innerHTML =
      '<div data-controller-scope="event" data-controller-focus-selector="[data-choice]"><button>HUD</button><div role="button" data-controller-default="true">Advance</div><button>History</button></div>';
    expect(controllerTargets(controllerScope())).toEqual([]);
  });

  it('scrolls the scope itself without escaping into an outer scroller', () => {
    document.body.innerHTML =
      '<div style="overflow-y:auto"><div data-controller-scope="history" style="overflow-y:auto"></div></div>';
    const scope = controllerScope();
    Object.defineProperty(scope, 'scrollHeight', { value: 600 });
    Object.defineProperty(scope, 'clientHeight', { value: 200 });
    expect(controllerScrollParent(scope, scope)).toBe(scope);
  });
  it('keeps world locations under cursor control while leaving map tools focusable', () => {
    document.body.innerHTML =
      '<div data-controller-cursor-map><div class="react-flow__node-location"><button>Location</button></div><div class="react-flow__controls"><button>Zoom</button></div><div data-controller-focusable data-controller-map-cursor></div><button>Quick travel</button></div>';
    expect(controllerTargets(document.body).map((element) => element.textContent)).toEqual([
      '',
      'Quick travel',
    ]);
  });
  beforeEach(() => {
    const rect = new DOMRect(0, 0, 80, 40);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return new DOMRect(Number(this.dataset.left ?? 0), Number(this.dataset.top ?? 0), 80, 40);
    });
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue(
      Object.assign([rect], { item: (index: number) => (index === 0 ? rect : null) }),
    );
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('finds the available screen close action and skips hidden or disabled exits', () => {
    document.body.innerHTML =
      '<button hidden data-controller-close>Hidden</button><button disabled data-controller-close>Disabled</button><button data-controller-close>Exit</button>';
    expect(controllerCloseTarget(document.body)?.textContent).toBe('Exit');
    document.querySelector('button:last-child')?.remove();
    expect(controllerCloseTarget(document.body)).toBeUndefined();
  });
  it('skips favourite hearts during navigation and toggles only the selected technique', () => {
    document.body.innerHTML =
      '<div role="button" data-controller-favourite-label="Favourite"><span>First technique</span><button data-controller-ignore data-controller-favourite>First heart</button></div><div role="button" data-controller-favourite-label="Favourite"><span>Second technique</span><button data-controller-ignore data-controller-favourite>Second heart</button></div>';
    const targets = controllerTargets(document.body);
    expect(targets.length).toBe(2);
    expect(targets.every((element) => !element.hasAttribute('data-controller-favourite'))).toBe(
      true,
    );
    const first = vi.fn(),
      second = vi.fn();
    document.querySelector('[data-controller-favourite]')?.addEventListener('click', first);
    document.querySelectorAll('[data-controller-favourite]')[1].addEventListener('click', second);
    const target = controllerFavouriteTarget(targets[1].querySelector('span'));
    if (!target) throw new Error('Missing favourite action');
    controllerActivate(target);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });

  it('keeps categories out of focus and skips locked categories with bumpers', () => {
    document.body.innerHTML =
      '<div role="tablist"><button role="tab" aria-selected="true">Items</button><button role="tab" disabled>Locked</button><button role="tab">Techniques</button></div><button>Action</button>';
    const group = document.querySelector<HTMLElement>('[role="tablist"]');
    const next = document.querySelectorAll('button')[2];
    const click = vi.fn();
    next.addEventListener('click', click);
    expect(controllerTargets(document.body).map((element) => element.textContent)).toEqual([
      'Action',
    ]);
    if (!group) throw new Error('Missing category group');
    controllerChangeTab(group, 1);
    expect(click).toHaveBeenCalledOnce();
  });

  it('skips the passive technique strip while keeping stance controls and inspected techniques reachable', () => {
    document.body.innerHTML =
      '<div role="group" data-controller-focusable data-controller-inspect="stance" aria-label="Stance"><div data-controller-ignore><div role="figure"><div role="button" data-controller-inspect="technique">Technique</div></div></div><div role="combobox">Rule</div><button>Edit</button><button>Duplicate</button></div><div data-controller-modal="inspection"><div role="figure" data-controller-inspect="inspected-technique">Technique details</div></div>';
    const stance = document.querySelector<HTMLElement>('[data-controller-focusable]');
    if (!stance) throw new Error('Missing stance');
    expect(
      controllerTargets(stance).map(
        (element) => element.getAttribute('aria-label') ?? element.textContent,
      ),
    ).toEqual(['Stance', 'Rule', 'Edit', 'Duplicate']);
    expect(controllerTargets(controllerScope()).map((element) => element.textContent)).toEqual([
      'Technique details',
    ]);
  });

  it('routes bumpers to outer tabs and triggers to categories regardless of item position', () => {
    document.body.innerHTML =
      '<div data-controller-tab-buttons="bumpers"><div role="tablist"><button role="tab" aria-selected="true">Techniques</button></div></div><div data-controller-tab-buttons="triggers"><div role="tablist" data-top="200"><button role="tab" aria-selected="true">All</button><button role="tab" disabled>Locked</button><button role="tab">Fist</button></div></div><button data-top="240">Technique</button>';
    const groups = [...document.querySelectorAll<HTMLElement>('[role="tablist"]')];
    const focused = document.querySelector<HTMLElement>('body > button');
    expect(controllerTabGroup(document.body, focused)).toBe(groups[0]);
    expect(controllerTabGroup(document.body, focused, 'triggers')).toBe(groups[1]);
    const fist = groups[1].querySelector<HTMLElement>('button:last-child');
    const click = vi.fn();
    fist?.addEventListener('click', click);
    controllerChangeTab(groups[1], 1);
    expect(click).toHaveBeenCalledOnce();
    expect(controllerTargets(document.body).map((element) => element.textContent)).toEqual([
      'Technique',
    ]);
  });

  it('does not switch tabs behind an active dialog or fall back to another button pair', () => {
    document.body.innerHTML =
      '<div role="tablist"><button role="tab">Background</button></div><div class="MuiModal-root"><div data-controller-tab-buttons="triggers"><div role="tablist"><button role="tab">Category</button></div></div><button>Action</button></div>';
    const scope = controllerScope();
    expect(controllerTabGroup(scope, null)).toBeUndefined();
    expect(controllerTabGroup(scope, null, 'triggers')?.textContent).toBe('Category');
  });

  it('contains focus in a mandatory custom overlay and lets a nested dialog take over', () => {
    document.body.innerHTML =
      '<button>Background</button><div data-controller-modal style="z-index:2000"><button>Pick</button><div class="MuiModal-root" style="z-index:1300"><button>Confirm</button></div></div>';
    expect(controllerTargets(controllerScope()).map((element) => element.textContent)).toEqual([
      'Confirm',
    ]);
    document.querySelector('.MuiModal-root')?.remove();
    expect(controllerTargets(controllerScope()).map((element) => element.textContent)).toEqual([
      'Pick',
    ]);
  });

  it('keeps reward selection inside its controller modal', () => {
    document.body.innerHTML =
      '<button>Reward chest</button><div id="openingReward" data-controller-modal="true"><button data-controller-default="true">First reward</button><button>Second reward</button><button>Third reward</button></div>';
    const modal = document.querySelector<HTMLElement>('#openingReward');
    expect(controllerScope()).toBe(modal);
    expect(controllerTargets(controllerScope()).map((element) => element.textContent)).toEqual([
      'First reward',
      'Second reward',
      'Third reward',
    ]);
  });

  it('preserves disabled tooltip inspection without enabling its action or hidden arc entries', () => {
    document.body.innerHTML =
      '<button disabled data-controller-inspect="tooltip">Locked</button><div aria-hidden="true"><button>Off arc</button></div>';
    const targets = controllerTargets(document.body);
    expect(targets.map((element) => element.textContent)).toEqual(['Locked']);
    expect(controllerCanActivate(targets[0])).toBe(false);
  });

  it('uses the real delve source control instead of an overlapping passive grid cell', () => {
    document.body.innerHTML =
      '<div data-controller-beam-cell data-controller-focusable></div><button>Source</button>';
    expect(controllerTargets(document.body).map((element) => element.textContent)).toEqual([
      'Source',
    ]);
  });

  it('moves down from every equipment loadout into equipment before the item grid', () => {
    document.body.innerHTML =
      '<div data-controller-region="loadout"><button>One</button><button>Two</button><button>Three</button></div><div data-controller-region="equipment"><button>Clothing</button></div><div data-controller-region="items"><button>Item</button></div>';
    const buttons = [...document.querySelectorAll('button')];
    buttons.forEach((button, index) => {
      button.dataset.left = String(index < 3 ? index * 80 : 0);
      button.dataset.top = String(index < 3 ? 0 : index === 3 ? 80 : 160);
    });
    for (const loadout of buttons.slice(0, 3))
      expect(controllerNextFocus(loadout, buttons, 'down')).toBe(buttons[3]);
  });

  it('wraps horizontal grid movement within the current row, including partial and single-item rows', () => {
    document.body.innerHTML =
      '<div data-controller-region="items" data-controller-grid><button data-left="-10">Above</button><button data-top="80">First</button><button data-left="80" data-top="80">Middle</button><button data-left="160" data-top="80">Last</button><button data-top="160">Partial first</button><button data-left="80" data-top="160">Partial last</button><button data-top="240">Alone</button></div><button data-left="-80" data-top="80">Outside</button>';
    const targets = controllerTargets(document.body);
    const [above, first, middle, last, partialFirst, partialLast, alone] = targets;
    expect(controllerNextFocus(first, targets, 'left')).toBe(last);
    expect(controllerNextFocus(last, targets, 'right')).toBe(first);
    expect(controllerNextFocus(first, targets, 'right')).toBe(middle);
    expect(controllerNextFocus(middle, targets, 'left')).toBe(first);
    expect(controllerNextFocus(partialFirst, targets, 'left')).toBe(partialLast);
    expect(controllerNextFocus(partialLast, targets, 'right')).toBe(partialFirst);
    expect(controllerNextFocus(alone, targets, 'left')).toBe(alone);
    expect(controllerNextFocus(alone, targets, 'right')).toBe(alone);
    expect(controllerNextFocus(first, targets, 'up')).toBe(above);
    expect(controllerNextFocus(first, targets, 'down')).toBe(partialFirst);
  });

  it.each(['pillar-controls', 'delve-controls'])(
    'keeps vertical movement in %s and allows returning left to the beam grid',
    (region) => {
      document.body.innerHTML = `
        <div data-controller-region="${region}" data-controller-axis="vertical">
          <button data-left="900" data-top="100">First option</button>
          <button data-left="900" data-top="200" disabled>Unavailable option</button>
          <button data-left="900" data-top="300">Last option</button>
        </div>
        <div data-controller-region="beam-grid">
          <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="80"></div>
          <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="120"></div>
          <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="280"></div>
          <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="320"></div>
        </div>`;
      const targets = controllerTargets(document.body);
      const [first, last] = targets;
      expect(controllerNextFocus(first, targets, 'down')).toBe(last);
      expect(controllerNextFocus(last, targets, 'up')).toBe(first);
      expect(controllerNextFocus(first, targets, 'up')).toBe(first);
      expect(controllerNextFocus(last, targets, 'down')).toBe(last);
      expect(controllerNextFocus(first, targets, 'left').closest('[data-controller-region]')).toBe(
        document.querySelector('[data-controller-region="beam-grid"]'),
      );
    },
  );

  it('navigates shard inventory filters and rows before returning right to the beam grid', () => {
    document.body.innerHTML = `
      <div data-controller-region="shard-inventory" data-controller-axis="vertical">
        <input data-left="50" data-top="0" />
        <button data-left="50" data-top="100">First shard</button>
        <button data-left="130" data-top="100">Second shard</button>
        <button data-left="50" data-top="200">Last shard</button>
      </div>
      <div data-controller-region="beam-grid">
        <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="-20"></div>
        <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="80"></div>
        <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="120"></div>
        <div data-controller-focusable data-controller-beam-cell data-left="500" data-top="220"></div>
      </div>`;
    const targets = controllerTargets(document.body);
    const [filter, first, second, last] = targets;
    expect(controllerNextFocus(filter, targets, 'down')).toBe(first);
    expect(controllerNextFocus(first, targets, 'up')).toBe(filter);
    expect(controllerNextFocus(first, targets, 'right')).toBe(second);
    expect(controllerNextFocus(second, targets, 'left')).toBe(first);
    expect(controllerNextFocus(second, targets, 'down')).toBe(last);
    expect(controllerNextFocus(last, targets, 'up')).toBe(first);
    expect(controllerNextFocus(filter, targets, 'up')).toBe(filter);
    expect(controllerNextFocus(last, targets, 'down')).toBe(last);
    expect(controllerNextFocus(second, targets, 'right').closest('[data-controller-region]')).toBe(
      document.querySelector('[data-controller-region="beam-grid"]'),
    );
  });

  it('navigates the location scene without zigzagging through the character rail', () => {
    document.body.innerHTML =
      '<div data-controller-region="scene" data-controller-layout="spatial"><button data-left="1360" data-top="300">Verdigris House</button><button data-left="880" data-top="400">Brewers</button><button data-left="620" data-top="590">Market</button><button data-left="370" data-top="720">Archives</button><button data-left="800" data-top="820">Travel</button><div data-controller-region="characters" data-controller-layout="spatial" data-controller-axis="vertical"><button data-left="100" data-top="350">First character</button><button data-left="100" data-top="435">Second character</button><button data-left="100" data-top="520">Third character</button></div></div>';
    const targets = controllerTargets(document.body);
    const target = (name: string) => {
      const element = targets.find((entry) => entry.textContent === name);
      if (!element) throw new Error(`Missing focus target: ${name}`);
      return element;
    };
    expect(controllerNextFocus(target('Verdigris House'), targets, 'down')).toBe(target('Brewers'));
    expect(controllerNextFocus(target('Brewers'), targets, 'down')).toBe(target('Market'));
    expect(controllerNextFocus(target('Travel'), targets, 'up')).toBe(target('Market'));
    expect(controllerNextFocus(target('First character'), targets, 'down')).toBe(
      target('Second character'),
    );
    expect(controllerNextFocus(target('Second character'), targets, 'down')).toBe(
      target('Third character'),
    );
    expect(controllerNextFocus(target('Third character'), targets, 'down')).toBe(
      target('Third character'),
    );
    expect(controllerNextFocus(target('First character'), targets, 'up')).toBe(
      target('First character'),
    );
    expect(
      controllerNextFocus(target('Archives'), targets, 'left')
        .closest('[data-controller-region]')
        ?.getAttribute('data-controller-region'),
    ).toBe('characters');
    expect(
      controllerNextFocus(target('Second character'), targets, 'right')
        .closest('[data-controller-region]')
        ?.getAttribute('data-controller-region'),
    ).toBe('scene');
  });

  it('keeps map dialog character and event columns separate during vertical navigation', () => {
    document.body.innerHTML = `
      <div data-controller-region="map-characters" data-controller-axis="vertical">
        <button data-left="100" data-top="100">Character one</button>
        <button data-left="100" data-top="200">Character two</button>
        <button data-left="100" data-top="300">Character three</button>
      </div>
      <div data-controller-region="map-events" data-controller-axis="vertical">
        <button data-left="700" data-top="200">Event one</button>
        <button data-left="700" data-top="300">Event two</button>
        <button data-left="700" data-top="400">Event three</button>
      </div>`;
    const targets = controllerTargets(document.body);
    const [characterOne, characterTwo, characterThree, eventOne, eventTwo, eventThree] = targets;

    expect(controllerNextFocus(characterOne, targets, 'down')).toBe(characterTwo);
    expect(controllerNextFocus(characterThree, targets, 'down')).toBe(characterThree);
    expect(controllerNextFocus(eventOne, targets, 'up')).toBe(eventOne);
    expect(controllerNextFocus(eventOne, targets, 'down')).toBe(eventTwo);
    expect(controllerNextFocus(characterTwo, targets, 'right')).toBe(eventOne);
    expect(controllerNextFocus(eventTwo, targets, 'left')).toBe(characterThree);
  });

  it('balances distance and direction for scattered scene controls instead of matching the closest row', () => {
    document.body.innerHTML =
      '<div data-controller-region="scene" data-controller-layout="spatial"><button data-left="1000" data-top="200">Current</button><button data-left="1300" data-top="220">Nearly sideways</button><button data-left="1000" data-top="360">Below</button></div>';
    const targets = controllerTargets(document.body);
    expect(controllerNextFocus(targets[0], targets, 'down')).toBe(targets[2]);
    targets[0].closest('[data-controller-region]')?.removeAttribute('data-controller-layout');
    expect(controllerNextFocus(targets[0], targets, 'down')).toBe(targets[1]);
  });
});
