import { TournamentConfig } from '../../../types/event';
import { EnemyEntity } from '../../../types/entity';
import { Realm, realms, realmToTier } from '../../../types/realm';
import { getNumericReward } from '../../../util/getNumericReward';
import { arenaBenchRewards } from '../arenaRewards';
import { shenHendaBenchIntro } from '../tournamentAnnouncerIntro';
import { ARENA_BENCH_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodIII } from '../../monsters/tournament/bloodIII/tournamentBloodIII';
import { tournamentBlossomIII } from '../../monsters/tournament/blossomIII/tournamentBlossomIII';
import { tournamentCelestialIII } from '../../monsters/tournament/celestialIII/celestialIII';
import { tournamentCloudIII } from '../../monsters/tournament/cloudIII/cloudIII';
import { tournamentFistIII } from '../../monsters/tournament/fistIII/fistIII';
import { tournamentWeaponIII } from '../../monsters/tournament/weaponIII/weaponIII';
import { tournamentBloodIV } from '../../monsters/tournament/bloodIV/tournamentBloodIV';
import { tournamentBlossomIV } from '../../monsters/tournament/blossomIV/tournamentBlossomIV';
import { tournamentCelestialIV } from '../../monsters/tournament/celestialIV/celestialIV';
import { tournamentCloudIV } from '../../monsters/tournament/cloudIV/cloudIV';
import { tournamentFistIV } from '../../monsters/tournament/fistIV/fistIV';
import { tournamentWeaponIV } from '../../monsters/tournament/weaponIV/weaponIV';

/**
 * The bench card the Chenmai Auction House runs alongside its open bracket: same arena, same
 * day, same gate, every round contested at a cauldron instead of on the sand.
 *
 * It runs at Qi Condensation and Core Formation alone. Those are the two realms the Sealed
 * Vessel Cauldron is cast at, and the Azure Dragon Sect brought its flame for the deeper of
 * the two (see arenaBenchRewards).
 *
 * The field is the same roster the fighting card draws from. A crafter's school decides
 * nothing at a bench, so the draw takes whoever the realm has, and `participantBuffs` stays
 * empty for the same reason the open bracket's does.
 */
const benchCard = (realm: Realm, roster: () => EnemyEntity[]): TournamentConfig => ({
  // Numbered the way the fighting card is, so the two run in step: bench-3 and arena-3 are
  // the same realm on the same day.
  id: `shen-henda-bench-${realms.indexOf(realm)}`,
  title: `Shen Henda Open Bench (${realmToTier[realm]})`,
  realm,
  roundKinds: 'crafting',
  entryFee: getNumericReward(3000, realm, 'Early'),
  rewards: arenaBenchRewards(realm),
  crowdChatter: ARENA_BENCH_CHATTER,
  announcerIntro: shenHendaBenchIntro(realm),
  participantBuffs: [],
  roster,
});

export const shenHendaBenchIII = benchCard('qiCondensation', () => [
  ...tournamentBloodIII,
  ...tournamentBlossomIII,
  ...tournamentCelestialIII,
  ...tournamentCloudIII,
  ...tournamentFistIII,
  ...tournamentWeaponIII,
]);

export const shenHendaBenchIV = benchCard('coreFormation', () => [
  ...tournamentBloodIV,
  ...tournamentBlossomIV,
  ...tournamentCelestialIV,
  ...tournamentCloudIV,
  ...tournamentFistIV,
  ...tournamentWeaponIV,
]);
