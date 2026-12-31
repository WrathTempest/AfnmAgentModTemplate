import { describe, expect, it } from 'vitest';
import { getQuestCurrentStepIndex } from '../../store/slices/questSlice';
import { QuestProgressState } from '../../types';
import { reputationTierToReputation } from '../../types/stat';
import { flag } from '../../util/flag';
import { heavenlySwordSectName, jadeSerpentSectName } from '../locations/locationNames';
import { eldersPatternComplete } from './questFlags';
import { theEldersPattern } from './theEldersPattern';

const jadeFlag = flag(jadeSerpentSectName);
const heavenlyFlag = flag(heavenlySwordSectName);
const exalted = reputationTierToReputation.exalted;

// The opening event hands the pattern over on the spot when both reputations
// are already high enough, so the claim step must not still be waiting after it.
const introSpoken: QuestProgressState = {
  name: theEldersPattern.name,
  seenUpTo: 0,
  completed: [0],
  killTally: {},
  raidsComplete: 0,
};

const stepIndex = (flags: Record<string, number>) => getQuestCurrentStepIndex(introSpoken, flags);

const baseFlags = (overrides: Record<string, number>): Record<string, number> => ({
  [jadeFlag]: 0,
  [heavenlyFlag]: 0,
  [eldersPatternComplete]: 0,
  ...overrides,
});

const claimStepIndex = theEldersPattern.steps.findIndex((e) => e.kind === 'speakToCharacter');

describe("The Elder's Pattern step progression", () => {
  it('waits on the Jade Serpent reputation while it is too low', () => {
    expect(stepIndex(baseFlags({ [heavenlyFlag]: exalted }))).toBe(1);
  });

  it('sends the player back to the elder once both reputations are earned', () => {
    expect(stepIndex(baseFlags({ [jadeFlag]: exalted, [heavenlyFlag]: exalted }))).toBe(
      claimStepIndex,
    );
  });

  it('retires once the elder has handed the pattern over', () => {
    const flags = baseFlags({
      [jadeFlag]: exalted,
      [heavenlyFlag]: exalted,
      [eldersPatternComplete]: 1,
    });

    expect(stepIndex(flags)).toBeGreaterThanOrEqual(theEldersPattern.steps.length);
  });
});
