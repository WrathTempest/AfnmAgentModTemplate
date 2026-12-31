import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { arenaRewards } from '../arenaRewards';
import { shenHendaArenaIntro } from '../tournamentAnnouncerIntro';
import { ARENA_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { lingxiGianInBracket, lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { tournamentBloodIV } from '../../monsters/tournament/bloodIV/tournamentBloodIV';
import { tournamentBlossomIV } from '../../monsters/tournament/blossomIV/tournamentBlossomIV';
import { tournamentCelestialIV } from '../../monsters/tournament/celestialIV/celestialIV';
import { tournamentCloudIV } from '../../monsters/tournament/cloudIV/cloudIV';
import { tournamentFistIV } from '../../monsters/tournament/fistIV/fistIV';
import { tournamentWeaponIV } from '../../monsters/tournament/weaponIV/weaponIV';

/**
 * The Chenmai Auction House's core formation bracket, run at the Shen Henda arena
 * once a year. Every school is permitted, and the gate is three times a festival's.
 * Lingxi Gian stands in this one once Core Formation is the realm she is written
 * at, and only for a player who has met her.
 */
export const shenHendaArenaIV: TournamentConfig = {
  id: 'shen-henda-arena-4',
  title: 'Shen Henda Open Bracket (IV)',
  realm: 'coreFormation',
  entryFee: getNumericReward(3000, 'coreFormation', 'Early'),
  rewards: arenaRewards('coreFormation'),
  crowdChatter: ARENA_CROWD_CHATTER,
  announcerIntro: shenHendaArenaIntro('coreFormation'),
  participantCharacters: [
    { character: lingxiGianName, condition: lingxiGianInBracket('coreFormation') },
  ],
  guaranteedWinner: lingxiGianName,
  participantBuffs: [],
  roster: () => [
    ...tournamentBloodIV,
    ...tournamentBlossomIV,
    ...tournamentCelestialIV,
    ...tournamentCloudIV,
    ...tournamentFistIV,
    ...tournamentWeaponIV,
  ],
};
