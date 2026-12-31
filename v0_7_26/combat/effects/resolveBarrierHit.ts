import type { CombatEntity, Technique } from '../../types';
import type { CurrentCombatState } from '../../types/combat';
import type { DamageType } from '../../types/DamageType';
import { formatNumber } from '../../util/formatNumber';
import { mutateCombatResources } from '../../util/mutateCombatEntity';
import { tr } from '../../util/translation';
import { readVar, type VariableScope } from '../../util/variableScope';
import { formatCritIndicator, getNextMessageId, messageDuration } from '../utils';
import { applyBarrierDamage } from './damageCalculations';
import { triggerEffects } from './triggerEffects';

export const resolveBarrierHit = (
  damage: number,
  damageType: DamageType | undefined,
  defender: CombatEntity,
  opponent: CombatEntity,
  stats: VariableScope,
  combatState: CurrentCombatState,
  parentBuffs: string[],
  activeTechnique: Technique | undefined,
  path: string,
  critCount: number,
  color: string,
  playHurt: boolean,
) => {
  let availableBarrier = defender.stats.barrier;
  const mitigation = readVar(stats, 'barrierMitigation') ?? 0;
  const reduction = readVar(stats, 'barrierDR') ?? 0;
  const result = applyBarrierDamage(
    damage,
    damageType === 'true' ? 0 : availableBarrier,
    readVar(stats, 'barrierBleed') ?? 0,
    mitigation,
    reduction,
  );
  if (result.barrierCost > 0) {
    const spendBarrier = (cost: number) => {
      if (cost <= 0) return;
      defender.messages.push({
        id: getNextMessageId(),
        text: tr('-{barrierCost}{critCount}', {
          barrierCost: formatNumber(cost),
          critCount: formatCritIndicator(critCount),
        }),
        bindPoint: 'hp',
        resource: 'barrier',
        amount: -cost,
        critCount,
        color,
        lifetime: messageDuration,
      });
      mutateCombatResources(defender, (stats) => {
        stats.barrier -= cost;
      });
    };
    spendBarrier(result.barrierCost);
    if (playHurt) defender.animations.push('hurt');
    if (defender.stats.barrier <= 0) {
      const context = { barrierLost: result.barrierCost };
      triggerEffects(
        'immediateBarrierBreak',
        defender,
        opponent,
        combatState,
        parentBuffs,
        activeTechnique,
        context,
        path,
      );
      const restored = defender.stats.barrier;
      availableBarrier += restored;
      // Bleed already bypassed the original barrier. Only the overflow can be absorbed.
      const overflow = result.damageAfterBarrier - result.bleedDamage;
      if (restored > 0 && overflow > 0) {
        const extra = applyBarrierDamage(overflow, restored, 0, mitigation, reduction);
        spendBarrier(extra.barrierCost);
        result.damageAfterBarrier -= extra.barrierAbsorption;
        result.barrierAbsorption += extra.barrierAbsorption;
        result.barrierCost += extra.barrierCost;
      }
      triggerEffects(
        'barrierBroken',
        defender,
        opponent,
        combatState,
        parentBuffs,
        activeTechnique,
        context,
        path,
      );
    }
  }
  return { ...result, availableBarrier };
};
