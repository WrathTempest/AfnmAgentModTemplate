/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState, PropsWithChildren } from 'react';
import {
  KeybindingsMap,
  defaultKeybindings,
  keybindingDefinitions,
  KeybindingAction,
  KeybindingDefinition,
  RegisteredKeybind,
  parseKeybindingString,
  baseKeyToCode,
} from '../../../types/keybindings';
import { getStickyValue, setStickyValue } from '../../../util/stickyState';

const KEYBINDINGS_STORAGE_KEY = 'cultivationGame_keybindings';

const modKeybindingDefinitions: KeybindingDefinition[] = [];
let currentBindings: KeybindingsMap = defaultKeybindings;

interface KeybindingsContextProps {
  bindings: Record<KeybindingAction | string, string>;
  setKeybinding: (action: KeybindingAction | string, key: string) => void;
  resetKeybinding: (action: KeybindingAction | string) => void;
  resetAllKeybindings: () => void;
  registerKeybinding: (definition: KeybindingDefinition) => void;
  getModKeybindingDefinitions: () => KeybindingDefinition[];
  getModBindings: () => Record<string, string>;
}

const KeybindingsContext = createContext<KeybindingsContextProps>({
  bindings: defaultKeybindings,
  setKeybinding: () => {},
  resetKeybinding: () => {},
  resetAllKeybindings: () => {},
  registerKeybinding: () => {},
  getModKeybindingDefinitions: () => [],
  getModBindings: () => ({}),
});

export const useKeybindings = () => {
  return useContext(KeybindingsContext);
};

export const registerModKeybinding = (definition: KeybindingDefinition) => {
  const existing = modKeybindingDefinitions.find((k) => k.action === definition.action);
  if (existing) {
    console.warn(
      `[KeybindingsContext] Keybinding '${definition.action}' already registered. Skipping.`,
    );
    return;
  }
  modKeybindingDefinitions.push(definition);
};

export const getModKeybindingDefinitions = () => modKeybindingDefinitions;

// Convert a keybinding string to a RegisteredKeybind
function toRegisteredKeybind(displayText: string): RegisteredKeybind {
  const parsed = parseKeybindingString(displayText);
  return {
    displayText,
    code: baseKeyToCode[parsed.key] ?? parsed.key,
    ctrlKey: parsed.ctrl,
    altKey: parsed.alt,
    shiftKey: parsed.shift,
  };
}

export const getRegisteredKeybindValue = (
  action: KeybindingAction | string,
): RegisteredKeybind | undefined => {
  const key = currentBindings[action as KeybindingAction];
  if (key === undefined) return undefined;
  return toRegisteredKeybind(key);
};

export const KeybindingsProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [bindings, setBindings] = useState<Record<KeybindingAction | string, string>>(() => {
    const stored = getStickyValue<Record<string, string> | null>(KEYBINDINGS_STORAGE_KEY, null);
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      return { ...defaultKeybindings, ...stored };
    }
    return defaultKeybindings;
  });

  useEffect(() => {
    setStickyValue(KEYBINDINGS_STORAGE_KEY, bindings);
  }, [bindings]);

  useEffect(() => {
    currentBindings = bindings;
  }, [bindings]);

  const setKeybinding = (action: KeybindingAction | string, key: string) => {
    setBindings((prev) => ({
      ...prev,
      [action]: key,
    }));
  };

  const resetKeybinding = (action: KeybindingAction | string) => {
    // Find the default key for this action
    const gameDef = keybindingDefinitions.find((def) => def.action === action);
    const modDef = modKeybindingDefinitions.find((def) => def.action === action);
    const defaultKey = gameDef?.defaultKey ?? modDef?.defaultKey ?? '';

    setBindings((prev) => ({
      ...prev,
      [action]: defaultKey,
    }));
  };

  const resetAllKeybindings = () => {
    const modDefaults: Record<string, string> = {};
    for (const def of modKeybindingDefinitions) {
      modDefaults[def.action] = def.defaultKey;
    }
    setBindings({ ...defaultKeybindings, ...modDefaults });
  };

  const registerKeybinding = (definition: KeybindingDefinition) => {
    registerModKeybinding(definition);
  };

  const getModBindings = () => {
    const modBindings: Record<string, string> = {};
    for (const def of modKeybindingDefinitions) {
      const binding = bindings[def.action];
      if (binding) {
        modBindings[def.action] = binding;
      }
    }
    return modBindings;
  };

  const value: KeybindingsContextProps = {
    bindings,
    setKeybinding,
    resetKeybinding,
    resetAllKeybindings,
    registerKeybinding,
    getModKeybindingDefinitions,
    getModBindings,
  };

  return <KeybindingsContext.Provider value={value}>{children}</KeybindingsContext.Provider>;
};
