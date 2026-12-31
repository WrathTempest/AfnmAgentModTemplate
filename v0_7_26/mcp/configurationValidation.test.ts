import { describe, expect, it } from 'vitest';
import { validateCombatConfiguration, type StanceConstraints } from './configurationValidation';
import type { StoredStance } from '../types/entity';
import { configureStanceSchema, configureStyleSchema } from '../../shared/gameMcp';

const constraints: StanceConstraints = {
  maxStances: 2,
  slots: 3,
  techniques: new Map([
    ['Strike', {}],
    ['Opening', { stanceRestriction: 'opener' }],
    ['Finish', { stanceRestriction: 'finisher' }],
    ['Unique', { maxInstances: 1 }],
  ]),
  conditions: new Set(['Health', 'Power', 'Enemy Realm']),
};
describe('complete stance validation', () => {
  it('accepts complete plans with conditional rules without altering order or data', () => {
    const stances: StoredStance[] = [
      {
        name: 'Rotation',
        techniques: ['Opening', 'Strike', 'Finish'],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Recovery',
        techniques: ['Finish', '', ''],
        stanceRule: {
          kind: 'conditional',
          rootOperator: 'AND',
          blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
          maxCount: 2,
        },
      },
    ];
    const before = JSON.stringify(stances);
    expect(validateCombatConfiguration(stances, [], constraints)).toEqual([]);
    expect(JSON.stringify(stances)).toBe(before);
  });
  it('rejects unknown techniques, capacity violations, duplicate limits and misplaced restricted techniques', () => {
    const errors = validateCombatConfiguration(
      [
        { name: 'Bad', techniques: ['Finish', 'Opening', 'Unique', 'Unique', 'Unknown'] },
        { name: 'Two', techniques: ['Strike'] },
        { name: 'Three', techniques: ['Strike'] },
      ],
      [],
      constraints,
    );
    expect(errors.map((error) => error.path)).toEqual(
      expect.arrayContaining([
        'stances',
        'stances.0.techniques',
        'stances.0.techniques.0',
        'stances.0.techniques.1',
        'stances.0.techniques.3',
        'stances.0.techniques.4',
      ]),
    );
  });
  it('rejects conflicting rule positions, missing cycles and unknown conditions', () => {
    expect(
      validateCombatConfiguration(
        [
          { name: 'One', techniques: ['Strike'], stanceRule: { kind: 'rotation', position: 0 } },
          { name: 'Two', techniques: ['Strike'], stanceRule: { kind: 'rotation', position: 0 } },
        ],
        [],
        constraints,
      ).some((error) => error.path.endsWith('position')),
    ).toBe(true);
    expect(
      validateCombatConfiguration(
        [
          {
            name: 'One',
            techniques: ['Strike'],
            stanceRule: { kind: 'conditionalRotation', position: 0, cycleId: 'missing' },
          },
          {
            name: 'Two',
            techniques: ['Strike'],
            stanceRule: {
              kind: 'conditional',
              blocks: [{ conditions: [{ condition: 'invented', check: '<', value: 1 }] }],
              rootOperator: 'OR',
            },
          },
        ],
        [],
        constraints,
      ).map((error) => error.path),
    ).toEqual(
      expect.arrayContaining([
        'stances.0.stanceRule.cycleId',
        'stances.1.stanceRule.blocks.0.conditions.0.condition',
      ]),
    );
  });
  it('validates conditional cycles together with their referencing stances', () => {
    expect(
      validateCombatConfiguration(
        [
          {
            name: 'One',
            techniques: ['Strike'],
            stanceRule: { kind: 'conditionalRotation', position: 0, cycleId: 'low-health' },
          },
        ],
        [
          {
            id: 'low-health',
            name: 'Recover',
            position: 0,
            rootOperator: 'OR',
            blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 30 }] }],
          },
        ],
        constraints,
      ),
    ).toEqual([]);
  });
  it('rejects malformed and arbitrary state payloads at the protocol boundary', () => {
    expect(
      configureStanceSchema.safeParse({
        expectedRevision: 'current',
        stance: {
          name: 'Bad',
          techniques: ['Strike'],
          stanceRule: { kind: 'conditional', blocks: [], rootOperator: 'AND' },
        },
      }).success,
    ).toBe(false);
    expect(
      configureStyleSchema.safeParse({
        expectedRevision: 'current',
        name: 'Style',
        stances: [{ name: 'One', techniques: ['Strike'] }],
        player: { money: 999 },
      }).success,
    ).toBe(false);
  });
});
