import type { TechniqueVfx } from '../../types/vfx';
import { assertVfxAction } from './validateVfxAction';
import { fusionBlossomCelestialFistVfx } from './techniques/fusion-blossom-celestial-fist';
import { shadowVfx } from './techniques/shadow';
import { formationVfx } from './techniques/formation';
import { starObserversVfx } from './techniques/star-observers';
import { immortalFangVfx } from './techniques/immortal-fang';
import { lostTechniquesVfx } from './techniques/lost-techniques';
import { soulVfx } from './techniques/soul';
import { celadonFlameVfx } from './techniques/celadon-flame';
import { qiVfx } from './techniques/qi';
import { marrowVfx } from './techniques/marrow';
import { pulseVfx } from './techniques/pulse';
import { dryWellVfx } from './techniques/dry-well';
import { growthVfx } from './techniques/growth';
import { scarVfx } from './techniques/scar';
import { breathVfx } from './techniques/breath';
import { devotionVfx } from './techniques/devotion';
import { elationVfx } from './techniques/elation';
import { prideVfx } from './techniques/pride';
import { sorrowVfx } from './techniques/sorrow';
import { memoryVfx } from './techniques/memory';
import { mistVfx } from './techniques/mist';
import { monsoonVfx } from './techniques/monsoon';
import { fragrantVfx } from './techniques/fragrant';
import { razorVfx } from './techniques/razor';
import { ironVfx } from './techniques/iron';
import { radiantVfx } from './techniques/radiant';
import { witheringVfx } from './techniques/withering';
import { toxicVfx } from './techniques/toxic';
import { sovereignVfx } from './techniques/sovereign';
import { fatalVfx } from './techniques/fatal';
import { fusionBloodBlossomVfx } from './techniques/fusion-blood-blossom';
import { fusionBloodCelestialVfx } from './techniques/fusion-blood-celestial';
import { fusionBloodCloudVfx } from './techniques/fusion-blood-cloud';
import { fusionBloodFistVfx } from './techniques/fusion-blood-fist';
import { fusionBloodWeaponVfx } from './techniques/fusion-blood-weapon';
import { fusionBlossomCelestialVfx } from './techniques/fusion-blossom-celestial';
import { fusionBlossomCloudVfx } from './techniques/fusion-blossom-cloud';
import { fusionBlossomFistVfx } from './techniques/fusion-blossom-fist';
import { fusionBlossomWeaponVfx } from './techniques/fusion-blossom-weapon';
import { fusionCelestialCloudVfx } from './techniques/fusion-celestial-cloud';
import { fusionCelestialFistVfx } from './techniques/fusion-celestial-fist';
import { fusionCelestialWeaponVfx } from './techniques/fusion-celestial-weapon';
import { fusionCloudFistVfx } from './techniques/fusion-cloud-fist';
import { fusionCloudWeaponVfx } from './techniques/fusion-cloud-weapon';
import { fusionFistWeaponVfx } from './techniques/fusion-fist-weapon';
import { fusionCloudFistWeaponVfx } from './techniques/fusion-cloud-fist-weapon';
import { fusionBloodBlossomCelestialVfx } from './techniques/fusion-blood-blossom-celestial';
import { fusionBloodCloudWeaponVfx } from './techniques/fusion-blood-cloud-weapon';
import { originVfx } from './techniques/origin';
import { fistVfx } from './techniques/fist';
import { weaponVfx } from './techniques/weapon';
import { bloodVfx } from './techniques/blood';
import { cloudVfx } from './techniques/cloud';
import { thunderVfx } from './techniques/thunder';
import { frostVfx } from './techniques/frost';
import { galeVfx } from './techniques/gale';
import { blossomVfx } from './techniques/blossom';
import { celestialVfx } from './techniques/celestial';
import { sunVfx } from './techniques/sun';
import { moonVfx } from './techniques/moon';
import { enlightenmentVfx } from './techniques/enlightenment';
import { illusionVfx } from './techniques/illusion';
import { fateVfx } from './techniques/fate';
import { nativeVfx } from './techniques/native';
import { fungalVfx } from './techniques/fungal';
import { seedVfx } from './techniques/seed';
import { rotVfx } from './techniques/rot';

const definitions: readonly TechniqueVfx[] = [
  fusionBlossomCelestialFistVfx,
  shadowVfx,
  formationVfx,
  starObserversVfx,
  immortalFangVfx,
  lostTechniquesVfx,
  soulVfx,
  celadonFlameVfx,
  qiVfx,
  marrowVfx,
  pulseVfx,
  dryWellVfx,
  growthVfx,
  scarVfx,
  breathVfx,
  devotionVfx,
  elationVfx,
  prideVfx,
  sorrowVfx,
  memoryVfx,
  mistVfx,
  monsoonVfx,
  fragrantVfx,
  razorVfx,
  ironVfx,
  radiantVfx,
  witheringVfx,
  toxicVfx,
  sovereignVfx,
  fatalVfx,
  fusionBloodBlossomVfx,
  fusionBloodCelestialVfx,
  fusionBloodCloudVfx,
  fusionBloodFistVfx,
  fusionBloodWeaponVfx,
  fusionBlossomCelestialVfx,
  fusionBlossomCloudVfx,
  fusionBlossomFistVfx,
  fusionBlossomWeaponVfx,
  fusionCelestialCloudVfx,
  fusionCelestialFistVfx,
  fusionCelestialWeaponVfx,
  fusionCloudFistVfx,
  fusionCloudWeaponVfx,
  fusionFistWeaponVfx,
  fusionCloudFistWeaponVfx,
  fusionBloodBlossomCelestialVfx,
  fusionBloodCloudWeaponVfx,
  originVfx,
  fistVfx,
  weaponVfx,
  bloodVfx,
  cloudVfx,
  thunderVfx,
  frostVfx,
  galeVfx,
  blossomVfx,
  celestialVfx,
  sunVfx,
  moonVfx,
  enlightenmentVfx,
  illusionVfx,
  fateVfx,
  nativeVfx,
  fungalVfx,
  seedVfx,
  rotVfx,
];

export const combatVfx: Record<string, TechniqueVfx> = Object.fromEntries(
  definitions.map((definition) => [definition.name, definition]),
);

export function registerCombatVfx(definition: TechniqueVfx): void {
  for (const action of definition.attack) assertVfxAction(action, 'other');
  for (const action of definition.support) assertVfxAction(action, 'self');
  combatVfx[definition.name] = definition;
}
