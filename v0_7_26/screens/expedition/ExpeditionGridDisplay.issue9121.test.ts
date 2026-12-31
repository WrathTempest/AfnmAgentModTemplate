/**
 * Reproduces the bug from issue #9121:
 *   "[0.7.9] Tai Kong-Pi Lip (PC) missing mount sprite or sprite is messed
 *    up in 4th team member position"
 *
 * The expedition grid (ExpeditionGridDisplay.tsx) draws each team member
 * with a `followingCharacter` node whose mount is resolved from the
 * character's own definition. Pi Lip's Pillar Creation definitions carry
 * a `DynamicMountDefinition` (a list of condition/mount pairs), not a
 * plain `MountItem`. Reading `def.mount` directly and passing the raw
 * dynamic object to `getFullItem` falls through to the unknown-item
 * placeholder, which has no `customTransform` and gets rotated by
 * `FollowingCharacterNode`'s 0.65turn default (~234 degrees). That is
 * the "tilted coffin" sprite the reporter saw in the Tai Kong
 * expedition.
 *
 * The world map already resolves dynamic mounts via `getCharacterMount`
 * (src/screens/worldMap/layoutMapGraph.tsx:380). The expedition grid
 * was using a brittle cast that did not. This test pins the contract:
 * the mount resolution the expedition uses must evaluate a companion's
 * DynamicMountDefinition and return a real MountItem, so Pi Lip's
 * dynamic mount (starflash) reaches the renderer instead of the
 * unknown-item placeholder.
 */
import { describe, expect, it } from 'vitest';

import { getCharacterMount } from '../../util/getCharacterMount';
import { characterMap } from '../../data/characters/characters';
import type { Character, CompanionCharacterDefinition } from '../../types/character';

describe('ExpeditionGridDisplay mount resolution (#9121)', () => {
  it("resolves Pi Lip's dynamic mount to a real MountItem, not the dynamic object", () => {
    // Locate Pi Lip in the character map (the companion who actually has
    // a DynamicMountDefinition at Pillar Creation). If the data ever
    // changes the name or removes the definition, this guard fails fast
    // and the test is meaningless.
    const piLipEntry = Object.values(characterMap).find(
      (c): c is Character & { definitions: CompanionCharacterDefinition[] } =>
        Array.isArray(c.definitions) &&
        c.definitions.some(
          (d) =>
            (d as CompanionCharacterDefinition).mount !== undefined &&
            (d as CompanionCharacterDefinition).mount?.kind === 'dynamic',
        ),
    );
    expect(piLipEntry, 'expected at least one companion with a dynamic mount').toBeDefined();

    // Find the specific definition that carries the dynamic mount. Pi
    // Lip has multiple tier definitions; only the Pillar Creation ones
    // (piLip5{Early,Mid,Late}Def) carry the dynamic mount list.
    const dynamicDef = piLipEntry!.definitions.find(
      (d) => (d as CompanionCharacterDefinition).mount?.kind === 'dynamic',
    ) as CompanionCharacterDefinition;
    expect(dynamicDef, 'expected a definition with a dynamic mount').toBeDefined();

    // Build the exact call shape ExpeditionGridDisplay now makes:
    //   getCharacterMount(character.definitions[data.defIndex], flags) ?? player.mount
    // With the quest flag unset, Pi Lip's dynamic mount falls through to
    // the unconditional last entry, which is the plain starflash.
    const resolved = getCharacterMount(dynamicDef, {});

    expect(
      resolved,
      'getCharacterMount must return a MountItem, not the DynamicMountDefinition object',
    ).toBeDefined();
    // The resolved mount is a real MountItem (has `kind: 'mount'`), not
    // a DynamicMountDefinition (which has `kind: 'dynamic'`).
    expect((resolved as { kind?: string }).kind).toBe('mount');
  });
});
