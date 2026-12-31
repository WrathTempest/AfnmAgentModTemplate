import type { TournamentConfig } from '../../../types/event';
import { tournamentBloodIII } from '../../monsters/tournament/bloodIII/tournamentBloodIII';
import { tournamentBlossomIII } from '../../monsters/tournament/blossomIII/tournamentBlossomIII';
import { tournamentCelestialIII } from '../../monsters/tournament/celestialIII/celestialIII';
import { tournamentCloudIII } from '../../monsters/tournament/cloudIII/cloudIII';
import { tournamentFistIII } from '../../monsters/tournament/fistIII/fistIII';
import { tournamentWeaponIII } from '../../monsters/tournament/weaponIII/weaponIII';
import { discipleTournamentRewards } from '../discipleTournamentRewards';
import { firstElderName } from '../../characters/firstElder';
import {
  innerPromotionAnnouncerChatter,
  innerPromotionCrowdChatter,
  innerPromotionIntro,
} from '../sectPromotionChatter';

export const nineMountainInnerPromotion: TournamentConfig = {
  id: 'nine-mountain-inner-promotion',
  title: 'Nine Mountain Core Disciple Promotion',
  entrantCount: 32,
  rosterOnly: true,
  randomThirdPlace: true,
  realm: 'qiCondensation',
  announcerCharacter: firstElderName,
  announcerIntro: innerPromotionIntro,
  announcerChatter: innerPromotionAnnouncerChatter,
  roundKinds: ['crafting', 'combat', 'crafting', 'combat', 'combat'],
  rewards: discipleTournamentRewards('qiCondensation'),
  crowdChatter: innerPromotionCrowdChatter,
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
