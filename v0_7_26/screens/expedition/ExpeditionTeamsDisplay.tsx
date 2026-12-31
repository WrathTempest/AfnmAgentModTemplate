import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Divider, Typography } from '@mui/material';
import { t, tr } from '../../util/translation';
import { Fragment, useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameButton } from '../../components/mui/GameButton';
import { Buff, ExpeditionBuilding, GameLocation } from '../../types';
import { locationMap } from '../../data/locations/locations';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { initExpedition } from '../../store/slices/expeditionSlice';
import { ExpeditionTeamDisplay } from './ExpeditionTeamDisplay';
import { expeditionBaseCost, ExpeditionTeam, MemberRole, TeamMember } from '../../types/expedition';
import { Diamond } from '@mui/icons-material';
import { removeMoney } from '../../store/slices/inventorySlice';
import { getNumericReward } from '../../util/getNumericReward';
import { startEvent } from '../../store/slices/event/eventSlice';
import { entranceTile } from '../../data/locations/expeditions/universalTiles';
import { breakParty, breakPartyMember } from '../../store/slices/charactersSlice';
import { getActivePartyMembers, getAllPartyMembers } from '../../util/isCharacterInParty';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { joinSolo, soloCost } from '../../data/tutorial/tutorialIds';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { formatNumber } from '../../util/formatNumber';
import { characterMap } from '../../data/characters/characters';
import { getExpeditionRoleForFollow } from '../../util/getExpeditionRoleForFollow';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import { isExpeditionCostContributor } from '../../util/isExpeditionCostContributor';
import { BuffAndRoleDisplay } from './BuffAndRoleDisplay';

export const ExpeditionTeamsDisplay: React.FC<{ setExpeditionTeam }> = ({ setExpeditionTeam }) => {
  const [enterSolo, soloConfirmation] = useState<boolean>(false);
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const locationData = useSelector((state: RootState) => state.location);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const charactersData = useSelector((state: RootState) => state.characters);
  const calendar = useSelector((state: RootState) => state.calendar);
  const activeGameEvent = useSelector((state: RootState) => state.gameEvent.gameEvent);

  const location: GameLocation = locationMap[locationData.current];
  const locationExpedition = location.buildings?.find(
    (e) => e.kind === 'expedition',
  ) as ExpeditionBuilding;
  const expeditionName = locationExpedition.name;
  const teamCount = (location.buildings?.find((e) => e.kind === 'expedition') as ExpeditionBuilding)
    ?.teamCount;

  const cost = getNumericReward(expeditionBaseCost, locationExpedition.realm, 'Late');
  const disabledCost = inventory.money < cost;
  const disabledHealth = player.hp <= 1;

  const companionProgression = getPlayerCompanionProgression(player, breakthrough);
  const fullParty = getActivePartyMembers(charactersData, companionProgression.capacity);
  const eligibleParty = fullParty
    .map((member) => {
      const character = characterMap[member.character];
      if (!character) return undefined;
      const expeditionRole = getExpeditionRoleForFollow(character, charactersData);
      if (!expeditionRole) return undefined;
      return { character, expeditionRole };
    })
    .filter(
      (entry): entry is { character: (typeof characterMap)[string]; expeditionRole: MemberRole } =>
        entry !== undefined,
    );

  const companions: ExpeditionTeam = [];
  for (const { character, expeditionRole } of eligibleParty) {
    const currentRelDef = getCurrentRelDef(character, charactersData);
    const followBuff = currentRelDef?.followCharacter?.buff;
    const companionBuff: TeamMember['buff'] = {
      name: character.name + ' Companion',
      displayName: tr("{name}'s Support", { name: character.displayName ?? character.name }),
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

  const teamBuffs: Buff[] = [];
  companions.forEach((e) => (e.buff ? teamBuffs.push(e.buff) : undefined));

  // Cost for the 'self lead with team' option is split among the player and
  // companions who contribute to expedition fees. This must match the value
  // displayed and charged in the team-side button below.
  const contributingCompanions = companions.filter(isExpeditionCostContributor);
  const teamCost = cost / (contributingCompanions.length + 1);
  const disabledTeamCost = inventory.money < teamCost;

  const partyMembersNotInTeam = companions
    ? fullParty.filter((e) => !companions.some((member) => member.name === e.character))
    : fullParty;

  return (
    <GameDialog
      id={tutorialContexts.expeditionTeams}
      title="Expedition Groups"
      showBackdrop
      onClose={() => setExpeditionTeam(false)}
    >
      <Box
        sx={{
          display: "flex",
          flexBasis: 0,
          flexGrow: 1,
          flexDirection: "column"
        }}>
        <ExpeditionTeamDisplay
          setExpeditionTeam={setExpeditionTeam}
          teamCount={teamCount}
          expeditionName={expeditionName}
        />
        <Box
          sx={{
            pb: "20px",
            pl: "15px",
            pr: "15px",
            display: "flex",
            flexBasis: 0,
            justifyContent: "end"
          }}>
          <TutorialWrapper elementId={joinSolo}>
            <GameButton
              onClick={() => {
                playSfx('ChangeTab');
                soloConfirmation(true);
                dispatch(advanceTutorial(joinSolo));
              }}
              sx={{ alignSelf: 'center' }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <Typography sx={{
                fontSize: "120%"
              }}>{t('Self Lead')}</Typography>
            </GameButton>
          </TutorialWrapper>
        </Box>
        {enterSolo && (
          <GameDialog
            id={tutorialContexts.expeditionSolo}
            width="md"
            height="min(600px, 80vh)"
            title="Self Lead Expedition"
            showBackdrop
            onClose={() => soloConfirmation(false)}
          >
            <Box
              sx={{
                position: "relative",
                flexGrow: 1,
                minHeight: 0,
                overflow: "auto"
              }}>
              <Box
                sx={{
                  display: "flex",
                  minHeight: "100%",
                  flexDirection: "row"
                }}>
                {companions.length > 0 && (
                  <Fragment>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: 'center',
                        flexBasis: 0,
                        flexGrow: 1,
                        minWidth: 0
                      }}>
                      <Box
                        sx={{
                          pr: 3,
                          display: "flex",
                          justifyContent: "center",
                          flexDirection: "column"
                        }}>
                        <Box
                          sx={{
                            mt: 5,
                            display: "flex",
                            justifyContent: "center",
                            flexDirection: "column"
                          }}>
                          <Typography
                            sx={{
                              fontSize: "180%",
                              textAlign: "center"
                            }}>
                            {t('Enter {expeditionName} with your team?', {
                              expeditionName: expeditionName,
                            })}
                          </Typography>
                          <Divider />
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            pb: 5,
                            flexGrow: 1,
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                          <BuffAndRoleDisplay
                            buffs={teamBuffs}
                            team={companions}
                            player={player}
                            breakthrough={breakthrough}
                          ></BuffAndRoleDisplay>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center"
                          }}>
                          <Typography sx={{
                            fontSize: "180%"
                          }}>{t('Cost: ')}</Typography>
                          <Typography
                            sx={{
                              fontSize: "180%",
                              mr: '5px',
                              color: 'gold'
                            }}>
                            {formatNumber(teamCost)}
                          </Typography>
                          <Diamond sx={{ color: 'gold' }} />
                        </Box>

                        <Box
                          sx={{
                            pt: "10px",
                            flexBasis: 0,
                            display: "flex",
                            justifyContent: "center"
                          }}>
                          <GameButton
                            keybinding="Enter"
                            onClick={() => {
                              // Bail before the fee is taken and the party is broken
                              // if an event is already running, otherwise the
                              // expedition intro is dropped but the cost is paid.
                              if (activeGameEvent) {
                                return;
                              }
                              dispatch(removeMoney(teamCost));
                              for (const member of partyMembersNotInTeam) {
                                dispatch(breakPartyMember(member.character, 3));
                              }
                              dispatch(
                                initExpedition({
                                  team: companions,
                                  name: expeditionName,
                                  playerShare: 100,
                                  startDate: {
                                    year: calendar.year,
                                    month: calendar.month,
                                    day: calendar.day,
                                  },
                                }),
                              );
                              dispatch(
                                startEvent({
                                  player: player,
                                  gameEvent: {
                                    location: locationData.current,
                                    steps: [
                                      {
                                        kind: 'text',
                                        text: `You step forth into the portal which immediately innundates you with flashing lights of all colors. A stomach flipping sensation continues to pull you to and fro before depositing you in a wasteland flatland.`,
                                      },
                                      {
                                        kind: 'location',
                                        location: expeditionName,
                                      },
                                      ...entranceTile.intro,
                                    ],
                                  },
                                }),
                              );

                              playSfx('Confirm');
                              setExpeditionTeam(false);
                              soloConfirmation(false);
                            }}
                            disabled={disabledTeamCost || disabledHealth}
                          >
                            <Typography sx={{
                              fontSize: "140%"
                            }}>
                              {disabledHealth
                                ? t('Injured')
                                : disabledTeamCost
                                  ? t('Insufficient Spirit Stones')
                                  : t('Confirm')}
                            </Typography>
                          </GameButton>
                        </Box>
                        {partyMembersNotInTeam.length > 0 && (
                          <Typography sx={{ color: 'red', alignSelf: 'center', mt: '5px' }}>
                            {t('This will dismiss some of your companions!')}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    <Divider orientation="vertical" flexItem />
                  </Fragment>
                )}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: 'center',
                    flexBasis: 0,
                    flexGrow: 1,
                    minWidth: 0
                  }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      flexDirection: "column"
                    }}>
                    <Box
                      sx={{
                        mt: 5,
                        pl: 3,
                        display: "flex",
                        justifyContent: "center",
                        flexDirection: "column"
                      }}>
                      <Typography
                        sx={{
                          fontSize: "180%",
                          textAlign: "center"
                        }}>
                        {t('Enter {expeditionName} without a group?', {
                          expeditionName: expeditionName,
                        })}
                      </Typography>
                      <Divider />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexGrow: 1
                      }}></Box>
                    <TutorialWrapper elementId={soloCost}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center"
                        }}>
                        <Typography sx={{
                          fontSize: "180%"
                        }}>{t('Cost: ')}</Typography>
                        <Typography
                          sx={{
                            fontSize: "180%",
                            mr: '5px',
                            color: 'gold'
                          }}>
                          {formatNumber(cost)}
                        </Typography>
                        <Diamond sx={{ color: 'gold' }} />
                      </Box>
                    </TutorialWrapper>

                    <Box
                      sx={{
                        pt: "10px",
                        flexBasis: 0,
                        display: "flex",
                        justifyContent: "center"
                      }}>
                      <GameButton
                        keybinding="Enter"
                        onClick={() => {
                          // Bail before the fee is taken and the party is broken
                          // if an event is already running, otherwise the
                          // expedition intro is dropped but the cost is paid.
                          if (activeGameEvent) {
                            return;
                          }
                          dispatch(removeMoney(cost));
                          const partyMemberCount = getAllPartyMembers(charactersData).length;
                          if (partyMemberCount > 0) {
                            for (let i = 0; i < partyMemberCount; i++) {
                              dispatch(breakParty(3));
                            }
                          }
                          dispatch(
                            initExpedition({
                              team: [],
                              name: expeditionName,
                              playerShare: 100,
                              startDate: {
                                year: calendar.year,
                                month: calendar.month,
                                day: calendar.day,
                              },
                            }),
                          );
                          dispatch(
                            startEvent({
                              player: player,
                              gameEvent: {
                                location: locationData.current,
                                steps: [
                                  {
                                    kind: 'text',
                                    text: `You step forth into the portal which immediately innundates you with flashing lights of all colors. A stomach flipping sensation continues to pull you to and fro before depositing you in a wasteland flatland.`,
                                  },
                                  {
                                    kind: 'location',
                                    location: expeditionName,
                                  },
                                  ...entranceTile.intro,
                                ],
                              },
                            }),
                          );

                          playSfx('Confirm');
                          setExpeditionTeam(false);
                          soloConfirmation(false);
                        }}
                        disabled={disabledCost || disabledHealth}
                      >
                        <Typography sx={{
                          fontSize: "140%"
                        }}>
                          {disabledHealth
                            ? t('Injured')
                            : disabledCost
                              ? t('Insufficient Spirit Stones')
                              : t('Confirm')}
                        </Typography>
                      </GameButton>
                    </Box>
                    {eligibleParty.length > 0 && (
                      <Typography sx={{ color: 'red', alignSelf: 'center', mt: '5px' }}>
                        {t('This will dissolve your current party!')}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
          </GameDialog>
        )}
      </Box>
    </GameDialog>
  );
};
