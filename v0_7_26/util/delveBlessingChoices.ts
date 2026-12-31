import { Blessing } from '../types/mysticalRegion';

interface SelectDelveBlessingChoicesArgs {
  primaryPool: readonly Blessing[];
  fallbackPool: readonly Blessing[];
  alreadyChosenNames: readonly string[];
  count: number;
  pickIndex: (poolLength: number) => number;
}

export interface RunBlessingSummary {
  name: string;
  blessing: Blessing;
  stacks: number;
}

const pickFromPool = (
  pool: readonly Blessing[],
  selectedNames: Set<string>,
  pickIndex: (poolLength: number) => number,
): Blessing | undefined => {
  const candidates = pool.filter((blessing) => !selectedNames.has(blessing.buff.name));
  if (candidates.length === 0) return undefined;

  const index = Math.max(0, Math.min(candidates.length - 1, pickIndex(candidates.length)));
  return candidates[index];
};

export function selectDelveBlessingChoices({
  primaryPool,
  fallbackPool,
  alreadyChosenNames,
  count,
  pickIndex,
}: SelectDelveBlessingChoicesArgs): Blessing[] {
  if (count <= 0) return [];

  const alreadyChosen = new Set(alreadyChosenNames);
  const selectedNames = new Set<string>();
  const choices: Blessing[] = [];

  while (choices.length < count) {
    const blessing = pickFromPool(
      primaryPool.filter((candidate) => !alreadyChosen.has(candidate.buff.name)),
      selectedNames,
      pickIndex,
    );
    if (!blessing) break;

    selectedNames.add(blessing.buff.name);
    choices.push(blessing);
  }

  while (choices.length < count) {
    const blessing = pickFromPool(fallbackPool, selectedNames, pickIndex);
    if (!blessing) break;

    selectedNames.add(blessing.buff.name);
    choices.push(blessing);
  }

  return choices;
}

export function summarizeRunBlessings(
  blessingNames: readonly string[],
  blessingByName: Readonly<Record<string, Blessing>>,
): RunBlessingSummary[] {
  const stackCounts = new Map<string, number>();
  const orderedNames: string[] = [];

  for (const name of blessingNames) {
    if (!blessingByName[name]) continue;
    if (!stackCounts.has(name)) orderedNames.push(name);
    stackCounts.set(name, (stackCounts.get(name) ?? 0) + 1);
  }

  return orderedNames.map((name) => {
    const blessing = blessingByName[name];
    return {
      name,
      blessing,
      stacks: blessing.stacks * (stackCounts.get(name) ?? 0),
    };
  });
}
