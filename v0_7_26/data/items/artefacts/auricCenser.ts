import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/artefact/AuricCenserGleaming.png';
import strikeIcon from '../../../assets/item/artefact/techniques/icon15.png';
import wardIcon from '../../../assets/item/artefact/techniques/icon4.png';

const description =
  'A censer of pierced gold lifted from the deep mine. Heat rolls off its surface, and the smoke that rises from it hangs gold-flecked in the air, settling a fine gilt dust over everything close by.';

// The censer turns the corruption its wielder has taken on into a fading golden
// ward. Each ward grants temporary health scaling on current Shadow Sickness, and
// the strikes between them keep up the pressure. On a stance that floods Shadow
// Sickness the wards run thick; on a clean build only the strikes land.

const makeWard = (perStack: number): ArtefactTechnique => ({
  icon: wardIcon,
  effects: [
    {
      kind: 'temporaryHealth',
      amount: { value: perStack, stat: 'artefactpower', scaling: shadowSickness.name },
    },
  ],
});

const makeStrike = (damage: number): ArtefactTechnique => ({
  icon: strikeIcon,
  effects: [
    {
      kind: 'damage',
      amount: { value: damage, stat: 'artefactpower' },
    },
  ],
});

const wardR3 = makeWard(0.08);
const wardR4 = makeWard(0.1);
const wardR5 = makeWard(0.12);

const strikeR3 = makeStrike(0.45);
const strikeR4 = makeStrike(0.55);
const strikeR5 = makeStrike(0.65);

export const auricCenserR3: ArtefactItem = {
  kind: 'artefact',
  techniques: [wardR3, strikeR3, wardR3, strikeR3, wardR3, strikeR3, wardR3, strikeR3],
  name: 'Auric Censer (Gleaming)',
  description,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const auricCenserR4: ArtefactItem = {
  kind: 'artefact',
  techniques: [wardR4, strikeR4, wardR4, strikeR4, wardR4, strikeR4, wardR4, strikeR4],
  name: 'Auric Censer (Radiant)',
  description,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const auricCenserR5: ArtefactItem = {
  kind: 'artefact',
  techniques: [wardR5, strikeR5, wardR5, strikeR5, wardR5, strikeR5, wardR5, strikeR5],
  name: 'Auric Censer (Molten)',
  description,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const auricCensers = [auricCenserR3, auricCenserR4, auricCenserR5];
