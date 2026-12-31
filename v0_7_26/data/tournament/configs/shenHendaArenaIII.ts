import { TournamentConfig } from '../../../types/event';
import { getNumericReward } from '../../../util/getNumericReward';
import { arenaRewards } from '../arenaRewards';
import { shenHendaArenaIntro } from '../tournamentAnnouncerIntro';
import { ARENA_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { lingxiGianInBracket, lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { tournamentBloodIII } from '../../monsters/tournament/bloodIII/tournamentBloodIII';
import { tournamentBlossomIII } from '../../monsters/tournament/blossomIII/tournamentBlossomIII';
import { tournamentCelestialIII } from '../../monsters/tournament/celestialIII/celestialIII';
import { tournamentCloudIII } from '../../monsters/tournament/cloudIII/cloudIII';
import { tournamentFistIII } from '../../monsters/tournament/fistIII/fistIII';
import { tournamentWeaponIII } from '../../monsters/tournament/weaponIII/weaponIII';

/**
 * The Chenmai Auction House's qi condensation bracket, run at the Shen Henda arena
 * once a year. Every school is permitted, and the gate is three times a festival's.
 * Lingxi Gian stands in this one while Qi Condensation is the realm she is written
 * at, and only for a player who has met her.
 */
export const shenHendaArenaIII: TournamentConfig = {
  id: 'shen-henda-arena-3',
  title: 'Shen Henda Open Bracket (III)',
  realm: 'qiCondensation',
  entryFee: getNumericReward(3000, 'qiCondensation', 'Early'),
  rewards: arenaRewards('qiCondensation'),
  crowdChatter: ARENA_CROWD_CHATTER,
  announcerIntro: shenHendaArenaIntro('qiCondensation'),
  participantCharacters: [
    { character: lingxiGianName, condition: lingxiGianInBracket('qiCondensation') },
  ],
  guaranteedWinner: lingxiGianName,
  participantBuffs: [],
  roster: () => [
    ...tournamentBloodIII,
    ...tournamentBlossomIII,
    ...tournamentCelestialIII,
    ...tournamentCloudIII,
    ...tournamentFistIII,
    ...tournamentWeaponIII,
  ],
};
