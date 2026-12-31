import type { BattleArt } from '../../../types/battleArt';
import { guidingSword } from './edgeDirectives/guidingSword';
import { hammerOrder } from './puppetWrits/hammerOrder';
import { swordConvergence } from './edgeDirectives/specials/swordConvergence';
import { whirlingArray } from './edgeDirectives/specials/whirlingArray';
import { bastionCommand } from './puppetWrits/specials/bastionCommand';
import { furnaceCommand } from './puppetWrits/specials/furnaceCommand';
import { dominionOfSteel } from './finisher/dominionOfSteel';
import { adamantShell } from './finisher/adamantShell';

export const weaponArts: BattleArt[] = [
  guidingSword,
  hammerOrder,
  swordConvergence,
  whirlingArray,
  bastionCommand,
  furnaceCommand,
  dominionOfSteel,
  adamantShell,
];
