import type { EnemyEntity } from '../../../types/entity';
import type { RandomPhaseEnemyBuilder } from '../../../types/enemyBuilder';
import type { Realm } from '../../../types/realm';
import { breachHeartByRealm } from './vaultSlipBoss/breachHeart';
import { echoCradleByRealm } from './vaultSlipBoss/echoCradle';
import { gravityLeechByRealm } from './vaultSlipBoss/gravityLeech';
import { hollowStarChoirByRealm } from './vaultSlipBoss/hollowStarChoir';
import { meteorSpineByRealm } from './vaultSlipBoss/meteorSpine';
import { nightPrismMantleByRealm } from './vaultSlipBoss/nightPrismMantle';
import { nullFilamentByRealm } from './vaultSlipBoss/nullFilament';
import { riftTalonsByRealm } from './vaultSlipBoss/riftTalons';
import { silenceVeilByRealm } from './vaultSlipBoss/silenceVeil';
import { starRivenMawByRealm } from './vaultSlipBoss/starRivenMaw';
import { vaultglassCarapaceByRealm } from './vaultSlipBoss/vaultglassCarapace';
type VaultBossRealm =
  | 'bodyForging'
  | 'meridianOpening'
  | 'qiCondensation'
  | 'coreFormation'
  | 'pillarCreation';
type PhaseFamily = Record<VaultBossRealm, EnemyEntity>;
type PhaseArchetype = 'damage' | 'selfBuff' | 'debuff';

const vaultBossRealms: VaultBossRealm[] = [
  'bodyForging',
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
];

const phaseOptions: readonly { family: PhaseFamily; archetype: PhaseArchetype }[] = [
  { family: starRivenMawByRealm, archetype: 'damage' },
  { family: vaultglassCarapaceByRealm, archetype: 'selfBuff' },
  { family: hollowStarChoirByRealm, archetype: 'debuff' },
  { family: riftTalonsByRealm, archetype: 'damage' },
  { family: nightPrismMantleByRealm, archetype: 'selfBuff' },
  { family: gravityLeechByRealm, archetype: 'debuff' },
  { family: meteorSpineByRealm, archetype: 'damage' },
  { family: echoCradleByRealm, archetype: 'selfBuff' },
  { family: silenceVeilByRealm, archetype: 'debuff' },
  { family: nullFilamentByRealm, archetype: 'debuff' },
  { family: breachHeartByRealm, archetype: 'selfBuff' },
];

const vaultSlipBossStatMultipliers = { hp: 1.3 };

/** Declares the phase pool and selection rules; combat setup rolls the sequence. */
export const createVaultSlipBossPhaseBuilder = (realm: Realm): RandomPhaseEnemyBuilder => {
  const realmIndex = vaultBossRealms.findIndex((entry) => entry === realm);
  if (realmIndex < 0) {
    throw new Error(`No vault-slip boss exists for ${realm}.`);
  }
  const selectedRealm = vaultBossRealms[realmIndex];
  const available = phaseOptions.slice(0, 7 + realmIndex).map((option) => ({
    archetype: option.archetype,
    enemy: {
      ...option.family[selectedRealm],
      statMultipliers: vaultSlipBossStatMultipliers,
    },
  }));
  const forms = {
    selfBuff: available
      .filter((option) => option.archetype === 'selfBuff')
      .map((option) => option.enemy),
    debuff: available
      .filter((option) => option.archetype === 'debuff')
      .map((option) => option.enemy),
    damage: available
      .filter((option) => option.archetype === 'damage')
      .map((option) => option.enemy),
  };
  return {
    kind: 'randomPhases',
    options: available.map((option) => option.enemy),
    phaseCount: 3 + Math.floor(realmIndex / 2),
    requiredPools: [forms.selfBuff, forms.debuff],
    finalPool: forms.damage,
  };
};
