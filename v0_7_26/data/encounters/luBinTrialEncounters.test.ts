/**
 * Tests for Eccentric Long's trial encounters (issue #6616).
 *
 * Regression coverage for the bug where companions could join Eccentric Long's
 * crafting/refinement trial (and the martial-trial combat alongside it). Trials
 * are meant to be solo challenges in the same spirit as tournaments and spars,
 * so the crafting steps must set `noCompanionBuff: true` and the combat steps
 * must set `soloOnly: true`.
 *
 * Each encounter file declares its event tree as plain data, so the simplest
 * test is to walk the tree looking for crafting/combat steps inside the trial
 * branches and assert the matching flag is set.
 */

import { describe, it, expect } from 'vitest';
import { realms } from '../../types/realm';
import { evalExp } from '../../util/evalExpNoFloor';
import { starEssenceFruit } from '../items/fruit/lifespanFruit';
import { longTrialThree, longTrialTwo } from './encounterFlags';
import { luBinTrialEncounter } from './luBinTrialEncounter';
import { luBuLinTrialEncounter2 } from './luBinTrialEncounter2';
import { luBuLinTrialEncounter3 } from './luBinTrialEncounter3';

type StepLike = {
  kind?: string;
  noCompanionBuff?: boolean;
  soloOnly?: boolean;
  isSpar?: boolean;
  children?: StepLike[];
  choices?: { children?: StepLike[] }[];
  branches?: { children?: StepLike[] }[];
  victory?: StepLike[];
  defeat?: StepLike[];
};

const collectSteps = (step: unknown, acc: StepLike[] = []): StepLike[] => {
  if (!step || typeof step !== 'object') return acc;
  const obj = step as StepLike;
  acc.push(obj);
  if (Array.isArray(obj.children)) {
    for (const c of obj.children) collectSteps(c, acc);
  }
  if (Array.isArray(obj.choices)) {
    for (const choice of obj.choices) {
      if (Array.isArray(choice.children)) {
        for (const c of choice.children) collectSteps(c, acc);
      }
    }
  }
  if (Array.isArray(obj.branches)) {
    for (const branch of obj.branches) {
      if (Array.isArray(branch.children)) {
        for (const c of branch.children) collectSteps(c, acc);
      }
    }
  }
  if (Array.isArray(obj.victory)) {
    for (const v of obj.victory) collectSteps(v, acc);
  }
  if (Array.isArray(obj.defeat)) {
    for (const d of obj.defeat) collectSteps(d, acc);
  }
  return acc;
};

const flattenAllSteps = (event: { event: StepLike[] }): StepLike[] => {
  const all: StepLike[] = [];
  for (const s of event.event) collectSteps(s, all);
  return all;
};

describe("Eccentric Long's trial encounters (issue #6616)", () => {
  describe('first encounter (luBinTrialEncounter)', () => {
    const steps = flattenAllSteps(luBinTrialEncounter);

    it('marks the standalone crafting trial as noCompanionBuff', () => {
      const crafting = steps.filter((s) => s.kind === 'crafting');
      expect(crafting.length).toBeGreaterThan(0);
      for (const c of crafting) {
        expect(c.noCompanionBuff).toBe(true);
      }
    });

    it('marks the martial trial combat as soloOnly', () => {
      const combat = steps.filter((s) => s.kind === 'combat');
      expect(combat.length).toBeGreaterThan(0);
      for (const c of combat) {
        expect(c.soloOnly).toBe(true);
      }
    });
  });

  describe('second encounter (luBuLinTrialEncounter2)', () => {
    const steps = flattenAllSteps(luBuLinTrialEncounter2);

    it('marks the standalone crafting trial as noCompanionBuff', () => {
      const crafting = steps.filter((s) => s.kind === 'crafting');
      expect(crafting.length).toBeGreaterThan(0);
      for (const c of crafting) {
        expect(c.noCompanionBuff).toBe(true);
      }
    });

    it('marks the martial trial combat as soloOnly', () => {
      const combat = steps.filter((s) => s.kind === 'combat');
      expect(combat.length).toBeGreaterThan(0);
      for (const c of combat) {
        expect(c.soloOnly).toBe(true);
      }
    });
  });

  describe('third encounter (luBuLinTrialEncounter3)', () => {
    const steps = flattenAllSteps(luBuLinTrialEncounter3);

    it.each([
      { realm: 'pillarCreation', bonusTiles: 9, grantSlot: true },
      { realm: 'pillarCreation', bonusTiles: 10, grantSlot: false },
      { realm: 'lifeFlourishing', bonusTiles: 10, grantSlot: false },
      { realm: 'lifeFlourishing', bonusTiles: 9, grantSlot: false },
    ])(
      'allows the trial at $realm with $bonusTiles bonus tiles',
      ({ realm, bonusTiles, grantSlot }) => {
        const indices = Object.fromEntries(realms.map((name, index) => [name, index]));
        const flags = {
          ...indices,
          realm: indices[realm],
          bonusTiles,
          [longTrialTwo]: 1,
          [longTrialThree]: 0,
        };
        expect(evalExp(luBuLinTrialEncounter3.condition, flags)).toBe(1);
        const reward = luBuLinTrialEncounter3.event.find(
          (step) =>
            step.kind === 'conditional' &&
            step.branches.some((branch) =>
              branch.children.some((child) => child.kind === 'increasePillarSlots'),
            ),
        );
        if (reward?.kind !== 'conditional') throw new Error('Missing trial reward');
        const selected = reward.branches.find((branch) => evalExp(branch.condition, flags));
        expect(selected?.children.some((step) => step.kind === 'increasePillarSlots')).toBe(
          grantSlot,
        );
        if (!grantSlot) {
          expect(selected?.children).toContainEqual({
            kind: 'addMultipleItem',
            items: [{ item: { name: starEssenceFruit.name }, amount: '2' }],
          });
        }
      },
    );

    it('marks the standalone crafting trial as noCompanionBuff', () => {
      const crafting = steps.filter((s) => s.kind === 'crafting');
      expect(crafting.length).toBeGreaterThan(0);
      for (const c of crafting) {
        expect(c.noCompanionBuff).toBe(true);
      }
    });

    it('marks the martial trial combat as soloOnly', () => {
      const combat = steps.filter((s) => s.kind === 'combat');
      expect(combat.length).toBeGreaterThan(0);
      for (const c of combat) {
        expect(c.soloOnly).toBe(true);
      }
    });
  });
});
