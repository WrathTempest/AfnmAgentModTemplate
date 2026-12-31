import { describe, it, expect, vi, beforeAll } from 'vitest';

// Mock the techniqueMap so the stance's 'Seal Meridian' technique name
// resolves to a single buffTarget effect carrying the 'Sealed Meridian'
// debuff. Without this, `techniques.ts` would eager-load the entire tree
// (and the test would fail to even reach its assertions). The factory is
// inlined because vitest hoists vi.mock() above the top-level constants.
vi.mock('../../../data/techniques/techniques', () => ({
  techniqueMap: {
    'Seal Meridian': {
      name: 'Seal Meridian',
      type: 'fist' as const,
      icon: 'icon.png',
      effects: [
        {
          kind: 'buffTarget',
          buff: {
            name: 'Sealed Meridian (1st)',
            buffType: 'Sealed Meridian',
            icon: 'icon.png',
            canStack: true,
            stats: undefined,
            stacks: 1,
          },
          amount: { value: 1, stat: undefined },
        },
      ],
    },
    'Fulguration': {
      name: 'Fulguration',
      type: 'cloud' as const,
      icon: 'icon.png',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Fulguration',
            icon: 'icon.png',
            canStack: true,
            type: 'cloud',
            stats: undefined,
            stacks: 1,
            interceptBuffEffects: [
              {
                buff: {
                  name: 'Thunder',
                  icon: 'icon.png',
                  canStack: true,
                  stats: undefined,
                  type: 'cloud',
                  stacks: 1,
                },
                effects: [
                  {
                    kind: 'damage',
                    amount: {
                      value: 0.8,
                      stat: 'power',
                      eqn: 'intercepted',
                    },
                  },
                ],
              },
            ],
          },
          amount: { value: 3, stat: undefined },
        },
        {
          kind: 'buffSelf',
          buff: {
            name: 'Thunder',
            icon: 'icon.png',
            canStack: true,
            stats: undefined,
            type: 'cloud',
            stacks: 1,
          },
          isAdditionalTooltip: true,
          amount: { value: 3, stat: undefined },
        },
      ],
    },
    'Flame Infusion Technique': {
      name: 'Flame Infusion Technique',
      type: 'none' as const,
      icon: 'icon.png',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Flame Infusion',
            displayName: 'Flame Surge',
            icon: 'icon.png',
            canStack: true,
            stats: undefined,
            stacks: 1,
          },
          amount: { value: 2, stat: undefined },
        },
      ],
    },
  },
}));

import { buildConditionKeysFromStances } from './stanceConditionUtils';
import { plantThornspitter } from '../../../data/techniques/blossom/manual/1/plantThornspitter';
import { buildConditionDisplayNamesFromStances } from './stanceConditionUtils';
import { StoredStance } from '../../../types/entity';
import {
  ANY_INSTANCE_PREFIX,
  getConditionDisplayName,
  INSTANCE_COUNT_PREFIX,
  SECOND_SPRING_INSTANCE_PREFIX,
  TARGET_PREFIX,
} from '../../../util/storedRuleUtils';
import { tr } from '../../../util/translation';

beforeAll(() => {
  // @ts-ignore - test mock
  global.t = (key: string) => key;
});

describe('buildConditionKeysFromStances (buffType scoping)', () => {
  it('offers separate-instance counts for multi-instance buffs alongside (Any) stack checks', () => {
    const rod = {
      name: 'Celestial Rod',
      icon: 'rod',
      canStack: true,
      allowMultipleInstances: true,
      stats: undefined,
      stacks: 1,
    };
    const keys = buildConditionKeysFromStances([], false, undefined, undefined, [rod]);

    expect(keys).toContain(`${ANY_INSTANCE_PREFIX}Celestial Rod`);
    expect(keys).toContain(`${INSTANCE_COUNT_PREFIX}Celestial Rod`);
  });

  it('exposes growing and mature plant conditions for a planting technique', () => {
    const stance = { name: 'Garden', techniques: [plantThornspitter.name] };
    const keys = buildConditionKeysFromStances([stance], false, undefined, undefined, undefined, [
      plantThornspitter,
    ]);

    expect(keys).toContain(SECOND_SPRING_INSTANCE_PREFIX + 'Plant');
    expect(keys).toContain(SECOND_SPRING_INSTANCE_PREFIX + 'Thornspitter');
    expect(keys).not.toContain(SECOND_SPRING_INSTANCE_PREFIX + 'Growing Thornspitter');
    expect(keys).toEqual(expect.arrayContaining(['Growing Plant', 'Growing Thornspitter', 'Plant', 'Thornspitter']));
  });

  it('always exposes item recovery stats as conditions', () => {
    const keys = buildConditionKeysFromStances([], false);

    expect(keys).toContain('Formation Part Recovery');
    expect(keys).toContain('Pill Replication');
    expect(keys).toContain('Active Pill Effects');
  });

  it('exposes Enemy Count unconditionally so any stance can pivot onto the boss', () => {
    const keys = buildConditionKeysFromStances([], false);

    expect(keys).toContain('Enemy Count');
  });

  it('offers Total Weapon Temper when a Dancing Weapon is reachable', () => {
    const weapon = {
      name: 'Dancing Sword',
      flag: 'Dancing Weapon',
      icon: 'icon.png',
      canStack: true,
      stacks: 1,
      stats: undefined,
    };

    expect(buildConditionKeysFromStances([], false, undefined, undefined, [weapon])).toContain(
      'Total Weapon Temper',
    );
    expect(buildConditionKeysFromStances([], false)).not.toContain('Total Weapon Temper');
  });

  it('exposes Enemy Barrier as an unconditional combat condition', () => {
    const keys = buildConditionKeysFromStances([], false);

    expect(keys).toContain('Enemy Barrier');
  });

  it('exposes temporary and total health as unconditional combat conditions', () => {
    const keys = buildConditionKeysFromStances([], false);

    expect(keys).toContain('Temporary Health');
    expect(keys).toContain('Total Health');
  });

  it('exposes Qi Droplets Used when the player has Qi Droplets', () => {
    const keys = buildConditionKeysFromStances([], true);

    expect(keys).toContain('Qi Droplets Used');
  });

  it('exposes a target-applied buffType as a Target:-prefixed condition', () => {
    // Sealed Meridian buffs (1st/2nd/3rd) are applied to the opponent via
    // `buffTarget`. A stance condition like 'Sealed Meridian is less than 2'
    // must evaluate against the OPPONENT's seal stack total, not the
    // player's (the player never carries these buffs themselves). Without
    // TARGET_PREFIX, the expression resolves to `Sealed_Meridian < 2`
    // against the player's own state, which is always 0, so the condition
    // is always true and the stance keeps firing every round in an
    // infinite loop.
    const stance: StoredStance = {
      name: 'Seal stance',
      techniques: ['Seal Meridian'],
    };

    const keys = buildConditionKeysFromStances([stance], false);

    expect(keys).toContain(`${TARGET_PREFIX}Sealed Meridian`);
  });

  it('does not expose a target-only buffType as a bare (non-Target:) self condition', () => {
    // Regression: prior behaviour added the bare 'Sealed Meridian' to the
    // dropdown, which converts to 'Sealed_Meridian < 2' (a self-state read
    // that always matches 0/undefined and yields an infinite-loop trigger).
    const stance: StoredStance = {
      name: 'Seal stance',
      techniques: ['Seal Meridian'],
    };

    const keys = buildConditionKeysFromStances([stance], false);

    expect(keys).not.toContain('Sealed Meridian');
  });

  it('exposes a self-applied buff as the bare self condition even when a parent buff intercepts it', () => {
    const stance: StoredStance = {
      name: 'Fulguration stance',
      techniques: ['Fulguration'],
    };

    const keys = buildConditionKeysFromStances([stance], false);

    expect(keys).toContain('Thunder');
    expect(keys).not.toContain(`${TARGET_PREFIX}Thunder`);
  });

  it('exposes a buff applied by an unlocked technique mastery', () => {
    const stance: StoredStance = {
      name: 'Cloud stance',
      techniques: ['Fulguration'],
    };

    const { conditionKeys } = buildConditionDisplayNamesFromStances([stance], false, undefined, undefined, undefined, [
      {
        name: 'Fulguration',
        icon: 'icon.png',
        type: 'cloud',
        effects: [],
        mastery: [
          {
            kind: 'effect',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Blizzard',
                  icon: 'icon.png',
                  canStack: true,
                  stats: undefined,
                  stacks: 1,
                },
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
    ]);

    expect(conditionKeys).toContain('Blizzard');
    expect(conditionKeys).not.toContain(`${TARGET_PREFIX}Blizzard`);
  });
});

describe('buildConditionDisplayNamesFromStances (display name override)', () => {
  it('labels lifeform conditions with a searchable Lifeform category', () => {
    const { conditionKeys, conditionCategories } = buildConditionDisplayNamesFromStances(
      [],
      false,
      ['Inkubi'],
    );

    expect(conditionKeys).toContain('Strike Inscription');
    expect(conditionCategories['Strike Inscription']).toBe('Lifeform');
  });

  it('uses a readable label for the Sixfold Resonance flag condition', () => {
    const { conditionKeys, conditionDisplayNames } = buildConditionDisplayNamesFromStances(
      [],
      false,
      undefined,
      undefined,
      [
        {
          name: 'Sixfold Resonance',
          icon: 'icon.png',
          canStack: true,
          stats: undefined,
          stacks: 1,
          flag: 'sixfoldResonance',
        },
      ],
    );

    expect(conditionKeys).toContain('sixfoldResonance');
    expect(conditionDisplayNames.sixfoldResonance).toEqual(
      tr('Sixfold Resonance', undefined, 'stanceCondition'),
    );
  });

  it('exposes a buff.displayName override so the dropdown shows "Flame Surge" for the "Flame Infusion" buff', () => {
    const stance: StoredStance = {
      name: 'Tai Kong flame stance',
      techniques: ['Flame Infusion Technique'],
    };

    const { conditionDisplayNames } = buildConditionDisplayNamesFromStances([stance], false);

    expect(conditionDisplayNames['Flame Infusion']).toBe('Flame Surge');
  });

  it('preserves variables in deferred buff display names', () => {
    const { conditionDisplayNames } = buildConditionDisplayNamesFromStances(
      [],
      false,
      undefined,
      undefined,
      [
        {
          name: 'Ancestral Vow of Blossom',
          displayName: tr('Ancestral Vow of {element}', { element: 'Blossom' }),
          icon: 'icon.png',
          canStack: false,
          stats: undefined,
          stacks: 1,
        },
      ],
    );

    expect(getConditionDisplayName('Ancestral Vow of Blossom', conditionDisplayNames)).toBe(
      'Ancestral Vow of Blossom',
    );
  });
});
