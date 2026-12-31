import { PillarShardItem } from '../../types';

type Direction = 'top' | 'right' | 'bottom' | 'left';
export type PortKind = 'inputs' | 'output';

export interface ShardConnectionFilterState {
  inputs: number | null;
  output: number | null;
  inputDirections: Direction[];
  outputDirections: Direction[];
}

export const emptyConnectionFilters: ShardConnectionFilterState = {
  inputs: null,
  output: null,
  inputDirections: [],
  outputDirections: [],
};

export const directions: { direction: Direction; symbol: string; label: string }[] = [
  { direction: 'top', symbol: '↑', label: 'Top' },
  { direction: 'right', symbol: '→', label: 'Right' },
  { direction: 'bottom', symbol: '↓', label: 'Bottom' },
  { direction: 'left', symbol: '←', label: 'Left' },
];

export const connectionCount = (shard: PillarShardItem, kind: PortKind) =>
  directions.filter(({ direction }) => (shard[kind]?.[direction] ?? 0) !== 0).length;

export const matchesShardConnections = (
  shard: PillarShardItem,
  filters: ShardConnectionFilterState,
) =>
  (filters.inputs === null || connectionCount(shard, 'inputs') === filters.inputs) &&
  (filters.output === null || connectionCount(shard, 'output') === filters.output) &&
  filters.inputDirections.every((direction) => (shard.inputs?.[direction] ?? 0) !== 0) &&
  filters.outputDirections.every((direction) => (shard.output?.[direction] ?? 0) !== 0);
