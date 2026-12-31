import { describe, expect, it } from 'vitest';
import { characterMap } from '../data/characters/characters';
import { buffVisualTechnique, buffVfxEmitter } from '../combat/presentationVfx';
import { selectTechniqueVfx } from '../screens/combat/vfx/techniqueVfx';
import { bloodVfx } from '../data/vfx/techniques/blood';
import { getCompanionCombatVfx } from './getCompanionCombatVfx';
import type { Buff } from '../types/buff';

describe('companion combat visuals', () => {
  it.each([
    ['Aei Ma', 'celestial'],
    ['Lingxi Gian', 'frost'],
    ['Zi Liang', 'battle-fist'],
    ['Pi Lip', 'weapon'],
    ['Tidao Feng', 'blossom'],
    ['Beishi Ji', 'battle-fist'],
    ['Shiao Gian', 'cloud'],
  ])('keeps %s on their own authored attack family alongside a Blood player', (name, family) => {
    const character = characterMap[name];
    expect(character, name).toBeDefined();
    const buff: Buff = {
      name: `${name}'s aid`,
      icon: character.portrait,
      stacks: 1,
      canStack: false,
      stats: undefined,
      vfx: getCompanionCombatVfx(character),
      combatImage: { position: 'companion', image: character.image },
    };
    const technique = buffVisualTechnique(
      buff,
      [{ kind: 'damage', amount: { value: 0.2, stat: 'power' } }],
      {
        stance: {
          name: 'Blood',
          techniques: [
            {
              name: 'Host technique',
              icon: '',
              type: 'blood',
              vfx: [bloodVfx],
              effects: [{ kind: 'buffSelf', buff, amount: { value: 1, stat: undefined } }],
            },
          ],
        },
      },
    );
    const selections = selectTechniqueVfx({
      technique,
      attack: true,
      emitter: buffVfxEmitter(buff, { entityType: 'Player' }),
    });
    expect(selections).toHaveLength(1);
    expect(selections[0].definition.name).toBe(family);
    expect(selections[0].support).toBe(false);
    expect(selections[0].action).toBe(character.battleLoadout?.martial.vfx?.[0].attack[0]);
    expect(buff.type).toBeUndefined();
  });

  it('preserves an explicitly authored aid override, including suppressed VFX', () => {
    const character = characterMap['Aei Ma'];
    const override = [bloodVfx];
    expect(getCompanionCombatVfx(character, { vfx: override })).toBe(override);
    expect(getCompanionCombatVfx(character, { vfx: [] })).toEqual([]);
    expect(getCompanionCombatVfx({})).toBeUndefined();
  });

  it('has authored attack visuals for every recruitable named companion', () => {
    const companions = Object.values(characterMap).filter(
      (character) =>
        character.followInteraction ||
        [
          ...(character.relationship ?? []),
          ...Object.values(character.relationshipPaths ?? {}).flat(),
        ].some((relationship) => relationship.followCharacter),
    );
    expect(companions.length).toBeGreaterThan(0);
    for (const character of companions) {
      const definitions = getCompanionCombatVfx(character);
      expect(
        definitions?.some((definition) => definition.attack.length > 0),
        character.name,
      ).toBe(true);
    }
  });
});
