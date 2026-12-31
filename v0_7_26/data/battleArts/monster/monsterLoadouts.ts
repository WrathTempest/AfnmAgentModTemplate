import { rakingClaw } from './rakingClaw';
import { savageCleave } from './savageCleave';
import { hardenedHide } from './hardenedHide';
import { barbSpit } from './barbSpit';
import { piercingBarb } from './piercingBarb';
import { venomBurst } from './venomBurst';
import type { BattleArtLoadout } from '../../../types/battle';

export const monsterLoadouts: Record<string, BattleArtLoadout> = {
  clawHunter: { martial: rakingClaw, special: savageCleave },
  hideGuardian: { martial: rakingClaw, special: hardenedHide },
  barbHunter: { martial: barbSpit, special: piercingBarb },
  venomBrood: { martial: barbSpit, special: venomBurst },
};
