/**
 * Tests for:
 *   - eventHasCombatStep (src/util/eventHasCombatStep.ts)
 *   - getHerbFieldPreview (src/util/getHerbFieldPreview.ts)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventHasCombatStep } from './eventHasCombatStep';
import { getHerbFieldPreview } from './getHerbFieldPreview';
import { EventStep } from '../types/event';
import { LocationHerbFieldState } from '../types/reduxState';

// ─── getCropByRef mock ────────────────────────────────────────────────────────

var mockCropData: Record<string, { growthDays: number } | undefined> = {};

vi.mock('./getCropByRef', () => ({
  getCropByRef: (ref: { itemName: string; realm: string }) => mockCropData[ref.itemName],
}));

// ─── eventHasCombatStep ───────────────────────────────────────────────────────

const textStep: EventStep = { kind: 'text', text: 'hello' };
const speechStep: EventStep = { kind: 'speech', character: 'Npc', text: 'hello' };
const setFlagStep: EventStep = { kind: 'flag', flag: 'f', value: '1', global: false };
const exitStep: EventStep = { kind: 'exit' };

const combatStep: EventStep = {
  kind: 'combat',
  enemies: [],
  victory: [],
  defeat: [],
};

const fightCharacterStep: EventStep = {
  kind: 'fightCharacter',
  character: 'SomeChar',
  victory: [],
  defeat: [],
};

describe('eventHasCombatStep', () => {
  it('returns false for empty array', () => {
    expect(eventHasCombatStep([])).toBe(false);
  });

  it('returns false for non-combat flat steps', () => {
    expect(eventHasCombatStep([textStep, speechStep, setFlagStep, exitStep])).toBe(false);
  });

  it('returns true for a combat step at root level', () => {
    expect(eventHasCombatStep([textStep, combatStep, speechStep])).toBe(true);
  });

  it('returns true for a fightCharacter step at root level', () => {
    expect(eventHasCombatStep([fightCharacterStep])).toBe(true);
  });

  it('returns true when combat is the first step (early exit)', () => {
    expect(eventHasCombatStep([combatStep, textStep, speechStep])).toBe(true);
  });

  it('returns true when combat is nested inside choice children', () => {
    const choiceStep: EventStep = {
      kind: 'choice',
      choices: [
        { text: 'Option A', children: [textStep] },
        { text: 'Option B', children: [combatStep] },
      ],
    };
    expect(eventHasCombatStep([textStep, choiceStep])).toBe(true);
  });

  it('returns false when choice children have no combat', () => {
    const choiceStep: EventStep = {
      kind: 'choice',
      choices: [
        { text: 'Option A', children: [textStep, speechStep] },
        { text: 'Option B', children: [exitStep] },
      ],
    };
    expect(eventHasCombatStep([choiceStep])).toBe(false);
  });

  it('returns true when combat is nested inside conditional branches', () => {
    const conditionalStep: EventStep = {
      kind: 'conditional',
      branches: [
        { condition: 'flag == 1', children: [textStep] },
        { condition: 'flag == 0', children: [combatStep] },
      ],
    };
    expect(eventHasCombatStep([conditionalStep])).toBe(true);
  });

  it('returns false when conditional branches have no combat', () => {
    const conditionalStep: EventStep = {
      kind: 'conditional',
      branches: [
        { condition: 'flag == 1', children: [textStep] },
        { condition: 'flag == 0', children: [speechStep] },
      ],
    };
    expect(eventHasCombatStep([conditionalStep])).toBe(false);
  });

  it('returns true for fightCharacter nested inside conditional', () => {
    const conditionalStep: EventStep = {
      kind: 'conditional',
      branches: [{ condition: 'x > 0', children: [fightCharacterStep] }],
    };
    expect(eventHasCombatStep([textStep, conditionalStep])).toBe(true);
  });

  it('returns true for deeply nested combat (choice inside conditional)', () => {
    const innerChoice: EventStep = {
      kind: 'choice',
      choices: [{ text: 'Go', children: [combatStep] }],
    };
    const outerConditional: EventStep = {
      kind: 'conditional',
      branches: [{ condition: 'x > 0', children: [textStep, innerChoice] }],
    };
    expect(eventHasCombatStep([outerConditional])).toBe(true);
  });

  it('returns false for deeply nested non-combat steps', () => {
    const innerChoice: EventStep = {
      kind: 'choice',
      choices: [{ text: 'Go', children: [textStep, speechStep] }],
    };
    const outerConditional: EventStep = {
      kind: 'conditional',
      branches: [{ condition: 'x > 0', children: [innerChoice] }],
    };
    expect(eventHasCombatStep([outerConditional])).toBe(false);
  });
});

// ─── getHerbFieldPreview ──────────────────────────────────────────────────────

beforeEach(() => {
  mockCropData = {};
});

describe('getHerbFieldPreview — no herb field', () => {
  it('returns zeros for undefined input', () => {
    expect(getHerbFieldPreview(undefined)).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });

  it('returns zeros for empty cropGrid', () => {
    const herbField = { cropGrid: [] } as unknown as LocationHerbFieldState;
    expect(getHerbFieldPreview(herbField)).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });

  it('returns zeros for cropGrid with empty tiles (no crop, no device)', () => {
    const herbField = { cropGrid: [{}, {}] } as unknown as LocationHerbFieldState;
    expect(getHerbFieldPreview(herbField)).toEqual({
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    });
  });
});

describe('getHerbFieldPreview — fully grown crops', () => {
  it('counts harvestable crops when growthDays >= cropData.growthDays', () => {
    mockCropData['Rose'] = { growthDays: 5 };
    const herbField = {
      cropGrid: [
        { crop: { cropRef: { itemName: 'Rose', realm: 'mundane' }, growthDays: 5 } },
        { crop: { cropRef: { itemName: 'Rose', realm: 'mundane' }, growthDays: 7 } },
      ],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(2);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.daysRemaining).toBe(0);
  });
});

describe('getHerbFieldPreview — partially grown crops', () => {
  it('returns the next crop readiness for un-harvested crops', () => {
    mockCropData['Herb'] = { growthDays: 10 };
    const herbField = {
      cropGrid: [
        { crop: { cropRef: { itemName: 'Herb', realm: 'bodyForging' }, growthDays: 3 } },
        { crop: { cropRef: { itemName: 'Herb', realm: 'bodyForging' }, growthDays: 7 } },
      ],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(0);
    expect(result.hasActiveCrops).toBe(true);
    // The crop with 7 of 10 growth days reaches harvest first.
    expect(result.daysRemaining).toBe(3);
  });

  it('skips crops with unknown cropRef (getCropByRef returns undefined)', () => {
    mockCropData['Herb'] = undefined;
    const herbField = {
      cropGrid: [{ crop: { cropRef: { itemName: 'Herb', realm: 'mundane' }, growthDays: 2 } }],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    // getCropByRef returns undefined → tile skipped entirely; the crop is
    // surfaced as neither active nor harvestable so the UI never shows
    // the misleading "0d" badge.
    expect(result.harvestableCount).toBe(0);
    expect(result.daysRemaining).toBe(0);
    expect(result.hasActiveCrops).toBe(false);
  });
});

describe('getHerbFieldPreview — device storage', () => {
  it('counts stacks in device storage', () => {
    const herbField = {
      cropGrid: [
        { device: { storage: [{ stacks: 3 }, { stacks: 2 }] } },
        { device: { storage: [{ stacks: 5 }] } },
      ],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    expect(result.storedItemCount).toBe(10);
    expect(result.hasActiveCrops).toBe(false);
  });

  it('handles device with no storage', () => {
    const herbField = {
      cropGrid: [{ device: {} }, { device: { storage: [] } }],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    expect(result.storedItemCount).toBe(0);
  });
});

describe('getHerbFieldPreview — mixed tiles', () => {
  it('handles mix of harvestable crops, growing crops, and device storage', () => {
    mockCropData['Berry'] = { growthDays: 8 };
    const herbField = {
      cropGrid: [
        // fully grown
        { crop: { cropRef: { itemName: 'Berry', realm: 'bodyForging' }, growthDays: 8 } },
        // still growing (4 days left)
        { crop: { cropRef: { itemName: 'Berry', realm: 'bodyForging' }, growthDays: 4 } },
        // device with items
        { device: { storage: [{ stacks: 6 }] } },
        // empty tile
        {},
      ],
    } as unknown as LocationHerbFieldState;

    const result = getHerbFieldPreview(herbField);
    expect(result.harvestableCount).toBe(1);
    expect(result.daysRemaining).toBe(4);
    expect(result.hasActiveCrops).toBe(true);
    expect(result.storedItemCount).toBe(6);
  });
});
