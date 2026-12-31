import { ExpeditionTeam, TeamPoints, NpcPoints } from '../../types/expedition';
import { RoleRarity } from '../../types/expedition';
import { rarities } from '../../types/rarity';

export const calculateTeamPoints = (
  totalPoints: number,
  playerShare: number,
  team: ExpeditionTeam,
): TeamPoints => {
  if (team.length === 0) {
    return {
      playerPoints: totalPoints,
      npcPoints: [],
    };
  }

  const playerPoints = Math.ceil(totalPoints * (playerShare / 100));
  const remainingPoints = totalPoints - playerPoints;

  const totalWeight = team.reduce((sum, member) => {
    const rarity = member.role.rarity as RoleRarity;
    const rarityIndex = rarities.indexOf(rarity);
    return sum + (rarityIndex + 1);
  }, 0);

  const npcPoints: NpcPoints[] = team.map((member) => {
    const rarity = member.role.rarity as RoleRarity;
    const rarityIndex = rarities.indexOf(rarity);
    const weight = rarityIndex + 1;
    const points = Math.floor((remainingPoints * weight) / totalWeight);
    return {
      name: member.name,
      points,
    };
  });

  return {
    playerPoints,
    npcPoints,
  };
};
