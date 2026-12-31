import type { BattleUnit } from '../types/battle';
import { emptyStatistics, realmAttributes } from './rules';

export function previewBattleUnit(
  id: number,
  definition: BattleUnit['definition'],
  side: BattleUnit['side'],
  position: BattleUnit['position'],
  rosterUnitId?: string,
): BattleUnit {
  const stats = definition.stats ?? realmAttributes(definition.realm),
    martial = definition.arts.martial;
  return {
    id,
    definition,
    side,
    position,
    rosterUnitId,
    ...stats,
    hp: stats.maxhp,
    barrier: 0,
    school: martial.school,
    role: martial.role,
    resources: {},
    variables: {},
    finisherQi: 0,
    maxFinisherQi: definition.arts.finisher?.finisher?.requiredQi ?? 0,
    cooldowns: {},
    lifesavingUsed: false,
    statistics: emptyStatistics(),
  };
}
