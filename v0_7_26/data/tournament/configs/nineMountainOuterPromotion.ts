import { TournamentConfig } from '../../../types/event';
import { tournamentBloodII } from '../../monsters/tournament/bloodII/tournamentBloodII';
import { tournamentBlossomII } from '../../monsters/tournament/blossomII/tournamentBlossomII';
import { tournamentCelestialII } from '../../monsters/tournament/celestialII/celestialII';
import { tournamentCloudII } from '../../monsters/tournament/cloudII/cloudII';
import { tournamentFistII } from '../../monsters/tournament/fistII/fistII';
import { tournamentWeaponII } from '../../monsters/tournament/weaponII/weaponII';
import { discipleTournamentRewards } from '../discipleTournamentRewards';
import { firstElderName } from '../../characters/firstElder';
import {
  outerPromotionAnnouncerChatter,
  outerPromotionCrowdChatter,
  outerPromotionIntro,
} from '../sectPromotionChatter';

export const nineMountainOuterPromotion: TournamentConfig = {
  id: 'nine-mountain-outer-promotion',
  title: 'Nine Mountain Disciple Promotion',
  entrantCount: 32,
  rosterOnly: true,
  realm: 'meridianOpening',
  announcerCharacter: firstElderName,
  announcerIntro: outerPromotionIntro,
  announcerChatter: outerPromotionAnnouncerChatter,
  rewards: discipleTournamentRewards('meridianOpening'),
  crowdChatter: outerPromotionCrowdChatter,
  participantBuffs: [],
  roster: () => [
    ...tournamentBloodII,
    ...tournamentBlossomII,
    ...tournamentCelestialII,
    ...tournamentCloudII,
    ...tournamentFistII,
    ...tournamentWeaponII,
  ],
};
