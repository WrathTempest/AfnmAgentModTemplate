import { combatStatToName } from '../types';
import { Buff } from '../types/buff';
import { Technique } from '../types/technique';
import { VariableScope, readVar } from './variableScope';

export type TechniqueBoostKind = 'droplet' | 'opener' | 'finisher';

export interface TechniqueBoostStage {
  kind: TechniqueBoostKind;
  before: number;
  after: number;
  percent: number;
}

export const techniqueBoostKindToLabel: Record<TechniqueBoostKind, string> = {
  droplet: combatStatToName.dropletBoost,
  opener: combatStatToName.openerBoost,
  finisher: combatStatToName.finisherBoost,
};

/**
 * Either a technique (gated by dropletCost / stanceRestriction / stance
 * position) or a buff (gated by isDroplet / isOpener / isFinisher) can grant
 * the corresponding boost to its outgoing effects. Both sources can be
 * supplied; flags are OR-combined.
 */
export type TechniqueBoostSource = Partial<
  Pick<Technique, 'dropletCost' | 'stanceRestriction' | 'isFirstInStance' | 'isLastInStance'> &
    Pick<Buff, 'isDroplet' | 'isOpener' | 'isFinisher'>
>;

const sourceHasFlag = (
  source: TechniqueBoostSource | undefined,
  kind: TechniqueBoostKind,
): boolean => {
  if (!source) return false;
  switch (kind) {
    case 'droplet':
      return !!('dropletCost' in source && source.dropletCost) || !!source.isDroplet;
    case 'opener':
      return (
        ('stanceRestriction' in source && source.stanceRestriction === 'opener') ||
        !!source.isOpener ||
        !!source.isFirstInStance
      );
    case 'finisher':
      return (
        ('stanceRestriction' in source && source.stanceRestriction === 'finisher') ||
        !!source.isFinisher ||
        !!source.isLastInStance
      );
  }
};

/**
 * Apply dropletBoost / openerBoost / finisherBoost as separate post-amplifier
 * multipliers, gated on the source's properties. Returns the boosted amount
 * and the sequence of applied stages so the caller can record each one in its
 * effect-specific log breakdown.
 */
export const applyTechniqueBoosts = (
  amount: number,
  source: TechniqueBoostSource | undefined,
  variables: VariableScope,
  round = Math.floor,
): { amount: number; stages: TechniqueBoostStage[] } => {
  const stages: TechniqueBoostStage[] = [];
  if (!source) return { amount, stages };

  const dropletBoost = readVar(variables, 'dropletBoost') ?? 0;
  if (sourceHasFlag(source, 'droplet') && dropletBoost) {
    const before = amount;
    amount = round(amount * (1 + dropletBoost / 100));
    stages.push({ kind: 'droplet', before, after: amount, percent: dropletBoost });
  }
  const openerBoost = readVar(variables, 'openerBoost') ?? 0;
  if (sourceHasFlag(source, 'opener') && openerBoost) {
    const before = amount;
    amount = round(amount * (1 + openerBoost / 100));
    stages.push({ kind: 'opener', before, after: amount, percent: openerBoost });
  }
  const finisherBoost = readVar(variables, 'finisherBoost') ?? 0;
  if (sourceHasFlag(source, 'finisher') && finisherBoost) {
    const before = amount;
    amount = round(amount * (1 + finisherBoost / 100));
    stages.push({ kind: 'finisher', before, after: amount, percent: finisherBoost });
  }

  return { amount, stages };
};
