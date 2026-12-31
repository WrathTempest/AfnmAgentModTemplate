import { CharacterDefinition, DynamicMountDefinition } from '../types/character';
import { MountItem } from '../types/item';
import { evalExp } from './evalExpNoFloor';
import { VariableScope } from './variableScope';

// CompanionCharacterDefinition is the only variant of CharacterDefinition
// that carries a `mount`. The other variants return `undefined` here, so
// neutral/enemy callers do not have to narrow before invoking this helper.
const readMount = (
  def: CharacterDefinition | undefined,
): MountItem | DynamicMountDefinition | undefined => {
  if (!def) return undefined;
  if (def.kind !== 'companion') return undefined;
  return def.mount;
};

const isDynamicMountDefinition = (
  mount: MountItem | DynamicMountDefinition,
): mount is DynamicMountDefinition => {
  // Dynamic definitions always carry a `kind` discriminator; MountItem does
  // not. A safe structural check beats an instanceof-style discriminator on
  // data defined across many files.
  return (
    typeof mount === 'object' &&
    mount !== null &&
    'kind' in mount &&
    (mount as { kind: unknown }).kind === 'dynamic' &&
    Array.isArray((mount as { mounts?: unknown }).mounts)
  );
};

/**
 * Resolve a companion's current mount from its definition and the current
 * game flags.
 *
 * Companion definitions carry either a static `MountItem` or a
 * `DynamicMountDefinition` (a list of condition/mount pairs evaluated in
 * order). This helper hides that difference so callers (the world map
 * layout, tooltips, anything else that wants to render the mount) only have
 * to deal with a single MountItem or undefined.
 *
 * Dynamic mounts are evaluated first-match-wins against the supplied flag
 * scope, so authors should list conditions from most-specific to
 * least-specific. If nothing matches, the companion rides no mount.
 *
 * @param def       The character definition to read the mount from. Only
 *                  companion definitions carry a mount, but the helper
 *                  accepts the full union so callers can hand in any
 *                  character definition without narrowing first.
 * @param variables The current flag scope (typically the redux flags map).
 * @returns         The mount the companion should be rendered with, or
 *                  `undefined` if the companion is currently mountless.
 */
export const getCharacterMount = (
  def: CharacterDefinition | undefined,
  variables: VariableScope,
): MountItem | undefined => {
  const mount = readMount(def);
  if (!mount) return undefined;

  // Plain MountItem. Always present, no condition to evaluate.
  if (!isDynamicMountDefinition(mount)) {
    return mount;
  }

  // Dynamic: pick the first condition that evaluates truthy.
  for (const entry of mount.mounts) {
    if (evalExp(entry.condition, variables) !== 0) {
      return entry.mount;
    }
  }
  return undefined;
};
