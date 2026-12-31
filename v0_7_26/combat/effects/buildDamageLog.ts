import { roundDamageUp } from '../../util/roundDamageUp';
import { isAssessingCombat } from '../assessmentObserver';
import { CombatEntity, Technique } from '../../types';
import { DamageType } from '../../types/DamageType';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import type { Translatable } from '../../types/translatable';
import { tr, trConcat } from '../../util/translation';
import { TechniqueBoostKind, techniqueBoostKindToLabel } from '../../util/applyTechniqueBoosts';

const damageTypeLabels: Record<DamageType, Translatable> = {
  true: tr('True Damage'),
  corrupt: tr('Corrupt Damage'),
  disruption: tr('Disruption Damage'),
};

export type DamageStage =
  | { type: 'baseDamage'; damageAt: number }
  | { type: 'incoming'; damageAt: number; damageType: DamageType | undefined }
  | {
      type: 'crit';
      damageAtBefore: number;
      damageAt: number;
      multiplier: number;
      critCount: number;
    }
  | { type: 'damageBoost'; damageAtBefore: number; damageAt: number; percent: number }
  | {
      type: 'elementResistance';
      damageAtBefore: number;
      damageAt: number;
      resistance: number;
      resistanceType: Translatable;
    }
  | {
      type: 'techniqueBoost';
      kind: TechniqueBoostKind;
      damageAtBefore: number;
      damageAt: number;
      percent: number;
    }
  | { type: 'guardian'; damageAtBefore: number; damageAt: number }
  | { type: 'interceptorPre' | 'interceptorPost'; damageAtBefore: number; damageAt: number }
  | {
      type: 'barrier';
      damageAtBefore: number;
      damageAt: number;
      absorption: number;
      cost: number;
      bleedDamage: number;
      barrierBefore: number;
      mitigationPercent: number;
    }
  | {
      type: 'temporaryHealth';
      damageAtBefore: number;
      damageAt: number;
      absorption: number;
      tempBefore: number;
    }
  | { type: 'defense'; damageAtBefore: number; damageAt: number; pct: number }
  | { type: 'dr'; damageAtBefore: number; damageAt: number; pct: number }
  | { type: 'protection'; damageAtBefore: number; damageAt: number; pct: number }
  | { type: 'vulnerability'; damageAtBefore: number; damageAt: number; pct: number }
  | {
      type: 'final';
      damageAt: number;
      hpBefore: number;
      hpAfter: number;
      maxhp: number;
      maxbarrier: number;
      barrierBefore: number;
      barrierCost: number;
      tempHealthBefore: number;
      tempHealthAfter: number;
      entityType: CombatEntity['entityType'];
      resolvedHit: number;
    };

export interface DamageLogContext {
  combatState: CurrentCombatState;
  entity: CombatEntity;
  path: string;
  stages: DamageStage[];
  activeTechnique?: Technique;
  effectName?: string;
  label: Translatable;
}

export const buildDamageLogEntries = (ctx: DamageLogContext): void => {
  if (isAssessingCombat()) return;
  const { combatState, entity, path, stages, activeTechnique, effectName, label } = ctx;

  for (const stage of stages) {
    switch (stage.type) {
      case 'baseDamage': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(`Base damage: <num>{power}</num>`, {
            power: roundDamageUp(stage.damageAt),
          }),
        });
        break;
      }

      case 'incoming': {
        createLog({
          combatState,
          entity,
          path,
          message: tr(`Incoming: <num>{power}</num> {damageType}`, {
            power: roundDamageUp(stage.damageAt),
            damageType: stage.damageType
              ? damageTypeLabels[stage.damageType]
              : tr('damage'),
          }),
        });
        break;
      }

      case 'crit': {
        const added = roundDamageUp(stage.damageAt) - roundDamageUp(stage.damageAtBefore);
        const critLabel: Translatable =
          stage.critCount > 1
            ? tr(`Critical Hit x{count}`, { count: stage.critCount })
            : tr(`Critical Hit`);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `{critLabel}: (<num>{mult}x</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              critLabel,
              mult: formatNumber((Math.round(stage.multiplier * 100) / 100).toFixed(2)),
              added: Math.max(0, added),
              from: roundDamageUp(stage.damageAtBefore),
              to: roundDamageUp(stage.damageAt),
            },
          ),
        });
        break;
      }

      case 'damageBoost': {
        const added = roundDamageUp(stage.damageAt) - roundDamageUp(stage.damageAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Damage Boost: (<num>+{percent}%</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              percent: `${stage.percent}`,
              added: Math.max(0, added),
              from: roundDamageUp(stage.damageAtBefore),
              to: roundDamageUp(stage.damageAt),
            },
          ),
        });
        break;
      }

      case 'elementResistance': {
        const isAmplify = stage.resistance < 0;
        createLog({
          combatState,
          entity,
          path,
          message: isAmplify
            ? tr(`{resistanceType} Resistance: {percent}% increased damage from {from} to {to}`, {
                resistanceType: stage.resistanceType,
                percent: `<num>${formatNumber(stage.resistance)}</num>`,
                from: `<num>${formatNumber(roundDamageUp(stage.damageAtBefore))}</num>`,
                to: `<num>${formatNumber(roundDamageUp(stage.damageAt))}</num>`,
              })
            : tr(`{resistanceType} Resistance: {percent}% reduced damage from {from} to {to}`, {
                resistanceType: stage.resistanceType,
                percent: `<num>${formatNumber(stage.resistance)}</num>`,
                from: `<num>${formatNumber(roundDamageUp(stage.damageAtBefore))}</num>`,
                to: `<num>${formatNumber(roundDamageUp(stage.damageAt))}</num>`,
              }),
        });
        break;
      }

      case 'techniqueBoost': {
        const added = roundDamageUp(stage.damageAt) - roundDamageUp(stage.damageAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `{label}: (<num>+{percent}%</num>). <num>{added}</num> added. (<num>{from}</num> → <num>{to}</num>)`,
            {
              label: tr(techniqueBoostKindToLabel[stage.kind]),
              percent: `${stage.percent}`,
              added: Math.max(0, added),
              from: roundDamageUp(stage.damageAtBefore),
              to: roundDamageUp(stage.damageAt),
            },
          ),
        });
        break;
      }

      case 'guardian': {
        const absorbed = roundDamageUp(stage.damageAtBefore) - roundDamageUp(stage.damageAt);
        if (absorbed > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Guardian: <num>{absorbed}</num> absorbed. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
              {
                absorbed: absorbed,
                from: roundDamageUp(stage.damageAtBefore),
                to: roundDamageUp(stage.damageAt),
                remaining: roundDamageUp(stage.damageAt),
              },
            ),
          });
        }
        break;
      }

      case 'interceptorPre':
      case 'interceptorPost': {
        const absorbed = roundDamageUp(stage.damageAtBefore) - roundDamageUp(stage.damageAt);
        if (absorbed > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Interceptor: <num>{absorbed}</num> absorbed. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
              {
                absorbed: absorbed,
                from: roundDamageUp(stage.damageAtBefore),
                to: roundDamageUp(stage.damageAt),
                remaining: roundDamageUp(stage.damageAt),
              },
            ),
          });
        }
        break;
      }

      case 'barrier': {
        const barrierRemaining = Math.floor(stage.barrierBefore - stage.cost);
        if (stage.absorption > 0 || stage.bleedDamage > 0) {
          const barrierParts: Translatable[] = [];
          if (stage.bleedDamage > 0) {
            barrierParts.push(
              tr(`Barrier Bleed: <num>{bleed}</num> bled through. `, {
                bleed: Math.floor(stage.bleedDamage),
              }),
            );
          }
          if (stage.absorption > 0) {
            barrierParts.push(
              tr(
                `Barrier: (mitigation <num>{pct}%</num>). <num>{absorbed}</num> damage absorbed. Spent <num>{cost}</num> barrier (<num>{before}</num> → <num>{after}</num>). Remaining damage: <num>{remaining}</num>`,
                {
                  pct: stage.mitigationPercent,
                  absorbed: Math.floor(stage.absorption),
                  cost: Math.floor(stage.cost),
                  before: Math.floor(stage.barrierBefore),
                  after: barrierRemaining,
                  remaining: roundDamageUp(stage.damageAt),
                },
              ),
            );
          } else {
            barrierParts.push(
              tr(`Remaining: <num>{remaining}</num>`, {
                remaining: roundDamageUp(stage.damageAt),
              }),
            );
          }
          createLog({
            combatState,
            entity,
            path,
            message: trConcat(barrierParts),
            effects: {
              source: activeTechnique?.name ?? effectName ?? '',
              damage: stage.absorption,
            },
          });

          if (barrierRemaining <= 0) {
            createLog({
              combatState,
              entity,
              path,
              message: tr('Barrier broken!'),
            });
          }
        }
        break;
      }

      case 'temporaryHealth': {
        if (stage.absorption > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Temporary Health: <num>{absorbed}</num> absorbed. Temp HP: <num>{before}</num> → <num>{after}</num>. Remaining: <num>{remaining}</num>`,
              {
                absorbed: Math.floor(stage.absorption),
                before: Math.floor(stage.tempBefore),
                after: Math.max(0, Math.floor(stage.tempBefore - stage.absorption)),
                remaining: roundDamageUp(stage.damageAt),
              },
            ),
          });
        }
        break;
      }

      case 'defense': {
        const reduced = roundDamageUp(stage.damageAtBefore) - roundDamageUp(stage.damageAt);
        if (reduced > 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Armour: (<num>{pct}%</num>). <num>{reduced}</num> reduced. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
              {
                pct: String(stage.pct),
                reduced: reduced,
                from: roundDamageUp(stage.damageAtBefore),
                to: roundDamageUp(stage.damageAt),
                remaining: roundDamageUp(stage.damageAt),
              },
            ),
          });
        } else if (reduced < 0) {
          createLog({
            combatState,
            entity,
            path,
            message: tr(
              `Armour: (<num>+{pct}%</num>). <num>{increased}</num> amplified. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
              {
                pct: String(-stage.pct),
                increased: -reduced,
                from: roundDamageUp(stage.damageAtBefore),
                to: roundDamageUp(stage.damageAt),
                remaining: roundDamageUp(stage.damageAt),
              },
            ),
          });
        }
        break;
      }

      case 'dr': {
        const reduced = roundDamageUp(stage.damageAtBefore) - roundDamageUp(stage.damageAt);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `DR: (<num>{pct}%</num>). <num>{reduced}</num> reduced. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
            {
              pct: String(stage.pct),
              reduced: Math.max(0, reduced),
              from: roundDamageUp(stage.damageAtBefore),
              to: Math.max(0, roundDamageUp(stage.damageAt)),
              remaining: Math.max(0, roundDamageUp(stage.damageAt)),
            },
          ),
        });
        break;
      }

      case 'protection': {
        const reduced = roundDamageUp(stage.damageAtBefore) - roundDamageUp(stage.damageAt);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Protection: (<num>{pct}%</num>). <num>{reduced}</num> reduced. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
            {
              pct: String(stage.pct),
              reduced: Math.max(0, reduced),
              from: roundDamageUp(stage.damageAtBefore),
              to: Math.max(0, roundDamageUp(stage.damageAt)),
              remaining: Math.max(0, roundDamageUp(stage.damageAt)),
            },
          ),
        });
        break;
      }

      case 'vulnerability': {
        const increased = roundDamageUp(stage.damageAt) - roundDamageUp(stage.damageAtBefore);
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Vulnerability: (<num>+{pct}%</num>). <num>{increased}</num> increased. (<num>{from}</num> → <num>{to}</num>). Remaining: <num>{remaining}</num>`,
            {
              pct: String(stage.pct),
              increased: Math.max(0, increased),
              from: roundDamageUp(stage.damageAtBefore),
              to: Math.max(0, roundDamageUp(stage.damageAt)),
              remaining: Math.max(0, roundDamageUp(stage.damageAt)),
            },
          ),
        });
        break;
      }

      case 'final': {
        const barrierInfo: Translatable =
          stage.barrierBefore > 0
            ? tr(`. Remaining barrier: <num>{barrier}</num> / <num>{maxbarrier}</num>`, {
                barrier: Math.max(0, stage.barrierBefore - stage.barrierCost),
                maxbarrier: stage.maxbarrier,
              })
            : '';
        const tempHealthInfo: Translatable =
          stage.tempHealthBefore > 0
            ? tr(`. Remaining temp HP: <num>{tempHP}</num>`, {
                tempHP: Math.max(0, stage.tempHealthAfter),
              })
            : '';
        createLog({
          combatState,
          entity,
          path,
          message: tr(
            `Final {label} damage: <num>{damage}</num>. {entityType} HP: <num>{hpBefore}</num> → <num>{hpAfter}</num> (<num>{hp}</num> / <num>{maxhp}</num>){barrierInfo}{tempHealthInfo}`,
            {
              label,
              damage: stage.damageAt,
              entityType: stage.entityType,
              hpBefore: stage.hpBefore,
              hpAfter: stage.hpAfter,
              hp: stage.hpAfter,
              maxhp: stage.maxhp,
              barrierInfo,
              tempHealthInfo,
            },
          ),
          meta: {
            resolvedHit: stage.resolvedHit,
            damageTarget: stage.entityType,
            lethalHit: stage.hpBefore > 0 && stage.hpAfter <= 0,
          },
          effects: { source: activeTechnique?.name ?? effectName ?? '', damage: stage.damageAt },
        });
        break;
      }
    }
  }
};
