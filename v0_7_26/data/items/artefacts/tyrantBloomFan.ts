import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { Buff } from '../../../types/buff';
import { TechniqueEffect } from '../../../types/technique';
import {
  fragrantBlossom,
  razorBlossom,
  ironBlossom,
  radiantBlossom,
  toxicBlossom,
  witheringBlossom,
  fatalFloraRazor,
  fatalFloraIron,
  fatalFloraRadiant,
  fatalFloraToxic,
  fatalFloraWithering,
  sovereignBlossom,
  fatalFloraSovereign,
} from '../../techniques/blossom/blossom';
import { flag } from '../../../util/flag';

import strikeIcon from '../../../assets/item/artefact/techniques/icon8.png';
import attuneIcon from '../../../assets/item/artefact/techniques/icon14.png';
import icon from '../../../assets/item/artefact/TyrantBloomFan.png';

const description =
  'A folding fan worked in pale wood, with six painted leaves running from inner spine to outer edge: razor, iron, radiant, toxic, withering, sovereign. The fan responds to whichever of the six the wielder has cultivated to full bloom, drawing on stored fragrance to prevent its rot for a moment longer.';

const attuneLock: Buff = {
  name: 'Attune Lock',
  icon: attuneIcon,
  type: 'blossom',
  canStack: false,
  stats: undefined,
  stacks: 1,
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  cantUpgrade: true,
};

const attuneCondition = (blossom: Buff, attunedFlora: Buff): string =>
  `${flag(blossom.name)} >= 90 && ${flag(attunedFlora.name)} == 0 && ${flag(fragrantBlossom.name)} >= 10 && ${flag(attuneLock.name)} == 0`;

const makeAttuneEffects = (blossom: Buff, attunedFlora: Buff): TechniqueEffect[] => {
  const cond = attuneCondition(blossom, attunedFlora);
  return [
    {
      kind: 'consumeSelf',
      buff: fragrantBlossom,
      amount: { value: 10, stat: undefined, upgradeKey: 'attuneCost' },
      condition: { kind: 'condition', condition: cond },
    },
    {
      kind: 'buffSelf',
      buff: attunedFlora,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: cond },
    },
    {
      kind: 'buffSelf',
      buff: attuneLock,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: cond },
      hideBuff: true,
    },
  ];
};

const attune: ArtefactTechnique = {
  icon: attuneIcon,
  tooltip:
    'The first blossom with <num>90</num> stacks that you do not have a matching <name>Fatal Flora</name> for, gains the <name>Fatal Flora</name>. This effect costs {consumeSelf.amount} of <name>Fragrant Blossom</name>.',
  effects: [
    ...makeAttuneEffects(razorBlossom, fatalFloraRazor),
    ...makeAttuneEffects(ironBlossom, fatalFloraIron),
    ...makeAttuneEffects(radiantBlossom, fatalFloraRadiant),
    ...makeAttuneEffects(toxicBlossom, fatalFloraToxic),
    ...makeAttuneEffects(witheringBlossom, fatalFloraWithering),
    ...makeAttuneEffects(sovereignBlossom, fatalFloraSovereign),
  ],
};

const makeStrike = (power: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: strikeIcon,
  effects: [
    {
      kind: 'damage',
      amount: { value: power, stat: 'artefactpower', upgradeKey },
    },
  ],
});

const strike = makeStrike(0.4);
const strikePlus = makeStrike(0.45);
const strikeS = makeStrike(0.5, 'damage');

export const tyrantBloomFan: ArtefactItem = {
  kind: 'artefact',
  techniques: [attune, strike, strike, attune, strike, strike, attune, strike],
  name: 'Tyrant Bloom Fan',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const tyrantBloomFanPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [attune, strikePlus, strikePlus, attune, strikePlus, strikePlus, attune, strikePlus],
  name: 'Tyrant Bloom Fan+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const tyrantBloomFanS: ArtefactItem = {
  kind: 'artefact',
  techniques: [attune, strikeS, strikeS, attune, strikeS, strikeS, attune, strikeS],
  name: 'Tyrant Bloom Fan S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    forge: harmonyStatStep('attuneCost', fragrantBlossom.name, 3, {
        step: -1,
        tooltip: `Reduce <name>${fragrantBlossom.name}</name> consumed when attuning by <num>1</num>`,
      }),
  },
};

export const tyrantBloomFans = [tyrantBloomFan, tyrantBloomFanPlus, tyrantBloomFanS];
