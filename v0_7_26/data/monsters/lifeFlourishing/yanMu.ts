import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types';
import { yanMuName } from '../../characters/characterNames';

import image from '../../../assets/npc/yanMu.png';

import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { sanguineRestoration } from '../../techniques/blood/spirit/sanguineRestoration';
import { internalFocus } from '../../techniques/blood/4/internalFocus';
import { bloodToSteel } from '../../techniques/dual/4/mysticalRegion/bloodToSteel';
import { magneticAlignment } from '../../techniques/weapon/6/magneticAlignment';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeBloodBlade } from '../../techniques/dual/5/mysticalRegion/forgeBloodBlade';
import { forgeUnstableCommander } from '../../techniques/weapon/6/forgeUnstableCommander';
import { forgeUnstableRipper } from '../../techniques/weapon/5/forgeUnstableRipper';
import { forgeUnstableWeaponlord } from '../../techniques/weapon/6/forgeUnstableWeaponlord';
import { rapidClotting } from '../../techniques/blood/5/rapidClotting';
import { livingMetalShell } from '../../techniques/weapon/5/livingMetalShell';
import { repairPuppets } from '../../techniques/weapon/2/repairPuppets';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { enforceRepulsion } from '../../techniques/weapon/6/enforceRepulsion';
import { stormOfSteel } from '../../techniques/weapon/4/stormOfSteel';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { profaneEnhancement } from '../../techniques/blood/6/profaneEnhancement';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { profaneExchange } from '../../techniques/blood/3/profaneExchange';
import { visceralFury } from '../../techniques/blood/6/visceralFury';

export const yanMuEnemy: EnemyEntity = {
  name: yanMuName,
  image,
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  isCharacter: true,
  stances: [
    {
      name: 'opener1',
      techniques: [
        surgingCorruption,
        clottedBarrier,
        sanguineRestoration,
        clottedBarrier,
        profaneEnhancement,
        profaneStability,
        profaneExchange,
        rapidClotting,
      ],
    },
    {
      name: 'opener2',
      techniques: [
        internalFocus,
        internalFocus,
        bloodToSteel,
        bloodToSteel,
        magneticAlignment,
        forgeUnstableGuardian,
        forgeUnstableAutomaton,
        forgeBloodBlade,
      ],
    },
    {
      name: 'opener3',
      techniques: [
        internalFocus,
        internalFocus,
        bloodToSteel,
        bloodToSteel,
        rapidClotting,
        forgeUnstableWeaponlord,
        forgeUnstableCommander,
        forgeUnstableRipper,
      ],
    },
    {
      name: 'cycle1',
      techniques: [
        internalFocus,
        internalFocus,
        bloodToSteel,
        livingMetalShell,
        repairPuppets,
        rapidClotting,
        visceralFury,
        reinforceWeaponry,
      ],
    },
    {
      name: 'cycle2',
      techniques: [
        internalFocus,
        internalFocus,
        bloodToSteel,
        forgeFleetingShield,
        repairPuppets,
        rapidClotting,
        enforceRepulsion,
        stormOfSteel,
      ],
    },
    {
      name: 'cycle3',
      techniques: [
        internalFocus,
        internalFocus,
        bloodToSteel,
        livingMetalShell,
        visceralFury,
        rapidClotting,
        reinforceWeaponry,
        reinforceWeaponry,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'cycle1' },
    { kind: 'single', stance: 'cycle2' },
    { kind: 'single', stance: 'cycle3' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'opener1',
    },
    {
      kind: 'single',
      stance: 'opener2',
    },
    {
      kind: 'single',
      stance: 'opener3',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
