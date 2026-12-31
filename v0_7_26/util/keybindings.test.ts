import { expect, test, describe } from 'vitest';
import {
  getBaseKeyFromEvent,
  buildKeybindingFromEvent,
  matchesKeybinding,
} from '../types/keybindings';

describe('Numpad key handling', () => {
  test('Numpad keys without modifiers map to base numbers', () => {
    const numpadKeys = [
      'Numpad0',
      'Numpad1',
      'Numpad2',
      'Numpad3',
      'Numpad4',
      'Numpad5',
      'Numpad6',
      'Numpad7',
      'Numpad8',
      'Numpad9',
    ];

    numpadKeys.forEach((code, index) => {
      const mockEvent = {
        code,
        key: String(index),
        shiftKey: false,
        ctrlKey: false,
        altKey: false,
      } as KeyboardEvent;

      expect(getBaseKeyFromEvent(mockEvent)).toBe(String(index));
    });
  });

  test('Shift + Numpad keys map to base numbers (not shifted characters)', () => {
    // When Shift is pressed with numpad, event.key would be shifted characters
    // but we want the base number
    const numpadTests = [
      { code: 'Numpad1', expectedBase: '1' },
      { code: 'Numpad2', expectedBase: '2' },
      { code: 'Numpad3', expectedBase: '3' },
      { code: 'Numpad4', expectedBase: '4' },
      { code: 'Numpad5', expectedBase: '5' },
    ];

    numpadTests.forEach(({ code, expectedBase }) => {
      const mockEvent = {
        code,
        key: 'someShiftedChar', // Would be shifted in reality
        shiftKey: true,
        ctrlKey: false,
        altKey: false,
      } as KeyboardEvent;

      expect(getBaseKeyFromEvent(mockEvent)).toBe(expectedBase);
    });
  });

  test('Shift + Numpad creates correct keybinding strings', () => {
    const numpadTests = [
      { code: 'Numpad1', expectedKeybinding: 'Shift+1' },
      { code: 'Numpad2', expectedKeybinding: 'Shift+2' },
      { code: 'Numpad5', expectedKeybinding: 'Shift+5' },
    ];

    numpadTests.forEach(({ code, expectedKeybinding }) => {
      const mockEvent = {
        code,
        key: 'someShiftedChar',
        shiftKey: true,
        ctrlKey: false,
        altKey: false,
      } as KeyboardEvent;

      expect(buildKeybindingFromEvent(mockEvent)).toBe(expectedKeybinding);
    });
  });

  test('Typewriter keys behave the same as numpad keys', () => {
    // Verify that typewriter keys still work correctly
    const typewriterTests = [
      { code: 'Digit1', expectedKeybinding: 'Shift+1' },
      { code: 'Digit2', expectedKeybinding: 'Shift+2' },
      { code: 'Digit5', expectedKeybinding: 'Shift+5' },
    ];

    typewriterTests.forEach(({ code, expectedKeybinding }) => {
      const mockEvent = {
        code,
        key: '!', // Shifted character
        shiftKey: true,
        ctrlKey: false,
        altKey: false,
      } as KeyboardEvent;

      expect(buildKeybindingFromEvent(mockEvent)).toBe(expectedKeybinding);
    });
  });
});

describe('matchesKeybinding with Caps Lock and non-Latin layouts', () => {
  test('Letter keybindings match when Caps Lock is on (event.key is uppercase)', () => {
    // When Caps Lock is on, event.key is uppercase but event.code is still 'KeyB'
    const mockEvent = {
      code: 'KeyB',
      key: 'B', // Caps Lock makes it uppercase
      shiftKey: false,
      ctrlKey: false,
      altKey: false,
    } as KeyboardEvent;

    expect(matchesKeybinding(mockEvent, 'b')).toBe(true);
  });

  test('Letter keybindings match when using a non-Latin keyboard layout', () => {
    // With a non-Latin layout, event.key may be a non-Latin character
    // but event.code still reflects the physical key position
    const mockEvent = {
      code: 'KeyQ',
      key: 'й', // Cyrillic character for the Q key position
      shiftKey: false,
      ctrlKey: false,
      altKey: false,
    } as KeyboardEvent;

    expect(matchesKeybinding(mockEvent, 'q')).toBe(true);
  });

  test('Modifier + letter keybindings match with Caps Lock on', () => {
    const mockEvent = {
      code: 'KeyS',
      key: 'S', // Caps Lock makes it uppercase
      shiftKey: false,
      ctrlKey: true,
      altKey: false,
    } as KeyboardEvent;

    expect(matchesKeybinding(mockEvent, 'Ctrl+s')).toBe(true);
  });

  test('Non-letter keybindings (Enter, Escape, arrows) still match correctly', () => {
    const enterEvent = {
      code: 'Enter',
      key: 'Enter',
      shiftKey: false,
      ctrlKey: false,
      altKey: false,
    } as KeyboardEvent;
    expect(matchesKeybinding(enterEvent, 'Enter')).toBe(true);

    const escEvent = {
      code: 'Escape',
      key: 'Escape',
      shiftKey: false,
      ctrlKey: false,
      altKey: false,
    } as KeyboardEvent;
    expect(matchesKeybinding(escEvent, 'Escape')).toBe(true);
  });
});
