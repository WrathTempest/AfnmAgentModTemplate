import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';
import { thunderAspect, galeAspect } from '../../techniques/cloud/cloud';

import strikeIcon from '../../../assets/item/artefact/techniques/icon6.png';
import iconAsset from '../../../assets/item/artefact/StormwardPrism.png';

const makeStrike = (
  damage: number,
  stacks: number,
  damageKey?: string,
  stackKey?: string,
): ArtefactTechnique => ({
  icon: strikeIcon,
  tooltip: `Deal {damage.amount} damage. If <name>${sunlight.name}</name> is active, gain {[1].amount} of <name>${thunderAspect.name}</name>. If <name>${moonlight.name}</name> is active, gain {[2].amount} of <name>${galeAspect.name}</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: { value: damage, stat: 'artefactpower', upgradeKey: damageKey },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      condition: { kind: 'buff', buff: sunlight, count: 1, mode: 'more' },
      amount: { value: stacks, stat: undefined, upgradeKey: stackKey },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      condition: { kind: 'buff', buff: moonlight, count: 1, mode: 'more' },
      amount: { value: stacks, stat: undefined, upgradeKey: stackKey },
    },
  ],
});

const strike = makeStrike(0.3, 1);
const strikePlus = makeStrike(0.35, 1);
const strikeS = makeStrike(0.4, 2, 'damage', 'stormStacks');

const description =
  'A prism of crystal and stormlight that hums with latent energy. Within are inscribed detailed formations that take qi and transform it. When celestial qi enters its faceted sides, the formation flares to life, pushing it through channels into glyphs that awaken the power of the cloud. Such formation work is complex, and few ever reach the levels of mastery required to produce such an intricate piece of craft.';

export const stormwardPrism: ArtefactItem = {
  kind: 'artefact',
  techniques: [strike, strike, strike, strike, strike, strike, strike, strike],
  name: 'Stormward Prism',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const stormwardPrismPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
  ],
  name: 'Stormward Prism+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const stormwardPrismS: ArtefactItem = {
  kind: 'artefact',
  techniques: [strikeS, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS],
  name: 'Stormward Prism S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    enhancingEcho: harmonyStacksStep('stormStacks', [thunderAspect.name, galeAspect.name], 8),
  },
};

export const stormwardPrisms = [stormwardPrism, stormwardPrismPlus, stormwardPrismS];
