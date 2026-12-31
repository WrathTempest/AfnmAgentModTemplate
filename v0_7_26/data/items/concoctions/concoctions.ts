import {
  bloodletConcoctions,
  bloodletConcoctionsPlus,
  bloodletConcoctionsS,
} from './bloodletConcoction';
import {
  corrodingShadowConcoctions,
  corrodingShadowConcoctionsPlus,
  corrodingShadowConcoctionsS,
} from './corrodingShadowConcoction';
import {
  dissolvingConcoctions,
  dissolvingConcoctionsPlus,
  dissolvingConcoctionsS,
} from './dissolvingConcoction';
import {
  enfeeblingConcoctions,
  enfeeblingConcoctionsPlus,
  enfeeblingConcoctionsS,
} from './enfeeblingConcoction';
import {
  entanglingConcoctions,
  entanglingConcoctionsPlus,
  entanglingConcoctionsS,
} from './entanglingConcoction';
import { flaringConcoctions } from './flaringConcoction';
import {
  sickeningConcoctions,
  sickeningConcoctionsPlus,
  sickeningConcoctionsS,
} from './sickeningConcoction';
import { firecrackerBombs, firecrackerBombsPlus, firecrackerBombsS } from './firecrackerBomb';
import { shrapnelBombs, shrapnelBombsPlus, shrapnelBombsS } from './shrapnelBomb';
import { slowburnBombs, slowburnBombsPlus, slowburnBombsS } from './slowburnBomb';
import { quickfuseBombs, quickfuseBombsPlus, quickfuseBombsS } from './quickfuseBomb';
import { clusterBombs, clusterBombsPlus, clusterBombsS } from './clusterBomb';
import { incendiaryBombs, incendiaryBombsPlus, incendiaryBombsS } from './incendiaryBomb';
import {
  spiritRendConcoctions,
  spiritRendConcoctionsPlus,
  spiritRendConcoctionsS,
} from './spiritRendConcoction';
import { toxicConcoctions, toxicConcoctionsPlus, toxicConcoctionsS } from './toxicConcoction';

export const concoctions = [
  ...corrodingShadowConcoctions,
  ...corrodingShadowConcoctionsPlus,
  ...corrodingShadowConcoctionsS,
  ...entanglingConcoctions,
  ...entanglingConcoctionsPlus,
  ...entanglingConcoctionsS,
  ...toxicConcoctions,
  ...toxicConcoctionsPlus,
  ...toxicConcoctionsS,
  ...spiritRendConcoctions,
  ...spiritRendConcoctionsPlus,
  ...spiritRendConcoctionsS,
  ...bloodletConcoctions,
  ...bloodletConcoctionsPlus,
  ...bloodletConcoctionsS,
  ...enfeeblingConcoctions,
  ...enfeeblingConcoctionsPlus,
  ...enfeeblingConcoctionsS,
  ...dissolvingConcoctions,
  ...dissolvingConcoctionsPlus,
  ...dissolvingConcoctionsS,
  ...flaringConcoctions,
  ...sickeningConcoctions,
  ...sickeningConcoctionsPlus,
  ...sickeningConcoctionsS,
  ...firecrackerBombs,
  ...firecrackerBombsPlus,
  ...firecrackerBombsS,
  ...shrapnelBombs,
  ...shrapnelBombsPlus,
  ...shrapnelBombsS,
  ...slowburnBombs,
  ...slowburnBombsPlus,
  ...slowburnBombsS,
  ...quickfuseBombs,
  ...quickfuseBombsPlus,
  ...quickfuseBombsS,
  ...clusterBombs,
  ...clusterBombsPlus,
  ...clusterBombsS,
  ...incendiaryBombs,
  ...incendiaryBombsPlus,
  ...incendiaryBombsS,
];
