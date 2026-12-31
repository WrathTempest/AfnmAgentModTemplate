import type { Breakthrough, RequirementArgs } from '../types/breakthrough';
import type { Realm } from '../types';

type BreakthroughProgressDefinition = Partial<Pick<Breakthrough, 'getNumDone' | 'requirements'>>;

// Older mods may register definitions before getNumDone was part of the API.
// Keep the original object because other mod callbacks can retain references to it.
export const ensureBreakthroughProgress = (breakthrough: BreakthroughProgressDefinition): void => {
  if (typeof breakthrough.getNumDone === 'function') return;

  breakthrough.getNumDone = (args: RequirementArgs): number =>
    (breakthrough.requirements ?? []).reduce(
      (count, requirement) => count + (requirement(args).done ? 1 : 0),
      0,
    );
};

// Guard for addBreakthrough. Throws for realms whose breakthroughs are auto-generated.
export const assertCanRegisterBreakthroughForRealm = (realm: Realm): void => {
  if (realm === 'qiCondensation') {
    throw new Error(
      '[Mod API] addBreakthrough cannot be used for the qiCondensation realm: ' +
        'qiCondensation breakthroughs are automatically generated from each Condensation Art ' +
        'via createCondensationBreakthrough. To customise them, register a Condensation Art ' +
        'with addItem (kind: "condensation_art") and the matching breakthrough will be ' +
        'regenerated for you.',
    );
  }
};
