import { EnemyEntity } from '../types/entity';
import { tr } from './translation';

export const alpha = (enemy: EnemyEntity): EnemyEntity => {
  const output = { ...enemy };

  output.name += ' Alpha';
  output.displayName = tr('{name} Alpha', { name: enemy.displayName ?? enemy.name });
  output.imageScale *= 1.2;
  output.drops = output.drops.map((e) => ({
    ...e,
    amount:
      e.item.name.includes('Spirit Core') || e.item.kind === 'trophy' ? e.amount : e.amount * 2,
  }));

  output.shardMult = (output.shardMult ?? 1) * 1.5;
  output.statMultipliers = {
    hp: (output.statMultipliers?.hp ?? 1) + 0.3,
    power: (output.statMultipliers?.power ?? 1) + 0.3,
  };

  if (output.phases) {
    output.phases = output.phases.map((phase) => alpha(phase));
  }

  return output;
};

export const alphaPlus = (enemy: EnemyEntity): EnemyEntity => {
  const output = { ...enemy };

  output.name += ' Alpha+';
  output.displayName = tr('{name} Alpha+', { name: enemy.displayName ?? enemy.name });
  output.imageScale *= 1.35;
  output.drops = output.drops.map((e) => ({
    ...e,
    amount:
      e.item.name.includes('Spirit Core') || e.item.kind === 'trophy' ? e.amount : e.amount * 3,
  }));

  output.shardMult = (output.shardMult ?? 1) * 2;
  output.statMultipliers = {
    hp: (output.statMultipliers?.hp ?? 1) + 0.6,
    power: (output.statMultipliers?.power ?? 1) + 0.6,
  };

  if (output.phases) {
    output.phases = output.phases.map((phase) => alphaPlus(phase));
  }

  return output;
};
