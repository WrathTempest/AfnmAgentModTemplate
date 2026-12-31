import type {
  ControllerKeybindingAction,
  KeybindingScope,
} from '../hooks/keybinding/KeybindingContext';

/** Controller actions use semantic defaults independently of keyboard rebindings. */
export function resolveControllerAction(
  scopes: readonly KeybindingScope[],
  key: string,
  contextual = true,
): ControllerKeybindingAction | undefined {
  const ordered = [...scopes].sort((a, b) => b.priority - a.priority);
  if (!ordered.length) return;
  const priority = Math.floor(ordered[0].priority);
  const eligible = ordered.filter(
    (scope) => Math.floor(scope.priority) === priority || scope.priority < 0,
  );
  for (const scope of eligible) {
    if (contextual)
      for (const [binding, handler] of Object.entries(scope.bindings))
        if (binding.endsWith(`.${key}`))
          return { run: handler, label: scope.controllerLabels?.[binding] };
    if (scope.bindings[key])
      return { run: scope.bindings[key], label: scope.controllerLabels?.[key] };
  }
}

export function resolveControllerKey(
  scopes: readonly KeybindingScope[],
  key: string,
  contextual = true,
): (() => void) | undefined {
  return resolveControllerAction(scopes, key, contextual)?.run;
}
