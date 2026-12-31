import { useContext, useEffect, useMemo } from 'react';
import { KeybindingContext } from './KeybindingContext';

export const useKeybinding = (
  priority: number,
  binding: Record<string, (e?: unknown) => void> | undefined,
  disableSpaceOverride: boolean = false,
  keyContext: string = 'general',
  controllerLabels?: Readonly<Record<string, string>>,
) => {
  const context = useContext(KeybindingContext);

  // Prefix all keys with the context (unless context is 'general', then keep as-is)
  const prefixedBinding = useMemo(() => {
    if (!binding) return binding;

    if (keyContext === 'general') {
      // Don't prefix general keys - they're used as-is
      return binding;
    }

    const prefixed: Record<string, (e?: unknown) => void> = {};
    for (const [key, handler] of Object.entries(binding)) {
      prefixed[`${keyContext}.${key}`] = handler;
    }
    return prefixed;
  }, [binding, keyContext]);

  useEffect(() => {
    if (!prefixedBinding || !context || !context.registerScope || !context.unregisterScope) {
      return;
    }

    const labels = controllerLabels
      ? Object.fromEntries(
          Object.entries(controllerLabels).map(([key, label]) => [
            keyContext === 'general' ? key : `${keyContext}.${key}`,
            label,
          ]),
        )
      : undefined;
    const id = context.registerScope(priority, prefixedBinding, disableSpaceOverride, labels);
    return () => {
      context.unregisterScope(id);
    };
  }, [prefixedBinding, priority, context, disableSpaceOverride, keyContext, controllerLabels]);
};
