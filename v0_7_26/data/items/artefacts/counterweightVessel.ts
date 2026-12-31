import type { ArtefactItem, ArtefactTechnique, Realm } from '../../../types';
import { realms } from '../../../types/realm';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/artefact/counterweightVessel.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import barrierIcon from '../../../assets/item/artefact/techniques/icon3.png';
import healthIcon from '../../../assets/item/artefact/techniques/icon4.png';

const makeVessel = (name: string, realm: Realm, fraction: number): ArtefactItem => {
  const convertBarrier: ArtefactTechnique = {
    icon: healthIcon,
    effects: [
      {
        kind: 'convertDefense',
        source: 'barrier',
        fraction: { value: fraction, stat: undefined, cantUpgrade: true },
        max: { value: 0.8, stat: 'artefactpower', upgradeKey: 'transferCap' },
      },
      {
        kind: 'temporaryHealth',
        amount: { value: 0.3, stat: 'artefactpower', upgradeKey: 'temporaryHealth' },
      },
    ],
  };
  const convertTempHealth: ArtefactTechnique = {
    icon: barrierIcon,
    effects: [
      {
        kind: 'convertDefense',
        source: 'temphp',
        fraction: { value: fraction, stat: undefined, cantUpgrade: true },
        max: { value: 0.8, stat: 'artefactpower', upgradeKey: 'transferCap' },
      },
      { kind: 'barrier', amount: { value: 0.3, stat: 'artefactpower', upgradeKey: 'barrier' } },
    ],
  };
  const attack: ArtefactTechnique = {
    icon: attackIcon,
    effects: [
      { kind: 'damage', amount: { value: 0.4, stat: 'artefactpower', upgradeKey: 'damage' } },
    ],
  };
  return {
    kind: 'artefact',
    name,
    realm,
    icon,
    stacks: 1,
    rarity: 'incandescent',
    description:
      'Two jade chambers sit at opposite ends of a bronze beam, joined by a channel beneath the central pivot. As you feed qi into one chamber, the beam tilts and a pale stream passes into the other.',
    hiddenPotential: realms.indexOf(realm) * 2,
    techniques: Array.from(
      { length: getTechniqueSlots(realm) },
      (_, index) => [convertBarrier, attack, convertTempHealth, attack][index % 4],
    ),
    upgradeHarmonies: {
      forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
      inscription: harmonyStatUpgrade('transferCap', 'Maximum Defense Converted'),
      alchemical: harmonyStatUpgrade('temporaryHealth', 'Temporary Health Granted'),
      resonance: harmonyStatUpgrade('barrier', 'Barrier Granted'),
    },
  };
};

export const counterweightVessel = makeVessel('Counterweight Vessel', 'coreFormation', 0.2);
export const counterweightVesselV = makeVessel('Counterweight Vessel (V)', 'pillarCreation', 0.23);
export const counterweightVesselVI = makeVessel(
  'Counterweight Vessel (VI)',
  'lifeFlourishing',
  0.26,
);
export const counterweightVessels = [
  counterweightVessel,
  counterweightVesselV,
  counterweightVesselVI,
];
