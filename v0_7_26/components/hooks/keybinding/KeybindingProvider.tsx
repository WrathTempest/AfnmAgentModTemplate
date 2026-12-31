import { currentGameSurface } from '../../../mcp/gameSurface';
import {
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  KeybindingContext,
  KeybindingContextProps,
  KeybindingScope,
  KeyStateContext,
} from './KeybindingContext';
import uuid from 'v4-uuid';
import React from 'react';
import { useKeybindings } from '../../contexts/keybindings/KeybindingsContext';
import { semanticKeyMap } from '../../contexts/keybindings/keyMappings';
import {
  buildKeybindingFromEvent,
  buildPhysicalKeybindingFromEvent,
  getBaseKeyFromEvent,
  isModifierKey,
} from '../../../types/keybindings';
import {
  TranslationContext,
  SteamLanguageCode,
} from '../../contexts/translation/translationContext';
import { IsDebugContext } from '../../contexts/isDebug/IsDebugContext';
import {
  resolveControllerAction,
  resolveControllerKey,
} from '../../controller/controllerKeybindings';
import { isDuplicateControllerKey } from '../../controller/controllerInput';
import { registerGameAction } from '../../../mcp/gameActions';

const KeybindingProvider: React.FC<PropsWithChildren> = (props) => {
  const scopeStack = useRef<KeybindingScope[]>([]);
  const mcpScopes = useRef(new Map<string, (() => void)[]>());
  useEffect(
    () => () => {
      for (const disposers of mcpScopes.current.values()) disposers.forEach((dispose) => dispose());
      mcpScopes.current.clear();
    },
    [],
  );
  const keyDownHandlerRef = useRef<((event: KeyboardEvent) => void) | undefined>(undefined);
  const handleDialogKeyDown = useCallback((event: KeyboardEvent) => {
    keyDownHandlerRef.current?.(event);
  }, []);
  const { bindings, getModKeybindingDefinitions } = useKeybindings();

  const [keyState, setKeyState] = useState<Record<string, boolean>>({});

  // Track which keys are currently pressed using a ref (updated immediately, no render dependency)
  const keyDownRef = useRef<Record<string, boolean>>({});

  // Track which buttons have been processed to prevent continuous triggering
  const processedButtonsRef = useRef<Record<string, boolean>>({});

  // Create reverse mapping: custom key -> default key
  // Also track which keys have been remapped away from their defaults
  const { reverseKeyMap, remappedDefaults } = useMemo(() => {
    const map: Record<string, string[]> = {};
    const remapped = new Set<string>();

    // For each semantic key that components might register with
    for (const [defaultKey, action] of Object.entries(semanticKeyMap)) {
      // Get the user's custom key for this action
      const customKey = bindings[action];

      // If the custom key is different from default, track it
      if (customKey !== defaultKey) {
        remapped.add(defaultKey);
      }

      // Map: when user presses customKey, trigger handlers registered for defaultKey
      if (!map[customKey]) {
        map[customKey] = [];
      }
      map[customKey].push(defaultKey);
    }

    // Include mod-registered keybindings so their rebindings are respected
    for (const def of getModKeybindingDefinitions()) {
      const defaultKey = def.defaultKey;
      const customKey = bindings[def.action] ?? defaultKey;

      if (customKey !== defaultKey) {
        remapped.add(defaultKey);
      }

      if (!map[customKey]) {
        map[customKey] = [];
      }
      map[customKey].push(defaultKey);
    }

    return { reverseKeyMap: map, remappedDefaults: remapped };
  }, [bindings, getModKeybindingDefinitions]);

  // Handles a key/button release event
  const handleKeyAction = useCallback(
    (key: string) => {
      // Determine which keys to try:
      // 1. If this key has been remapped TO something (exists in reverseKeyMap),
      //    only try the remapped targets (don't also trigger the original key)
      // 2. If this key has been remapped AWAY (exists in remappedDefaults),
      //    don't trigger it at all (it's been reassigned)
      // 3. Otherwise, just try the key itself
      let keysToTry: string[];

      if (reverseKeyMap[key]) {
        // This is a custom key mapping to default key(s)
        // Only use the remapped behavior
        keysToTry = reverseKeyMap[key];
      } else if (remappedDefaults.has(key)) {
        // This default key has been remapped to something else
        // Don't trigger it
        return false;
      } else {
        // Normal key, not remapped - try the key and any semantic variants
        keysToTry = [key];

        // Check if any semantic key maps to an action that uses this key as its binding
        // This handles context-prefixed bindings like 'crafting.1' which register as 'crafting.1'
        // but should be triggered when user presses '1' if they haven't remapped it
        for (const [semanticKey, action] of Object.entries(semanticKeyMap)) {
          const userBinding = bindings[action as keyof typeof bindings];
          if (userBinding === key && semanticKey !== key) {
            // The semantic key maps to an action whose user binding is our pressed key
            // and the semantic key itself is different (e.g., 'crafting.1' vs '1')
            keysToTry.push(semanticKey);
          }
        }

        // Also check mod-registered keybindings for rebinding support
        // When a mod registers useKeybinding({ 'actionId': handler }), the handler
        // is registered under the action ID. When the user rebinds the key, we need
        // to find handlers registered under other keys that map to this action.
        for (const def of getModKeybindingDefinitions()) {
          const userBinding = bindings[def.action];
          if (userBinding === key) {
            // The mod keybinding's action ID is bound to this key
            // Add the action ID itself as a lookup target
            keysToTry.push(def.action);
          }
        }
      }

      // Collect all scopes sorted by priority descending (highest fractional first within each integer)
      const sortedScopes = [...scopeStack.current].sort((a, b) => b.priority - a.priority);

      if (sortedScopes.length === 0) return false;

      // Only consider scopes at the highest integer priority. No fallthrough to lower integers.
      // Inner UI shortcuts that need to coexist with an enclosing dialog MUST register at
      // the same integer priority as the dialog (typically via GameDialogDepthContext.depth);
      // they cannot rely on falling through from a higher-priority dialog scope.
      const highestIntPriority = Math.floor(sortedScopes[0].priority);
      const scopesAtHighestInt = [
        ...sortedScopes.filter((s) => Math.floor(s.priority) === highestIntPriority),
        ...sortedScopes.filter((s) => s.priority < 0),
      ];

      // Try a key against all scopes (highest fractional priority first); returns true if handled
      const tryKeyInScopes = (tryKey: string): boolean => {
        for (const scope of scopesAtHighestInt) {
          let mappedKey = tryKey;
          if (mappedKey === ' ' && !scope.disableSpaceOverride) {
            mappedKey = 'Enter';
          }
          const handler = scope.bindings?.[mappedKey];
          if (handler) {
            handler();
            return true;
          }
        }
        return false;
      };

      if (reverseKeyMap[key]) {
        // A handled binding consumes the key. Do not let the same physical
        // key trigger another action mapped to it (for example, locking an
        // overflowing tooltip and toggling the combat log on 'l').
        for (const tryKey of keysToTry) {
          if (tryKeyInScopes(tryKey)) return true;
        }
        return false;
      } else {
        // Normal key: context-prefixed variants take priority over the bare key.
        // Try context keys first; only fall back to the bare key if none matched.
        const bareKey = keysToTry[0];
        const contextKeys = keysToTry.slice(1);

        for (const tryKey of contextKeys) {
          if (tryKeyInScopes(tryKey)) return true;
        }

        return tryKeyInScopes(bareKey);
      }
    },
    [reverseKeyMap, remappedDefaults, bindings, semanticKeyMap],
  );

  // Update key state and handle button press/release
  const triggerKeyEvent = useCallback(
    (key: string, isDown: boolean, shortcut = key) => {
      // If key is being pressed
      if (isDown) {
        // Only update state if key wasn't already down
        if (!keyDownRef.current[key]) {
          keyDownRef.current[key] = true;
          setKeyState((prev) => ({ ...prev, [key]: true }));
          // Mark this button as unprocessed on press
          processedButtonsRef.current[key] = false;
        }
      }
      // If key is being released
      else if (keyDownRef.current[key]) {
        keyDownRef.current[key] = false;
        setKeyState((prev) => ({ ...prev, [key]: false }));

        // Only trigger action if button hasn't been processed yet
        if (!processedButtonsRef.current[key] && !isDuplicateControllerKey(key)) {
          if (!handleKeyAction(shortcut) && shortcut !== key) {
            handleKeyAction(key);
          }
          // Mark as processed so it won't trigger continuously while held
          processedButtonsRef.current[key] = true;
        }
      }
    },
    [handleKeyAction],
  );

  // Track which keybinding string was registered for each base key (for keyUp matching)
  const keyToKeybindingRef = useRef<Record<string, { physical: string; shortcut: string }>>({});

  // Suppress global hotkeys while the player is typing in any text-editing
  // field (INPUT, TEXTAREA, or contenteditable). Without this, pressing a
  // hotkey letter while naming a stance or searching items would still
  // trigger the bound action.
  const isTypingInTextInput = (ev: KeyboardEvent): boolean => {
    const target = ev.target as HTMLElement | null;
    if (!target) return false;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return true;
    if (target.isContentEditable) return true;
    return false;
  };

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      // Bail out if the event originated from a text input so the player can
      // type freely without triggering hotkeys.
      if (isTypingInTextInput(ev)) {
        return;
      }

      // Get the base key (e.g., '2' instead of '!' when Shift is held)
      const baseKey = getBaseKeyFromEvent(ev);

      // For modifier keys, track their state but don't trigger keybinding actions
      if (isModifierKey(baseKey)) {
        if (!keyDownRef.current[baseKey]) {
          keyDownRef.current[baseKey] = true;
          setKeyState((prev) => ({ ...prev, [baseKey]: true }));
        }
        return;
      }

      // Build the full keybinding string with modifiers using base key
      const physical = buildPhysicalKeybindingFromEvent(ev);

      // Track which keybinding was registered for this base key (use code for consistency)
      keyToKeybindingRef.current[ev.code] = { physical, shortcut: buildKeybindingFromEvent(ev) };
      triggerKeyEvent(physical, true);
    };

    const onKeyUp = (ev: KeyboardEvent) => {
      // Also suppress keyup so a key that was pressed before focus moved into
      // an input doesn't fire its action on release.
      if (isTypingInTextInput(ev)) {
        return;
      }

      // Get the base key
      const baseKey = getBaseKeyFromEvent(ev);

      // For modifier keys, track their state but don't trigger keybinding actions
      if (isModifierKey(baseKey)) {
        if (keyDownRef.current[baseKey]) {
          keyDownRef.current[baseKey] = false;
          setKeyState((prev) => ({ ...prev, [baseKey]: false }));
        }
        return;
      }

      // Look up the keybinding that was registered on keyDown for this physical key
      const keybinding = keyToKeybindingRef.current[ev.code];
      if (keybinding) {
        triggerKeyEvent(keybinding.physical, false, keybinding.shortcut);
        delete keyToKeybindingRef.current[ev.code];
      }
    };

    const onBlur = () => {
      // Reset all key states when the window loses focus
      setKeyState({});
      keyDownRef.current = {};
      processedButtonsRef.current = {};
      keyToKeybindingRef.current = {};
    };

    keyDownHandlerRef.current = onKeyDown;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      keyDownHandlerRef.current = undefined;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [triggerKeyEvent]);

  const { language, setLanguageManual, availableLanguages } = useContext(TranslationContext);
  const { isDebug, isDebugOverride } = useContext(IsDebugContext);
  const previousLanguageRef = useRef<SteamLanguageCode | null>(null);

  useEffect(() => {
    if (!isDebug && !isDebugOverride) return;

    const onToggleLanguageKey = (ev: KeyboardEvent) => {
      if (isTypingInTextInput(ev)) return;
      if (!ev.ctrlKey || !ev.shiftKey || ev.altKey) return;
      if (ev.code !== 'KeyL') return;

      ev.preventDefault();
      if (language !== 'en') {
        previousLanguageRef.current = language;
        setLanguageManual('en');
      } else {
        const target = previousLanguageRef.current ?? availableLanguages.find((l) => l !== 'en');
        if (target) {
          setLanguageManual(target);
        }
      }
    };

    window.addEventListener('keydown', onToggleLanguageKey);
    return () => {
      window.removeEventListener('keydown', onToggleLanguageKey);
    };
  }, [language, setLanguageManual, availableLanguages, isDebug, isDebugOverride]);

  const registerScope = useCallback(
    (
      priority: number,
      bindings: Record<string, () => void>,
      disableSpaceOverride: boolean,
      controllerLabels?: Readonly<Record<string, string>>,
    ): string => {
      const id: string = uuid();
      scopeStack.current.push({
        id: id,
        priority,
        bindings,
        disableSpaceOverride,
        controllerLabels,
      });
      mcpScopes.current.set(
        id,
        Object.keys(bindings).map((key) =>
          registerGameAction(() => {
            // Key scopes have no owning element. Custom overlays and popovers must
            // use their scoped buttons/flows instead of background shortcuts.
            if (currentGameSurface().matches('.MuiModal-root, [data-controller-modal]')) return;
            // Escape can open Settings on some screens instead of closing a UI.
            // Its raw keybinding name is not a safe MCP action because the
            // corresponding close control is not always exposed.
            if (key === 'Escape' || key.endsWith('.Escape')) return;
            const action = resolveControllerAction(scopeStack.current, key, false);
            if (!action || action.run !== bindings[key]) return;
            return {
              label: action.label ?? semanticKeyMap[key] ?? key,
              priority,
              run: action.run,
            };
          }),
        ),
      );

      return id;
    },
    [],
  );

  const unregisterScope = useCallback((id: string) => {
    mcpScopes.current.get(id)?.forEach((dispose) => dispose());
    mcpScopes.current.delete(id);
    scopeStack.current = scopeStack.current.filter((e) => e.id !== id);
  }, []);

  const printScopes = useCallback(() => {
    console.log('Current Keybinding Scopes:', scopeStack.current);
  }, []);

  const contextValue: KeybindingContextProps = useMemo(
    () => ({
      registerScope,
      unregisterScope,
      printScopes,
      handleDialogKeyDown,
      invokeControllerAction: (key: string, contextual = true) => {
        const handler = resolveControllerKey(scopeStack.current, key, contextual);
        handler?.();
        return Boolean(handler);
      },
      hasControllerAction: (key: string, contextual = true) =>
        Boolean(resolveControllerKey(scopeStack.current, key, contextual)),
      getControllerAction: (key: string, contextual = true) =>
        resolveControllerAction(scopeStack.current, key, contextual),
    }),
    [registerScope, unregisterScope, printScopes, handleDialogKeyDown],
  );

  const keyStateContextValue = useMemo(() => ({ keyDown: keyState }), [keyState]);

  return (
    <KeybindingContext.Provider value={contextValue}>
      <KeyStateContext.Provider value={keyStateContextValue}>
        {props.children}
      </KeyStateContext.Provider>
    </KeybindingContext.Provider>
  );
};

export default React.memo(KeybindingProvider);
