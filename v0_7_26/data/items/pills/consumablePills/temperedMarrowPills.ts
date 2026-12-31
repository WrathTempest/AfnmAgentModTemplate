import { ConsumablePillItem } from '../../../../types';
import { flag } from '../../../../util/flag';

import fleshIcon from '../../../../assets/item/pill/soulShardStatPillFlesh.png';
import eyesIcon from '../../../../assets/item/pill/soulShardStatPillEyes.png';
import musclesIcon from '../../../../assets/item/pill/soulShardStatPillMuscles.png';
import meridiansIcon from '../../../../assets/item/pill/soulShardStatPillMeridians.png';
import dantianIcon from '../../../../assets/item/pill/soulShardStatPillDantian.png';
import digestionIcon from '../../../../assets/item/pill/soulShardStatPillDigestion.png';

/* Refined from a Tempered Marrow Drop, which only the Chenmai Auction House releases: won on its
 * arena card, or bought off its own block at the higher realms. Six pills, one per physical stat,
 * sharing a single lifetime allowance, so the points a cultivator can place over a whole career
 * only ever come to CAP and where they land is the player's decision. Spend them all on one stat
 * or spread them across all six. */

const GROUP = 'Marrow Refinement';
const CAP = 5;

/** The flag `pillActions` increments each time any pill in the group is consumed. */
export const marrowGroupConsumedFlag = `${flag(GROUP)}groupConsumed`;

/**
 * True while the player still has points left to place. The auction only puts a drop on the block
 * while this holds, so the house stops selling the moment the allowance is spent. Derived from CAP
 * rather than restating it, so raising the cap moves both.
 */
export const marrowCapUnspent = `${marrowGroupConsumedFlag} < ${CAP}`;

const baseFields: Omit<ConsumablePillItem, 'name' | 'description' | 'physicalStats' | 'icon'> = {
  pillKind: 'consumable',
  kind: 'pill',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  max: CAP,
  consumptionGroup: GROUP,
  groupCap: CAP,
  socialStats: {},
};

export const ironfleshPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Ironflesh Pill',
  description:
    'A dense grey pill made from the Tempered Marrow guarded by the Chenmai Auction House. The promise of flesh strong enough to endure greater punishment draws cultivators to its tournaments each year. Many leave those grounds bruised and empty-handed, having fought for a single drop of the ingredient that makes this medicine possible.',
  physicalStats: { flesh: 1 },
  icon: fleshIcon,
};

export const keenEyePill: ConsumablePillItem = {
  ...baseFields,
  name: 'Keen Eye Pill',
  description:
    'A bright fleck hangs at the centre of this clear pill, turning towards you as you examine it. Tempered Marrow can be refined to sharpen the eyes as readily as it can strengthen muscle, a versatility that makes the Chenmai supply valuable to cultivators of every school. The auction house guards the source of that supply as closely as the recipes themselves.',
  physicalStats: { eyes: 1 },
  icon: eyesIcon,
};

export const sinewForgePill: ConsumablePillItem = {
  ...baseFields,
  name: 'Sinew Forge Pill',
  description:
    'This dull red pill concentrates Tempered Marrow into a medicine for strengthening muscle. Chenmai offers the raw ingredient as a tournament prize, giving its victors the means to return stronger for their next contest. Each prize also draws another field of challengers willing to test themselves against those previous winners.',
  physicalStats: { muscles: 1 },
  icon: musclesIcon,
};

export const openChannelPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Open Channel Pill',
  description:
    'Fine seams cross the surface of this pale meridian medicine. Cultivators desperate for wider channels sometimes force dense qi through their bodies, risking scars that can end their advancement. A preparation that strengthens those channels is a powerful inducement to enter the Chenmai tournaments, even for those with little interest in a reputation on the arena floor.',
  physicalStats: { meridians: 1 },
  icon: meridiansIcon,
};

export const deepCisternPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Deep Cistern Pill',
  description:
    'A heavy black pill refined to deepen the dantian. Its recipe turns a Tempered Marrow Drop and a spirit core into a lasting improvement to the body, making a little of the Chenmai stock worth more than its size suggests. Those who obtain the marrow must still master the difficult refinement before they can claim its full benefit.',
  physicalStats: { dantian: 1 },
  icon: dantianIcon,
};

export const clearInsightPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Clear Insight Pill',
  description:
    'This fragile white pill is one reason rumours about Tempered Marrow extend beyond its uses in strengthening the body. Refined with the proper method, the same substance can deepen a cultivator’s insight. Chenmai keeps its origin secret, leaving those who study the medicine to wonder what could yield such different preparations from a single drop.',
  physicalStats: { digestion: 1 },
  icon: digestionIcon,
};

export const temperedMarrowPills = [
  ironfleshPill,
  keenEyePill,
  sinewForgePill,
  openChannelPill,
  deepCisternPill,
  clearInsightPill,
];
