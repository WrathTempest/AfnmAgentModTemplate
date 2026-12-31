import { describe, expect, it } from 'vitest';
import { curator, curatorUnlocked } from '../../characters/curator';
import { evalExp } from '../../../util/evalExpNoFloor';
import type { EventStep, SetFlagStep } from '../../../types/event';
import { unsettledPlateau } from './unsettledPlateau';

interface CollectFlagsStep {
  flag: string;
  value: string;
}

const collectFlagSteps = (steps: EventStep[]): CollectFlagsStep[] => {
  const out: CollectFlagsStep[] = [];
  const walk = (s: EventStep) => {
    if (s.kind === 'flag') {
      out.push({ flag: s.flag, value: s.value });
    } else if (s.kind === 'choice') {
      for (const c of s.choices) {
        for (const child of c.children ?? []) {
          walk(child);
        }
      }
    } else if (s.kind === 'conditional') {
      for (const branch of s.branches) {
        for (const child of branch.children) {
          walk(child);
        }
      }
    }
  };
  for (const s of steps) walk(s);
  return out;
};

describe('Unsettled Plateau curator visibility for step 3 (issue #10241)', () => {
  const step2Index = 1;
  const step2 = unsettledPlateau.steps[step2Index];
  if (step2.kind !== 'speakToCharacter') throw new Error('expected step 2 to be speakToCharacter');

  const step3 = unsettledPlateau.steps[2];
  if (step3.kind !== 'speakToCharacter') throw new Error('expected step 3 to be speakToCharacter');

  it('the curator character is gated on the curatorUnlocked flag', () => {
    expect(curator.condition).toBe(curatorUnlocked);
  });

  it('completing step 2 (first elder) sets curatorUnlocked so step 3 is reachable', () => {
    const flagsWrittenByStep2 = collectFlagSteps(step2.event);
    const unlocksCurator = flagsWrittenByStep2.some(
      (f) => f.flag === curatorUnlocked && evalExp(f.value, {}) !== 0,
    );
    expect(
      unlocksCurator,
      'step 2 must set curatorUnlocked, otherwise the curator is invisible and the player cannot visit them for step 3',
    ).toBe(true);
  });

  it('the curator condition evaluates to true after step 2 runs', () => {
    const flagsWrittenByStep2 = collectFlagSteps(step2.event);
    const flags: Record<string, number> = {};
    for (const f of flagsWrittenByStep2) {
      flags[f.flag] = evalExp(f.value, flags);
    }
    expect(evalExp(curator.condition, flags)).toBeTruthy();
  });

  it('does not satisfy the curator condition via step 3 itself', () => {
    const flagsWrittenByStep3 = collectFlagSteps(step3.event);
    const onlyCuratorFlagInStep3 = flagsWrittenByStep3.every((f) => f.flag === curatorUnlocked);
    expect(onlyCuratorFlagInStep3).toBe(false);
  });

  it('marks the curatorUnlocked flag step as global so it survives save reload', () => {
    const flagsWrittenByStep2 = collectFlagSteps(step2.event);
    const curatorFlagStep = flagsWrittenByStep2.find((f) => f.flag === curatorUnlocked);
    expect(curatorFlagStep).toBeDefined();
    const original = (step2.event as readonly EventStep[]).find(
      (s): s is SetFlagStep => s.kind === 'flag' && s.flag === curatorUnlocked,
    );
    expect(original?.global).toBe(true);
  });
});