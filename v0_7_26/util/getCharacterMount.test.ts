import { describe, expect, it } from 'vitest';
import {
  CharacterDefinition,
  CompanionCharacterDefinition,
  DynamicMountDefinition,
} from '../types/character';
import { MountItem } from '../types/item';
import { getCharacterMount } from './getCharacterMount';

/**
 * Tests for the dynamic-mount helper introduced for issue #9058. The
 * helper hides the difference between a static `MountItem` and a
 * `DynamicMountDefinition` so callers (the world map layout, tooltips)
 * only deal with a single returned MountItem (or undefined when the
 * companion is currently mountless).
 */

const sword: MountItem = {
  kind: 'mount',
  speed: 1,
  name: 'Sword',
  description: '',
  icon: 'sword.png',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

const palanquin: MountItem = {
  kind: 'mount',
  speed: 1.2,
  name: 'Palanquin',
  description: '',
  icon: 'palanquin.png',
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

const starflash: MountItem = {
  kind: 'mount',
  speed: 1.5,
  name: 'Starflash',
  description: '',
  icon: 'starflash.png',
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

// Helper: build a CharacterDefinition that has only a `mount` field set.
// The full definition shape is irrelevant to getCharacterMount, so we
// cast to bypass the union discriminator check.
const buildDef = (
  mount: MountItem | DynamicMountDefinition | undefined,
): CharacterDefinition =>
  ({ kind: 'companion', mount }) as unknown as CharacterDefinition;

describe('getCharacterMount', () => {
  it('returns undefined when the definition has no mount', () => {
    expect(getCharacterMount(buildDef(undefined), {})).toBeUndefined();
  });

  it('returns undefined when given no definition', () => {
    expect(getCharacterMount(undefined, {})).toBeUndefined();
  });

  it('returns the static mount unchanged when no flags are set', () => {
    expect(getCharacterMount(buildDef(sword), {})).toBe(sword);
  });

  it('evaluates dynamic mounts in declaration order, first match wins', () => {
    const dynamic: DynamicMountDefinition = {
      kind: 'dynamic',
      mounts: [
        { condition: 'questComplete == 1', mount: starflash },
        { condition: 'breakthrough == 1', mount: palanquin },
        { condition: '1', mount: sword },
      ],
    };

    // No flags fall through to the unconditional last entry.
    expect(getCharacterMount(buildDef(dynamic), {})).toBe(sword);

    // A higher-priority condition wins over later ones.
    expect(
      getCharacterMount(buildDef(dynamic), {
        questComplete: 1,
        breakthrough: 1,
      } as Record<string, number>),
    ).toBe(starflash);

    // A lower-priority condition is used when the higher one is unset.
    expect(
      getCharacterMount(buildDef(dynamic), { breakthrough: 1 } as Record<string, number>),
    ).toBe(palanquin);
  });

  it('returns undefined when a dynamic mount has no matching entry', () => {
    const dynamic: DynamicMountDefinition = {
      kind: 'dynamic',
      mounts: [
        { condition: 'realm >= 5', mount: starflash },
        { condition: 'realm >= 4', mount: palanquin },
      ],
    };

    // Body Forging (realm index 1) does not satisfy either condition.
    expect(
      getCharacterMount(buildDef(dynamic), { realm: 1 } as Record<string, number>),
    ).toBeUndefined();
  });

  it('returns undefined for non-companion definitions regardless of mount', () => {
    // Neutral characters do not ride mounts in the data, but the helper
    // must still type-check and behave sensibly if a caller hands one in.
    const neutral = { kind: 'neutral' } as unknown as CompanionCharacterDefinition;
    expect(getCharacterMount(neutral, {})).toBeUndefined();
  });
});
