import { Box, Divider, Typography } from '@mui/material';
import { BreakthroughState, Buff, PlayerEntity, rarityToTier } from '../../types';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { ExpeditionTeam, roleDescription, rolesToName } from '../../types/expedition';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { describeRoleEffects } from '../../components/tooltip/describeRoleEffects';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { expeditionMembers } from '../../data/characters/expeditionMembers';
import { characterMap } from '../../data/characters/characters';

interface BuffDisplayProps {
  buffs: Buff[];
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  team: ExpeditionTeam;
}

export const BuffAndRoleDisplay: React.FC<BuffDisplayProps> = ({
  buffs,
  team,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  return (
    // Wrap the per-member cards in their own flex container so a team
    // larger than the dialog's per-row width can wrap onto a second row
    // instead of overflowing the centered dialog. Both call sites
    // (ExpeditionTeamsDisplay's self-lead dialog and ExpeditionTeamBox's
    // group-join dialog) feed this component into a parent that centers
    // its single child, so the wrapper below is the element that actually
    // lays the team out.
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        rowGap: '8px',
        columnGap: '4px',
      }}
    >
      {buffs.map((buff, index) => {
        // Team members can be the player's own companions (looked up in
        // characterMap) or a generic hireling from expeditionMembers.
        const chosenMemberData =
          characterMap[team[index].name] ??
          expeditionMembers.find((e) => e.name === team[index].name) ??
          expeditionMembers[0];
        return (
          <Box
            key={`${buff.name}-${index}`}
            sx={{
              display: 'flex',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: '140%',
                      mb: '5px',
                    }}
                  >
                    {parseTooltipLine(
                      t(`<loc>{role}</loc>: {description}`, {
                        role: t(rolesToName[team[index].role.role], {}, 'roles'),
                        description: roleDescription[team[index].role.role],
                      }),
                    )}
                  </Typography>
                  <Divider />
                  <Typography
                    sx={{
                      fontSize: '140%',
                      mt: '5px',
                    }}
                  >
                    {parseTooltipLine(
                      t(`{roleEffect}`, { roleEffect: describeRoleEffects(team[index].role) }),
                    )}
                  </Typography>
                  <BuffTooltip
                    buff={{ ...team[index].buff! }}
                    entity={getPlayerCombatEntity()}
                  />
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexBasis: 0,
                  flexGrow: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexBasis: 0,
                    flexGrow: 1,
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexBasis: 0,
                      flexGrow: 1,
                      alignSelf: 'center',
                      mb: '5px',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '100%',
                        p: '2px',
                      }}
                    >
                      {parseTooltipLine(
                        t(`<loc>{role}</loc> <b><{rarityName}>({rarity})</{rarityName}></b>`, {
                          role: t(rolesToName[team[index].role.role], {}, 'roles'),
                          rarityName: team[index].role.rarity,
                          rarity: rarityToTier[team[index].role.rarity],
                        }),
                      )}
                    </Typography>
                  </Box>
                  <Box
                    component="img"
                    src={chosenMemberData.portrait}
                    sx={{
                      display: 'flex',
                      height: '80px',
                      width: '80px',
                      alignSelf: 'center',
                      borderRadius: '80px',
                      border: '1px solid #D3AF37',
                    }}
                  />
                </Box>
              </Box>
            </GameTooltip>
          </Box>
        );
      })}
    </Box>
  );
};
