import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Divider, Typography } from '@mui/material';
import {
  Buff,
  ExpeditionBuilding,
  GameLocation,
  EventStep,
  TechniqueElement,
  techniqueElements,
} from '../../types';
import { GameButton } from '../../components/mui/GameButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import React, { useEffect, useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { expeditionBaseCost, ExpeditionTeam } from '../../types/expedition';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { initExpedition } from '../../store/slices/expeditionSlice';
import { TeamMembersDisplay } from './TeamMembersDisplay';
import { Diamond } from '@mui/icons-material';
import { removeMoney } from '../../store/slices/inventorySlice';
import { getNumericReward } from '../../util/getNumericReward';
import { startEvent } from '../../store/slices/event/eventSlice';
import { entranceTile } from '../../data/locations/expeditions/universalTiles';
import { breakPartyMember } from '../../store/slices/charactersSlice';
import { getActivePartyMembers } from '../../util/isCharacterInParty';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import { isCompanionTeamMember } from '../../util/isCompanionTeamMember';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import {
  enterExpeditionButton,
  exitTeamDialog,
  expeditionCost,
  joinGroup,
  lootSharePercent,
  teamBoons,
} from '../../data/tutorial/tutorialIds';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { BuffAndRoleDisplay } from './BuffAndRoleDisplay';
import { formatNumber } from '../../util/formatNumber';
import { locationMap } from '../../data/locations/locations';
import { isExpeditionCostContributor } from '../../util/isExpeditionCostContributor';
import { taiKongExpeditionToken } from '../../data/items/tokens/taiKongExpeditionToken';
import { taiKongExpeditionName } from '../../data/locations/locationNames';
import { heavenlySwordDiscipleMale4 } from '../../data/characters/heavenlySword/heavenlySwordDiscipleMale4';

export const ExpeditionTeamBox: React.FC<{
  setExpeditionTeam;
  expeditionName: string;
  rngKey: number;
  index: number;
}> = ({ setExpeditionTeam, expeditionName, rngKey, index }) => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const charactersData = useSelector((state: RootState) => state.characters);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const locationData = useSelector((state: RootState) => state.location);
  const calendar = useSelector((state: RootState) => state.calendar);
  const activeGameEvent = useSelector((state: RootState) => state.gameEvent.gameEvent);
  const [enterExpedition, enterConfirmation] = useState<boolean>(false);
  const [currentTeam, setCurrentTeam] = useState<ExpeditionTeam | null>(null);
  const [chosenAffinity, setChosenAffinity] = useState<Exclude<TechniqueElement, 'none'>>('blood');

  const location: GameLocation = locationMap[locationData.current];
  const locationExpedition = location.buildings?.find(
    (e) => e.kind === 'expedition',
  ) as ExpeditionBuilding;
  const companionProgression = getPlayerCompanionProgression(player, breakthrough);
  const party = getActivePartyMembers(charactersData, companionProgression.capacity);

  const handleTeamDisplay = (displayedTeam: ExpeditionTeam) => {
    setCurrentTeam(displayedTeam);
  };
  const partyMembersNotInTeam = currentTeam
    ? party.filter((e) => !currentTeam.some((member) => member.name === e.character))
    : party;

  const teamBuffs: Buff[] = [];
  let lootShare = 0;
  let cost = getNumericReward(expeditionBaseCost, locationExpedition.realm, 'Late');
  currentTeam?.forEach((e) => (e.buff ? teamBuffs.push(e.buff) : undefined));
  if (currentTeam) {
    // Companions ride along as the player's retainers: they bring buffs and
    // their declared role to the expedition, but they are not part of the
    // hired team and do not take a share of the loot. Loot share is therefore
    // calculated from the hireling count only. Cost is split across party
    // members who contribute to expedition fees.
    const contributingMembers = currentTeam.filter(isExpeditionCostContributor);
    const hirelingCount = contributingMembers.filter(
      (member) => !isCompanionTeamMember(member, charactersData),
    ).length;
    lootShare = Math.round(100 / (hirelingCount + 2));
    // When no hirelings are present, fall back to the self-lead formula
    // so the same composition is priced identically on both paths.
    cost =
      hirelingCount === 0
        ? Math.round(cost / (contributingMembers.length + 1))
        : Math.round(cost / 2 / contributingMembers.length);
  }

  const disabledCost = inventory.money < cost;
  const disabledHealth = player.hp <= 1;
  const tokenReward = expeditionName === taiKongExpeditionName ? 9 : 0;
  const tokenRewardDisplay = tokenReward > 0 && (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, my: 1 }}>
      <img src={taiKongExpeditionToken.icon} alt="" style={{ width: 24, height: 24 }} />
      <Typography sx={{ color: 'gold', textAlign: 'center' }}>
        {t('You gain {num} {item}', {
          num: tokenReward,
          item: t(taiKongExpeditionToken.name),
        })}
      </Typography>
    </Box>
  );

  useEffect(() => {
    const affinityPicker = (affinities: readonly Exclude<TechniqueElement, 'none'>[]) => {
      const values = affinities as Exclude<TechniqueElement, 'none'>[];
      const weights = [17, 17, 17, 17, 17, 17];
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

      let random = Math.random() * totalWeight;

      for (let i = 0; i < values.length; i++) {
        random -= weights[i];

        if (random <= 0) {
          return values[i] as Exclude<TechniqueElement, 'none'>;
        }
      }

      return values[0] as Exclude<TechniqueElement, 'none'>;
    };

    setChosenAffinity(affinityPicker(techniqueElements.filter((e) => e !== 'none')));
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexBasis: 0,
        flexGrow: 1,
        maxHeight: '100%',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            m: '5px',
            ml: '25px',
          }}
        >
          <Typography
            sx={{
              fontSize: '140%',
            }}
          >
            {'Party Members'}
          </Typography>
        </Box>
      </Box>
      <Divider></Divider>
      <Box
        sx={{
          display: 'flex',
          m: '15px',
          flexBasis: 0,
          flexGrow: 1,
          flexShrink: 1,
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        <TeamMembersDisplay
          onTeamDisplay={handleTeamDisplay}
          rngKey={rngKey}
          chosenAffinity={chosenAffinity}
          realm={locationExpedition.realm}
        />
      </Box>
      <Box
        sx={{
          flexBasis: 0,
          display: 'flex',
          justifyContent: 'end',
          flexDirection: 'column',
        }}
      >
        {tokenRewardDisplay}
        <TutorialWrapper elementId={joinGroup} enabled={index === 0}>
          <GameButton
            onClick={() => {
              playSfx('ChangeTab');
              enterConfirmation(true);
              dispatch(advanceTutorial(joinGroup));
            }}
          >
            <Typography
              sx={{
                fontSize: '140%',
              }}
            >
              {t('Join Group')}
            </Typography>
          </GameButton>
        </TutorialWrapper>
      </Box>
      {enterExpedition && (
        <TutorialWrapper elementId={exitTeamDialog}>
          <GameDialog
            id={tutorialContexts.expeditionTeam}
            width="md"
            height="70vh"
            title={expeditionName}
            showBackdrop
            onClose={() => {
              enterConfirmation(false);
              dispatch(advanceTutorial(exitTeamDialog));
            }}
          >
            <Box
              sx={{
                pt: '40px',
                pl: '15px',
                pr: '15px',
                flexBasis: 0,
                flexGrow: 1,
                minHeight: 0,
                display: 'flex',
                justifyContent: 'center',
                flexDirection: 'column',
                overflowY: 'auto',
              }}
            >
              <Box
                sx={{
                  mb: '5px',
                  flexBasis: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '180%',
                    textAlign: 'center',
                    mb: '10px',
                  }}
                >
                  {t('Enter with this group?')}
                </Typography>
                <Divider />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  alignSelf: 'center',
                }}
              >
                {currentTeam && (
                  <>
                    <TutorialWrapper elementId={lootSharePercent}>
                      <Typography
                        sx={{
                          color: 'gold',
                          fontSize: '200%',
                          textAlign: 'center',
                        }}
                      >
                        {t('Your Loot Share: {amount}%', {
                          amount:
                            100 -
                            lootShare *
                              currentTeam.filter(
                                (member) => !isCompanionTeamMember(member, charactersData),
                              ).length,
                        })}
                      </Typography>
                    </TutorialWrapper>
                  </>
                )}
              </Box>
              <TutorialWrapper elementId={teamBoons}>
                <Box
                  sx={{
                    display: 'flex',
                    flexBasis: 0,
                    flexGrow: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: '10px',
                  }}
                >
                  <BuffAndRoleDisplay
                    buffs={teamBuffs}
                    team={currentTeam!}
                    player={player}
                    breakthrough={breakthrough}
                  ></BuffAndRoleDisplay>
                </Box>
              </TutorialWrapper>

              <TutorialWrapper elementId={expeditionCost}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: '10px',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '180%',
                      mr: '5px',
                    }}
                  >
                    {t('Cost: ')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '180%',
                      mr: '5px',
                      color: 'gold',
                    }}
                  >
                    {formatNumber(cost)}
                  </Typography>
                  <Diamond sx={{ color: 'gold' }} />
                </Box>
              </TutorialWrapper>

              {tokenRewardDisplay}

              <Box
                sx={{
                  pt: '20px',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <TutorialWrapper elementId={enterExpeditionButton}>
                  <GameButton
                    keybinding="Enter"
                    onClick={() => {
                      // Bail before the fee is taken and the party is broken if
                      // an event is already running, otherwise the expedition
                      // intro is dropped but the cost is paid.
                      if (activeGameEvent) {
                        return;
                      }
                      dispatch(removeMoney(cost));
                      // Party members who joined the expedition team are coming
                      // along, so they should not be broken out of the party.
                      // Only the members who stayed behind (e.g. companions
                      // without an expeditionRole) need a follow cooldown.
                      // Use breakPartyMember so each specific member is
                      // removed rather than just the first N members of the
                      // party (which is what the previous breakParty loop did).
                      for (const member of partyMembersNotInTeam) {
                        dispatch(breakPartyMember(member.character, 3));
                      }
                      dispatch(
                        initExpedition({
                          team: currentTeam!,
                          name: expeditionName,
                          playerShare:
                            100 -
                            lootShare *
                              currentTeam!.filter(
                                (member) => !isCompanionTeamMember(member, charactersData),
                              ).length,
                          startDate: {
                            year: calendar.year,
                            month: calendar.month,
                            day: calendar.day,
                          },
                        }),
                      );
                      const tokenRewardSteps: EventStep[] = [];
                      if (tokenReward > 0) {
                        tokenRewardSteps.push(
                          {
                            kind: 'speech',
                            character: heavenlySwordDiscipleMale4.name,
                            text: `The disciple at the portal glances from you to the waiting group. "Going in together?" At your nod, he counts nine tokens into your palm. "Good. Look after each other in there."`,
                          },
                          {
                            kind: 'addItem',
                            item: { name: taiKongExpeditionToken.name },
                            amount: String(tokenReward),
                          },
                        );
                      }
                      dispatch(
                        startEvent({
                          player: player,
                          gameEvent: {
                            location: locationData.current,
                            steps: [
                              ...tokenRewardSteps,
                              {
                                kind: 'text',
                                text: tokenReward > 0
                                  ? 'You put the tokens away and follow your group through the portal. Light floods your vision as the array drags you sideways, wrenching your stomach. Your feet hit stone, and you stumble forward before finding your footing.'
                                  : `You step forth into the portal which immediately innundates you with flashing lights of all colors. A stomach flipping sensation continues to pull you to and fro before depositing you in a wasteland flatland.`,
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
                      enterConfirmation(false);
                    }}
                    disabled={disabledCost || disabledHealth}
                  >
                    <Typography sx={{ fontSize: '140%', mr: '5px' }}>
                      {disabledHealth
                        ? t('Injured')
                        : disabledCost
                          ? t('Insufficient Spirit Stones')
                          : t('Confirm')}
                    </Typography>
                  </GameButton>
                </TutorialWrapper>
              </Box>
              {partyMembersNotInTeam.length > 0 && (
                <Typography sx={{ color: 'red', alignSelf: 'center', mt: '5px' }}>
                  {t('This will dismiss some of your companions!')}
                </Typography>
              )}
            </Box>
          </GameDialog>
        </TutorialWrapper>
      )}
    </Box>
  );
};
