import { describe, expect, it, vi } from 'vitest';
import { resolveControllerAction, resolveControllerKey } from './controllerKeybindings';
import type { KeybindingScope } from '../hooks/keybinding/KeybindingContext';

describe('controller semantic shortcuts', () => {
  it('respects dialog priority and context without applying keyboard rebindings', () => {
    const global = vi.fn(),
      combat = vi.fn(),
      dialog = vi.fn();
    const scopes: KeybindingScope[] = [
      { id: 'global', priority: -1, bindings: { s: global } },
      { id: 'combat', priority: 0, bindings: { 'combat.s': combat } },
      { id: 'dialog', priority: 2, bindings: { Enter: dialog } },
    ];
    expect(resolveControllerKey(scopes, 'Enter')).toBe(dialog);
    expect(resolveControllerKey(scopes, 's')).toBe(global);
    expect(resolveControllerKey(scopes.slice(0, 2), 's')).toBe(combat);
    expect(resolveControllerKey(scopes, 's', false)).toBe(global);
    expect(resolveControllerKey(scopes, 'missing')).toBeUndefined();
  });

  it('takes the menu label from the same eligible scope as its action', () => {
    const pillar = vi.fn();
    const world = vi.fn();
    const scopes: KeybindingScope[] = [
      {
        id: 'pillar',
        priority: 0,
        bindings: { w: pillar },
        controllerLabels: { w: 'Soul Pillar' },
      },
      {
        id: 'world',
        priority: 1,
        bindings: { w: world },
        controllerLabels: { w: 'Soul World' },
      },
    ];
    expect(resolveControllerAction(scopes, 'w', false)).toEqual({
      run: world,
      label: 'Soul World',
    });
    expect(resolveControllerAction(scopes.slice(0, 1), 'w', false)).toEqual({
      run: pillar,
      label: 'Soul Pillar',
    });
    expect(
      resolveControllerAction(
        [...scopes, { id: 'dialog', priority: 2, bindings: { Escape: vi.fn() } }],
        'w',
        false,
      ),
    ).toBeUndefined();
  });

  it('uses contextual labels only for contextual actions', () => {
    const global = vi.fn();
    const contextual = vi.fn();
    const scopes: KeybindingScope[] = [
      {
        id: 'player',
        priority: 0,
        bindings: { w: global, 'combat.w': contextual },
        controllerLabels: { w: 'Soul Pillar', 'combat.w': 'Combat action' },
      },
    ];
    expect(resolveControllerAction(scopes, 'w')).toEqual({
      run: contextual,
      label: 'Combat action',
    });
    expect(resolveControllerAction(scopes, 'w', false)).toEqual({
      run: global,
      label: 'Soul Pillar',
    });
  });
});
