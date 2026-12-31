import type { Position } from './breakthrough';

export interface Beam {
  start: Position;
  end: Position;
  power: number;
  isConnected: boolean;
}
