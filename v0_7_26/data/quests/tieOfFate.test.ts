import { describe, expect, it } from 'vitest';
import { getQuestCurrentStepIndex } from '../../store/slices/questSlice';
import { QuestProgressState } from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { itemFlag } from '../../util/flag';
import { yichanFormationCoreGiven } from '../characters/tidaoFeng/tidaoFengFlags';
import { yichanCoreLeftAlone, yichanCoreTaken, yichanGivenToMo } from '../flags/eventFlags';
import { yichanFormationCore } from '../items/pillarShards/pc/sources/yichanFormationCore';
import { corruptVoidKeyIII } from '../mysticalRegion/keys/voidKey';
import { tieOfFateII } from './tieOfFate';

// The Tie of Fate II collect steps read live inventory counts, so any step that
// asks for an item the story consumes or moves out of the bag will regress the
// moment it leaves. That is what stranded a player on "Acquire a Void Key (III)
// 0/1" after the key had already been spent opening the Region.

const keyFlag = itemFlag(corruptVoidKeyIII.name);
const coreFlag = itemFlag(yichanFormationCore.name);

const progress: QuestProgressState = {
  name: tieOfFateII.name,
  seenUpTo: 0,
  completed: [],
  killTally: {},
  raidsComplete: 0,
};

const baseFlags = (overrides: Record<string, number>): Record<string, number> => ({
  realm: 3,
  [keyFlag]: 0,
  [coreFlag]: 0,
  [yichanCoreTaken]: 0,
  [yichanCoreLeftAlone]: 0,
  [yichanGivenToMo]: 0,
  [yichanFormationCoreGiven]: 0,
  [`storage_${coreFlag}`]: 0,
  ...overrides,
});

const stepIndex = (flags: Record<string, number>) => getQuestCurrentStepIndex(progress, flags);

const retired = (flags: Record<string, number>) =>
  stepIndex(flags) >= tieOfFateII.steps.length ||
  Boolean(tieOfFateII.failureCondition && evalExp(tieOfFateII.failureCondition, flags));

describe('Tie of Fate II step progression', () => {
  it('asks for the key while the player has none', () => {
    expect(stepIndex(baseFlags({}))).toBe(0);
  });

  it('asks for the core once the key is in hand', () => {
    expect(stepIndex(baseFlags({ [keyFlag]: 1 }))).toBe(1);
  });

  it('stops asking for the key once it has been spent reaching the orb', () => {
    // Key consumed, orb taken, core carried: the quest must be on "return it".
    expect(stepIndex(baseFlags({ [yichanCoreTaken]: 1, [coreFlag]: 1 }))).toBe(2);
  });

  it('still says to return the core when it is sitting in storage', () => {
    expect(
      stepIndex(baseFlags({ [yichanCoreTaken]: 1, [`storage_${coreFlag}`]: 1 })),
    ).toBe(2);
  });

  it('retires the moment the orb is left in the formation', () => {
    // The objective is permanently out of reach, so the quest fails outright
    // rather than lingering in the journal on a step nobody can finish.
    expect(retired(baseFlags({ [yichanCoreLeftAlone]: 1 }))).toBe(true);
  });

  it('retires once the core has been handed to Mo Haolang', () => {
    expect(retired(baseFlags({ [yichanCoreTaken]: 1, [yichanGivenToMo]: 1 }))).toBe(true);
  });

  it('retires once the core has been handed to Tidao Feng', () => {
    expect(retired(baseFlags({ [yichanCoreTaken]: 1, [yichanFormationCoreGiven]: 1 }))).toBe(true);
  });
});
