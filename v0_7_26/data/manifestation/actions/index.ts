import type { ManifestationAction } from './actionTypes';

// Creativity
import { barterAction } from './barter';
import { craftAction } from './craft';
import { forageAction } from './forage';
import { artAction } from './art';
import { learnAction } from './learn';
import { readAction } from './read';
import { tradeAction } from './trade';
import { observeAction } from './observe';

// Empathy
import { helpAction } from './help';
import { sparAction } from './spar';
import { gossipAction } from './gossip';
import { escortAction } from './escort';
import { mediateAction } from './mediate';
import { debateAction } from './debate';

// Agency
import { fightAction } from './fight';
import { requestAction } from './request';
import { mineAction } from './mine';
import { plantAction } from './plant';
import { starAction } from './star';
import { patrolAction } from './patrol';
import { exploreAction } from './explore';

// Fallback
import { idleAction } from './idle';

export const MANIFESTATION_ACTIONS: ManifestationAction[] = [
  // Creativity
  barterAction,
  craftAction,
  forageAction,
  artAction,
  learnAction,
  readAction,
  tradeAction,
  observeAction,
  // Empathy
  helpAction,
  sparAction,
  gossipAction,
  escortAction,
  mediateAction,
  debateAction,
  // Agency
  fightAction,
  requestAction,
  mineAction,
  plantAction,
  starAction,
  patrolAction,
  exploreAction,
  // Fallback
  idleAction,
];
