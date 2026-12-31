import type { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { mountainWardensSetBonus } from '../sets/mountainWardensRegalia';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import staffIcon from '../../../assets/item/artefact/mountainWardensStaff.png';
import strikeIcon from '../../../assets/item/artefact/techniques/icon8.png';

const strike: ArtefactTechnique = {
  icon: strikeIcon,
  tooltip:
    'Deal {[0].amount} <name>Disruption Damage</name>. Then, if the enemy has temporary health, deal {[1].amount} damage.',
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: { value: 2, stat: 'artefactpower', upgradeKey: 'damage' },
    },
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: 'target.temphp > 0' },
      amount: { value: 2, stat: 'artefactpower', upgradeKey: 'damage' },
    },
  ],
};

export const mountainWardensStaff: ArtefactItem = {
  kind: 'artefact',
  name: "Mountain Warden's Staff",
  icon: staffIcon,
  description:
    'The spread of weapon arts changed the work of the mountain wardens. Cultivators who once needed years to master protective techniques could purchase artefacts that supplied them almost effortlessly, making even a wealthy novice dangerous. But such a frenzy of invention did not come without cost, as many dabbled into the darker arts in their search for power to fuel such creations.',
  realm: 'pillarCreation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  },
  setBonus: mountainWardensSetBonus,
  techniques: [strike, strike, strike, strike, strike, strike, strike],
};

const strikeVI: ArtefactTechnique = {
  ...strike,
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: { value: 2.5, stat: 'artefactpower', upgradeKey: 'damage' },
    },
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: 'target.temphp > 0' },
      amount: { value: 2.5, stat: 'artefactpower', upgradeKey: 'damage' },
    },
  ],
};

export const mountainWardensStaffVI: ArtefactItem = {
  ...mountainWardensStaff,
  name: "Mountain Warden's Staff (VI)",
  realm: 'lifeFlourishing',
  upgradedFrom: mountainWardensStaff,
  minimumPotential: 7,
  techniques: [strikeVI, strikeVI, strikeVI, strikeVI, strikeVI, strikeVI, strikeVI, strikeVI],
};
