import Prando from 'prando';
import type { GuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import { monsterBalanceSteps, type BalanceResult } from '../../combat/monsterBalanceCheck';
import { progenitorStyle } from '../../data/monsters/progenitorEchoes/progenitorStyle';
import { progenitorRequests } from '../../data/styleBuilder/styleRequests';
import type { EnemyEntity } from '../../types/entity';
import { setExpressionRandomSource } from '../../util/evalExpNoFloor';

export function progenitorEquipment(
  equipment: GuidanceBuild['equipment'],
): NonNullable<GuidanceBuild['equipment']> {
  return { clothing: equipment?.clothing, talismans: equipment?.talismans ?? [], artefacts: [] };
}

export function buildProgenitor(echo: EnemyEntity, build: GuidanceBuild): EnemyEntity {
  return {
    ...echo,
    spawnCondition: {
      hpMult: 1,
      buffs:
        echo.spawnCondition?.buffs.filter((buff) => buff.name === 'Progenitor Resistance') ?? [],
    },
    ...progenitorEquipment(build.equipment),
    mount: undefined,
    pills: [],
    // Saved submissions express these sliders relative to the realm base stats.
    statMultipliers: build.balance ?? { hp: 1, power: 1 },
    ...progenitorStyle(echo.realm, build.style, build.knownTechniques),
  };
}

export async function measureProgenitor(
  echo: EnemyEntity,
  signal: AbortSignal,
): Promise<BalanceResult> {
  const random = new Prando(`progenitor-balance:${echo.realm}`);
  const nextRandom = () => random.next();
  const steps = monsterBalanceSteps(echo, echo.name);
  while (true) {
    signal.throwIfAborted();
    const original = Math.random;
    const restore = setExpressionRandomSource(nextRandom);
    Math.random = nextRandom;
    try {
      const step = steps.next();
      if (step.done) return step.value;
    } finally {
      Math.random = original;
      restore();
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

const referenceResults = new WeakMap<EnemyEntity, BalanceResult>();

export async function measureProgenitorReferences(
  realm: EnemyEntity['realm'],
  signal: AbortSignal,
) {
  const results: BalanceResult[] = [];
  for (const request of progenitorRequests) {
    const echo = request.echo;
    if (!echo || echo.realm !== realm) continue;
    signal.throwIfAborted();
    const result = referenceResults.get(echo) ?? (await measureProgenitor(echo, signal));
    referenceResults.set(echo, result);
    results.push(result);
  }
  return results;
}
