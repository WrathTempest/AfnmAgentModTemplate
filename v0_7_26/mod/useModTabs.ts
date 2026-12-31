import { useEffect, useState } from 'react';
import { modTabRegistry, RegisteredModTab } from './modTabRegistry';
import { ModTabSlot } from '../types/mod';

/**
 * Subscribe to the mod tabs registered against a given slot. Re-renders
 * whenever a mod adds or removes a tab for the slot, so the host screen can
 * render the up-to-date set of mod tabs alongside its built-in ones.
 *
 * @param slotName Identifier for the host screen (e.g. `'journal'`).
 */
export function useModTabs(slotName: ModTabSlot): RegisteredModTab[] {
  const [tabs, setTabs] = useState<RegisteredModTab[]>(() => modTabRegistry.getTabs(slotName));

  useEffect(() => {
    setTabs(modTabRegistry.getTabs(slotName));
    return modTabRegistry.subscribe(slotName, () => {
      setTabs(modTabRegistry.getTabs(slotName));
    });
  }, [slotName]);

  return tabs;
}
