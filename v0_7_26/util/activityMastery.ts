import type { AuctionAbility, AuctionMastery, AuctionMasteryRarityMap } from '../types/auction';
import {
  IntimateMasteryBuff,
  satisfactionLossPerTurn,
  IntimateTechnique,
  IntimateMastery,
  IntimateMasteryRarityMap,
} from '../types/dualCultivation';
import type { PlayerEntity } from '../types/entity';
import type { KnownTechniqueMastery } from '../types/technique';
import { getMasteryRealm } from './masteryUtils';
import * as auctionMastery from '../data/auction/mastery/mastery';
import * as intimateMastery from '../data/dualCultivation/mastery/mastery';
import { realms, Realm } from '../types/realm';

export type ActivityTechnique = AuctionAbility | IntimateTechnique;
export type ActivityMasteryRarityMap = AuctionMasteryRarityMap | IntimateMasteryRarityMap;
export interface ResolvedActivityMastery extends KnownTechniqueMastery {
  mastery: AuctionMastery | IntimateMastery | undefined;
}

export function unlockedActivitySlots(realm: Realm) {
  return realms.slice(1, realms.indexOf(getMasteryRealm(realm)) + 1);
}

export function activityKey(technique: ActivityTechnique) {
  return ('energyCost' in technique ? 'intimate/' : 'auction/') + technique.name;
}

export function activityPool(
  technique: ActivityTechnique,
  realm: Realm,
): Record<string, ActivityMasteryRarityMap> {
  return 'energyCost' in technique
    ? intimateMastery.getFullMasteryPool(technique, realm)
    : auctionMastery.getFullMasteryPool(technique, realm);
}

export function resolveActivityMastery(
  technique: ActivityTechnique,
  known: KnownTechniqueMastery,
  index: number,
): ResolvedActivityMastery {
  const pool = activityPool(technique, realms[index + 1]);
  let mastery = pool[known.name]?.[known.tier];
  if (!mastery && 'energyCost' in technique) {
    const previousNames: Record<string, string> = {
      firstTouch: 'warmth',
      pleasure: 'passion',
      spark: 'poise',
    };
    const name = previousNames[known.name];
    if (name && pool[name]) return { name, tier: known.tier, mastery: pool[name][known.tier] };
  }
  // Earlier saves used the Body Forging and Qi Condensation entries in multiple slots.
  if (!mastery) {
    mastery =
      activityPool(technique, 'bodyForging')[known.name]?.[known.tier] ??
      activityPool(technique, 'qiCondensation')[known.name]?.[known.tier];
  }
  if (!mastery && 'energyCost' in technique && known.name === 'excitement') {
    mastery = activityPool(technique, 'bodyForging').satisfaction?.[known.tier];
  }
  return { ...known, mastery };
}

export function activityMasteries(player: PlayerEntity, technique: ActivityTechnique) {
  const known = player.activityMasteries?.[activityKey(technique)] ?? [];
  return known
    .slice(0, realms.indexOf(getMasteryRealm(player.realmOverride ?? player.realm)))
    .map((entry, index) => resolveActivityMastery(technique, entry, index));
}

function upgradeChange(masteries: ResolvedActivityMastery[], key?: string) {
  if (!key) return 0;
  for (const { mastery } of masteries) {
    if (mastery?.kind === 'upgrade' && mastery.upgradeKey === key) return mastery.change;
  }
  return 0;
}

export function masteredAuctionAbility(
  ability: AuctionAbility,
  masteries: ResolvedActivityMastery[],
  random?: () => number,
): AuctionAbility {
  if (!masteries.length) return ability;
  let bonus = 0;
  for (const { mastery } of masteries) if (mastery?.kind === 'desire') bonus += mastery.change;
  return {
    ...ability,
    effects: ability.effects.map((effect) => {
      if (effect.kind === 'eliminate') return effect;
      const upgrade = upgradeChange(masteries, effect.upgradeKey);
      if (effect.kind === 'desire')
        return {
          ...effect,
          desireChange: effect.desireChange + Math.sign(effect.desireChange) * (bonus + upgrade),
        };
      const chance = effect.extraStackChance;
      const percentage = chance ? chance.value + upgradeChange(masteries, chance.upgradeKey) : 0;
      const extra = percentage > 0 && random && random() * 100 < percentage ? 1 : 0;
      return { ...effect, amount: effect.amount + upgrade + extra };
    }),
  };
}

export function rollAuctionBonuses(masteries: ResolvedActivityMastery[], random: () => number) {
  let refund = 0;
  let spender = 0;
  for (const { mastery } of masteries) {
    if (mastery?.kind === 'bidPower' && random() * 100 < mastery.percentage)
      refund += mastery.amount;
    if (mastery?.kind === 'bigSpender' && random() * 100 < mastery.percentage)
      spender += mastery.amount;
  }
  return { refund, spender };
}

export function masteredIntimateTechnique(
  technique: IntimateTechnique,
  masteries: ResolvedActivityMastery[],
  random?: () => number,
  activeBuffs: IntimateMasteryBuff[] = [],
): IntimateTechnique {
  if (!masteries.length && !activeBuffs.length) return technique;
  const buffs = [...activeBuffs];
  const percentages = { energyCost: 0, satisfaction: 0, reduceLoss: 0 };
  let energyRefund = 0;
  let extraSatisfaction = 0;
  let lossReduction = 0;
  let upgradeKey: string | undefined;
  for (const { mastery } of masteries) {
    if (!mastery) continue;
    switch (mastery.kind) {
      case 'energyCost':
      case 'satisfaction':
      case 'reduceLoss':
        percentages[mastery.kind] += mastery.percentage;
        break;
      case 'upgrade':
        if (random && random() * 100 < mastery.change) upgradeKey = mastery.upgradeKey;
        break;
      case 'effect':
        for (const effect of mastery.effects) {
          if (effect.kind === 'createBuff') {
            const buff = effect.buff;
            if (!buffs.some((b) => b.stat === buff.stat && b.duration === buff.duration))
              buffs.push(buff);
          } else if (random && random() * 100 < effect.condition.percentage) {
            if (effect.kind === 'energyRefund') energyRefund += effect.amount;
            if (effect.kind === 'satisfaction') extraSatisfaction += effect.amount;
            if (effect.kind === 'reduceLoss') lossReduction += effect.amount;
          }
        }
        break;
    }
  }
  for (const buff of buffs) percentages[buff.stat] += buff.percentage;

  const effects = technique.effects.map((effect) => {
    let amount = effect.amount;
    if (upgradeKey && effect.upgradeKey === upgradeKey) {
      amount++;
      upgradeKey = undefined;
    }
    if (effect.kind === 'satisfaction')
      amount = Math.ceil((amount * (100 + percentages.satisfaction)) / 100) + extraSatisfaction;
    return { ...effect, amount };
  });
  return {
    ...technique,
    effects,
    energyCost: Math.max(
      1,
      Math.floor((technique.energyCost * (100 - percentages.energyCost)) / 100),
    ),
    satisfactionLoss: Math.max(
      0,
      Math.floor((satisfactionLossPerTurn * (100 - percentages.reduceLoss)) / 100) - lossReduction,
    ),
    energyRefund,
    masteryBuffs: buffs,
  };
}
