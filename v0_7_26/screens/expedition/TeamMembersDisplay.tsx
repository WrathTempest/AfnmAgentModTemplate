import { Box, Divider, Typography } from '@mui/material';
import Prando from 'prando';
import { ReactNode, useEffect, useState } from 'react';
import {
  ExpeditionTeam,
  MemberRole,
  roleDescription,
  RoleRarity,
  RoleRarityWeight,
  Roles,
  rolesToName,
  RoleWeight,
  TeamMember,
} from '../../types/expedition';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { expeditionBuffs } from './getExpeditionBuffs';
import { vitalSurgeBuffs, vitalSurgeDurationDays } from '../../data/expedition/healerRestBuff';
import { expeditionMembers } from '../../data/characters/expeditionMembers';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { t, tr } from '../../util/translation';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { describeRoleEffects } from '../../components/tooltip/describeRoleEffects';
import { rarityToTier, Realm, realms } from '../../types';
import { getActivePartyMembers } from '../../util/isCharacterInParty';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import { characterMap } from '../../data/characters/characters';
import { getExpeditionRoleForFollow } from '../../util/getExpeditionRoleForFollow';
import { isCompanionTeamMember } from '../../util/isCompanionTeamMember';
import { getCurrentRelDef } from '../../util/getRelationshipArray';

interface TeamMembersDisplayProps {
  onTeamDisplay: (team: ExpeditionTeam) => void;
  rngKey: number;
  chosenAffinity: string;
  realm: Realm;
}

export const TeamMembersDisplay: React.FC<TeamMembersDisplayProps> = ({
  onTeamDisplay,
  rngKey,
  chosenAffinity,
  realm,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const charactersData = useSelector((state: RootState) => state.characters);
  const [teamMembers, setTeamMembers] = useState<ReactNode[]>([]);
  const [team, setTeam] = useState<ExpeditionTeam>([]);

  useEffect(() => {
    const maxMembers = 5;
    const hash = (n: number) => Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0;
    const rng = new Prando(hash(rngKey));
    let newTeam: ExpeditionTeam = [];

    const buffs = expeditionBuffs(realm, 'Late', chosenAffinity);
    const usedBuffs = new Set<number>();

    // Companions currently in the party. Each one with a configured expedition
    // specialty joins the team alongside the hirelings (they do not replace
    // a hireling slot). They ride along as the player's own retainers and
    // bring their declared role to the expedition without taking a slot.
    const companionProgression = getPlayerCompanionProgression(player, breakthrough);
    const partyMembers = getActivePartyMembers(charactersData, companionProgression.capacity)
      .map((member) => {
        const character = characterMap[member.character];
        if (!character) return undefined;
        const expeditionRole = getExpeditionRoleForFollow(character, charactersData);
        if (!expeditionRole) return undefined;
        return { character, expeditionRole };
      })
      .filter(
        (
          entry,
        ): entry is {
          character: (typeof characterMap)[string];
          expeditionRole: MemberRole;
        } => entry !== undefined,
      );

    const pickUniqueBuff = () => {
      const availableBuffs = buffs.map((_, idx) => idx).filter((idx) => !usedBuffs.has(idx));
      if (availableBuffs.length === 0) return null;
      const chosenBuffIndex = availableBuffs[rng.nextInt(0, availableBuffs.length - 1)];
      usedBuffs.add(chosenBuffIndex);
      return buffs[chosenBuffIndex];
    };

    const pickRoleRarity = (rarityWeight: Record<RoleRarity, number>) => {
      const values = Object.keys(rarityWeight);
      const weights = Object.values(rarityWeight);
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

      let random = rng.next() * totalWeight;

      for (let i = 0; i < values.length; i++) {
        random -= weights[i];

        if (random <= 0) {
          return values[i];
        }
      }

      return values[0];
    };

    const pickRole = (roleWeight: Record<Roles, number>) => {
      const values = Object.keys(roleWeight);
      const weights = Object.values(roleWeight);
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

      let random = rng.next() * totalWeight;

      for (let i = 0; i < values.length; i++) {
        random -= weights[i];

        if (random <= 0) {
          return values[i];
        }
      }

      return values[0];
    };

    // Hirelings always fill the full 5 slots so the player is still 'joining
    // a team' rather than ejecting a hireling to make room for a companion.
    const generateHirelingTeam = () => {
      const tempTeam: ExpeditionTeam = [];
      for (let i = 0; i < maxMembers; i++) {
        const includeMember = rng.nextInt(0, 100) < 70;
        if (!includeMember) continue;

        const chosenBuff = pickUniqueBuff();
        if (!chosenBuff) break;

        const role: MemberRole = {
          role: pickRole(RoleWeight) as Roles,
          rarity: pickRoleRarity(RoleRarityWeight) as RoleRarity,
        };

        const possibleMembers = expeditionMembers.filter(
          (e) =>
            !newTeam.some((member) => member.name === e.name) &&
            e.definitions?.find((d) => realms.indexOf(d.realm) <= realms.indexOf(realm)),
        );
        if (possibleMembers.length === 0) break;
        const chosenMember = possibleMembers[rng.nextInt(0, possibleMembers.length - 1)];
        const memberName = chosenMember.name;
        const memberDisplayName = chosenMember.displayName ?? chosenMember.name;

        tempTeam.push({
          name: memberName,
          displayName: memberDisplayName,
          buff: {
            name: memberName + ' Assist',
            displayName: tr("{name}'s Assist", { name: memberDisplayName }),
            icon: chosenMember.portrait,
            combatImage: {
              image: chosenMember.image,
              position: 'companion',
            },
            ...chosenBuff,
          },
          role: role,
        });
      }
      return tempTeam;
    };

    const hirelings = generateHirelingTeam();

    // Companions are appended after the hirelings so they join as the player's
    // retainers, not as members of the hired team. Their presence does not
    // reduce the number of hirelings in the team.
    const companions: ExpeditionTeam = [];
    for (const { character, expeditionRole } of partyMembers) {
      // The companion's combat buff comes from the CURRENT relationship tier's
      // followCharacter definition, not from the character's top-level
      // followInteraction (which can be stale or undefined).
      const currentRelDef = getCurrentRelDef(character, charactersData);
      const followBuff = currentRelDef?.followCharacter?.buff;
      const companionBuff: TeamMember['buff'] = {
        name: character.name + ' Companion',
        displayName: tr("{name}'s Support", {
          name: character.displayName ?? character.name,
        }),
        icon: character.portrait,
        combatImage: {
          image: character.image,
          position: 'companion',
        },
        ...(followBuff ?? {
          canStack: false,
          stats: undefined,
          onRoundEffects: [],
          stacks: 1,
        }),
      };

      companions.push({
        name: character.name,
        displayName: character.displayName ?? character.name,
        buff: companionBuff,
        role: expeditionRole,
      });
    }

    newTeam = [...hirelings, ...companions];

    // Guarantee at least one teammate so the team is never empty. Companions
    // alone are still a valid team, so only re-roll if both hirelings and
    // companions produced nothing.
    if (newTeam.length === 0) {
      newTeam = generateHirelingTeam();
    }

    setTeam(newTeam);
    onTeamDisplay(newTeam);
  }, [rngKey]);

  useEffect(() => {
    if (!team.length) return;

    const membersNodes: ReactNode[] = team.map((member, i) => {
      // Members can come from two sources: the player's companions (looked up
      // in the character map) and the random hireling pool (expeditionMembers).
      // The companion is the in-game character; the hireling is a generic
      // helper generated for the expedition team. The companion joins as a
      // retainer alongside the hired team, so its card is rendered with a
      // distinct border and a "Companion" label.
      const chosenMemberData =
        characterMap[member.name] ??
        expeditionMembers.find((e) => e.name === member.name) ??
        expeditionMembers[0];
      if (!member.buff) {
        return null;
      }
      const isCompanion = isCompanionTeamMember(member, charactersData);
      const borderColor = isCompanion ? '#7ec0ee' : '#D3AF37';
      return (
        <Box
          key={i}
          style={{
            border: `1px solid ${borderColor}`,
          }}
          sx={{
            display: "flex",
            flexDirection: "row",
            p: "10px",
            mt: "5px",
            ml: "5px",
            mr: "5px",
            mb: "15px",
            borderRadius: '16px',
            alignItems: 'center'
          }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: "140%",
                    mb: '5px'
                  }}>
                  {parseTooltipLine(
                    t(`<loc>{role}</loc>: {description}`, {
                      role: t(rolesToName[member.role.role], {}, 'roles'),
                      description: roleDescription[member.role.role],
                    }),
                  )}
                </Typography>
                <Divider />
                <Typography
                  sx={{
                    fontSize: "140%",
                    mt: '5px'
                  }}>
                  {parseTooltipLine(
                    t(`{roleEffect}`, {
                      roleEffect: describeRoleEffects(member.role),
                    }),
                  )}
                </Typography>
                {member.role.role === 'healer' && (
                  <BuffTooltip
                    buff={{
                      ...vitalSurgeBuffs[member.role.rarity],
                      stacks: vitalSurgeDurationDays(1),
                    }}
                    entity={getPlayerCombatEntity()}
                  />
                )}
                <BuffTooltip
                  buff={{ ...member.buff! }}
                  entity={getPlayerCombatEntity()}
                />
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                display: "flex",
                flexBasis: 0,
                flexGrow: 1
              }}>
              <Box
                component="img"
                src={chosenMemberData.portrait}
                style={{
                  border: `1px solid ${borderColor}`,
                }}
                sx={{
                  display: "flex",
                  height: "80px",
                  width: "80px",
                  alignSelf: "start",
                  borderRadius: '80px'
                }} />
              <Box
                sx={{
                  display: "flex",
                  flexBasis: 0,
                  flexGrow: 1,
                  flexDirection: "column"
                }}>
                <Box
                  sx={{
                    display: "flex",
                    flexBasis: 0,
                    flexGrow: 1,
                    alignSelf: "end",
                    mb: "5px"
                  }}>
                  <Typography
                    sx={{
                      fontSize: "130%",
                      p: '2px'
                    }}>
                    {parseTooltipLine(
                      t(`<loc>{role}</loc> <b><{rarityName}>({rarity})</{rarityName}></b>`, {
                        role: t(rolesToName[member.role.role], {}, 'roles'),
                        rarityName: member.role.rarity,
                        rarity: rarityToTier[member.role.rarity],
                      }),
                    )}
                  </Typography>
                </Box>
                <Box
                  style={{
                    border: `1px solid ${borderColor}`,
                  }}
                  sx={{
                    display: "flex",
                    flexBasis: 0,
                    flexGrow: 1,
                    pl: "10px",
                    borderRadius: '16px'
                  }}>
                  <Typography
                    sx={{
                      fontSize: "120%",
                      p: '2px'
                    }}>
                    {t('{name}', { name: member.displayName ?? member.name })}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </GameTooltip>
        </Box>
      );
    });

    setTeamMembers(membersNodes);
  }, [team]);

  return <>{teamMembers}</>;
};
