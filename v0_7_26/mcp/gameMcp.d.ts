import type { GameMcpAPI } from '../../shared/gameMcp';

declare global {
  interface Window {
    gameMcp?: GameMcpAPI;
  }
}
