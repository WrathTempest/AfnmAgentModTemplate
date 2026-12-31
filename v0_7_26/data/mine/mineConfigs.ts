import { MineConfig } from '../../types/mineConfig';
import { yinyingMineConfig, yinyingMineId } from './yinyingMineConfig';
import { yuMaiMineConfig, yuMaiMineId } from './yuMai/yuMaiMineConfig';

export const mineConfigs: { [id: string]: MineConfig } = {
  [yinyingMineId]: yinyingMineConfig,
  [yuMaiMineId]: yuMaiMineConfig,
};

export const getMineConfig = (id: string): MineConfig | undefined => mineConfigs[id];
