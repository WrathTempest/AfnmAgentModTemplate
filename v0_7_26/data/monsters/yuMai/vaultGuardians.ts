import { bloomspawnVI } from './bloomspawn';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { vividClaw } from '../../items/material/claw';
import { vividHide } from '../../items/material/hide';
import type { EnemyEntity } from '../../../types';
import { veinrootCleaverV, veinrootCleaverVI } from './veinrootCleaver';
import { petalmawDrakeVI } from './petalmawDrake';
import { pollenDriftSpectreVI } from './pollenDriftSpectre';

// Visuals: Quarry Veinroot Cleaver, burrowing crustacean, green segmented carapace, oversized jade cleaver-claws, jade crab, bloom crustacean, vein lurker
export const quarryCleaver: EnemyEntity = {
  ...veinrootCleaverV,
  name: 'Quarry Veinroot Cleaver',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
};

// Visuals: Buried Petalmaw Drake, broad reptile, emerald scales, crystalline back-frill, mineral teeth, jade drake, crystal lizard, bloom basilisk
export const buriedDrake: EnemyEntity = {
  ...petalmawDrakeVI,
  name: 'Buried Petalmaw Drake',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
};

// Visuals: Altar Pollen Drift Spectre, translucent green serpentine wisp, bright core, drifting flecks, no solid body, bloom spectre, spore creature, jade wraith
export const altarSpectre: EnemyEntity = {
  ...pollenDriftSpectreVI,
  name: 'Altar Pollen Drift Spectre',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
};

// Visuals: Altar Veinroot Cleaver, broad segmented crustacean, green jade carapace, hooked cleaver-claws, eyestalks, jade crab, bloom crustacean, vein lurker
export const altarCleaver: EnemyEntity = {
  ...veinrootCleaverVI,
  name: 'Altar Veinroot Cleaver',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividHide, amount: 1, chance: 0.5 },
  ],
};

// Visuals: Altar Bloomspawn, translucent segmented crawler, six clawed legs, green jade petals, swollen spore-sacs, jade larva, bloom grub, spore crawler
export const altarBloomspawn: EnemyEntity = {
  ...bloomspawnVI,
  name: 'Altar Bloomspawn',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: vividHide, amount: 1, chance: 0.5 },
  ],
};
