import { Provider, useStore } from 'react-redux';
import { extractTooltipText } from '../../tooltip/tooltipSearchText';
import React, { useCallback, useContext, useState } from 'react';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { setSelectedCharacter } from '../../../store/slices/selectedCharacterSlice';
import { Character, isGeneratedSectCharacter } from '../../../types/character';
import { useGameFlags } from '../../hooks/useGameFlags';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { getCharacterRelationship } from '../../../util/getCharacterRelationship';
import { getCurrentRelDef, hasRelationshipProgression } from '../../../util/getRelationshipArray';
import { GameDialog } from '../GameDialog';
import { ArcLayout } from '../../mui/ArcLayout';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { PlayerEntitiesContext } from '../../contexts/playerEntities/createPlayerEntitiesContext';

import { CharacterInteraction } from './types';
import { addEnemyInteractions } from './addEnemyInteractions';
import { addTalkInteraction } from './addTalkInteraction';
import { addShopInteraction } from './addShopInteraction';
import { addCraftInteraction } from './addCraftInteraction';
import { addSparInteraction } from './addSparInteraction';
import { addFollowRelationshipCharacterInteraction } from './addFollowRelationshipCharacterInteraction';
import { addEndFollowCharacterInteraction } from './addEndFollowCharacterInteraction';
import { addGiftInteraction } from './addGiftInteraction';
import { addChallengeInteraction } from './addChallengeInteraction';
import { addPatrolInteraction } from './addPatrolInteraction';
import { addCustomInteraction } from './addCustomInteraction';
import { addRelationshipProgressionInteraction } from './addRelationshipProgressionInteraction';
import { addAidBreakthroughInteraction } from './addAidBreakthroughInteraction';
import { addDualCultivationInteraction } from './addDualCultivationInteraction';
import { LeavePartyConfirmDialog } from './LeavePartyConfirmDialog';
import { ReplacePartyMemberDialog } from './ReplacePartyMemberDialog';

import { RelationshipDisplay } from './RelationshipDisplay';
import { ApprovalHearts } from './ApprovalHearts';
import { CharacterPortrait } from './CharacterPortrait';
import { CharacterInfoPanel } from './CharacterInfoPanel';
import { useInteractionCreator } from './useInteractionCreator';
import { getApprovalTooltip } from './approvalUtils';
import { addTradeInteraction } from './addTradeInteraction';
import { addManifestationInteractions } from './addManifestationInteractions';
import { MANIFESTATION_CHARACTER_NAME } from '../../../util/buildManifestationCharacter';
import { setSectWorldSparCooldown } from '../../../store/slices/sectSlice';
import { getGeneratedSectCharacterStateByName } from '../../../util/sectWorldCharacters';
import { isCharacterInParty } from '../../../util/isCharacterInParty';
import { z } from 'zod';
import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../../mcp/gameFlows';

interface SelectedCharacterDialogProps {
  selected: Character;
  location: string;
  canInteract?: boolean;
  performInteraction?: (interaction: () => void) => void;
}

export const SelectedCharacterDialog: React.FC<SelectedCharacterDialogProps> = ({
  selected,
  location,
  canInteract = true,
  performInteraction,
}) => {
  'use no memo';

  // Interaction helpers mutate the list, so it must be rebuilt on every render.
  const dispatch = useDispatch<AppDispatch>();
  const store = useStore<RootState>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();
  const { sexuality } = useContext(GameSettings);
  const entities = useContext(PlayerEntitiesContext);

  const gameData = useSelector((state: RootState) => state.gameData);
  const player = useSelector((state: RootState) => state.player.player);
  const charactersData = useSelector((state: RootState) => state.characters);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const quests = useSelector((state: RootState) => state.quests.quests);
  const sect = useSelector((state: RootState) => state.sect);

  // Pending "dissolve team" confirmation. When set, the LeavePartyConfirmDialog
  // is shown and the dissolve action runs only if the player confirms.
  const [pendingLeave, setPendingLeave] = useState<{
    character: Character;
    cooldownMonths: number;
    action: () => void;
  } | null>(null);

  const requestConfirmLeave = useCallback(
    (character: Character, cooldownMonths: number, action: () => void) => {
      setPendingLeave({ character, cooldownMonths, action });
    },
    [],
  );

  // Pending "make room in the party" choice. When set, the
  // ReplacePartyMemberDialog asks which current member to dismiss before the
  // newcomer is slotted in.
  const [pendingReplace, setPendingReplace] = useState<{
    candidates: string[];
    onPick: (characterName: string) => void;
  } | null>(null);

  const interactions: CharacterInteraction[] = [];
  const { createInteraction } = useInteractionCreator(interactions);

  const getAvailableInteractions = () =>
    interactions.map((interaction) => {
      const disabled = interaction.disabled || !canInteract;
      return {
        ...interaction,
        disabled,
        onClick: () => {
          if (disabled) return;
          const startInteraction = interaction.onClick;
          if (performInteraction) {
            performInteraction(startInteraction);
          } else {
            startInteraction();
          }
        },
      };
    });

  if (!selected) {
    return null;
  }

  // Synthetic manifestation character: skip the relationship/approval/etc
  // machinery (no characterData entry, no relationship definitions) and
  // render a stripped-down dialog with manifestation-only interactions.
  if (selected.name === MANIFESTATION_CHARACTER_NAME) {
    const manifestation = breakthrough.lifeFlourishing?.manifestation;
    if (!manifestation) {
      return null;
    }
    addManifestationInteractions(manifestation, interactions, dispatch, playSfx);
    const availableInteractions = getAvailableInteractions();
    return (
      <GameDialog
        id="selected-character"
        showBackdrop
        onClose={() => dispatch(setSelectedCharacter(undefined))}
        width="lg"
        height="70vh"
        removePad
      >
        <GameFlowBinding
          flow={() =>
            defineGameFlow(z.object({ interaction: z.string() }).strict(), {
              name: 'character_interaction',
              description:
                'Search and perform a currently available interaction with this character. Normal event and party-replacement choices remain separate.',
              priority: 0,
              state: { character: selected.name, location },
              options: availableInteractions.map((entry, index) => ({
                id: String(index),
                name: entry.name,
                disabled: entry.disabled,
                notify: entry.notify,
              })),
              optionDetails: (option) => {
                const entry = availableInteractions.find(
                  (_entry, index) => String(index) === option.id,
                );
                return entry
                  ? {
                      details: extractTooltipText(
                        <Provider store={store}>
                          <>{entry.tooltip}</>
                        </Provider>,
                      ),
                    }
                  : {};
              },
              plan: ({ interaction }) => {
                const index = Number(interaction);
                const entry =
                  Number.isInteger(index) && String(index) === interaction
                    ? availableInteractions[index]
                    : undefined;
                if (!entry || entry.disabled) throw new Error('Interaction unavailable.');
                return {
                  summary: { character: selected.name, interaction: entry.name },
                  commit: entry.onClick,
                };
              },
            })
          }
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexGrow: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignSelf: 'center',
              mt: '-50px',
              position: 'relative',
            }}
          >
            <CharacterPortrait selected={selected} />
            <CharacterInfoPanel selected={selected} def={selected.definitions[0]} />
            <ArcLayout
              radius={interactions.length < 3 ? 375 : 380}
              angleStart={205}
              arcLength={-50}
              sx={{ position: 'absolute', top: '400px', left: '50%' }}
            >
              {Array.from({ length: 5 }, (_, index) =>
                createInteraction(index, availableInteractions),
              )}
            </ArcLayout>
          </Box>
        </Box>
      </GameDialog>
    );
  }

  const generatedSectCharacter = isGeneratedSectCharacter(selected);
  const data = generatedSectCharacter
    ? getGeneratedSectCharacterStateByName(sect, selected.name)
    : charactersData.characterData[selected.name];
  if (!data || selected.definitions.length === 0) {
    return null;
  }
  const characterDefinition = selected.definitions[data.defIndex];
  const def =
    characterDefinition &&
    selected.followInteraction?.realmFollowsPlayer &&
    isCharacterInParty(selected.name, charactersData)
      ? {
          ...characterDefinition,
          realm: player.realm,
          realmProgress: player.realmProgress,
        }
      : characterDefinition;
  const relDef = getCurrentRelDef(selected, data);
  const canProgressRelationship = !!relDef && hasRelationshipProgression(selected, data, relDef);
  const followDef = selected.followInteraction;

  const relationship = getCharacterRelationship(def, relDef);

  if (def.kind === 'enemy') {
    addEnemyInteractions(
      def,
      data,
      interactions,
      selected,
      location,
      flags,
      player,
      dispatch,
      playSfx,
    );
  } else {
    addTalkInteraction(
      def,
      data,
      interactions,
      selected,
      location,
      flags,
      player,
      dispatch,
      playSfx,
      quests,
    );
    addShopInteraction(def, interactions, selected, location, flags, player, dispatch, playSfx);
    addTradeInteraction(
      def,
      data,
      interactions,
      selected,
      location,
      flags,
      player,
      dispatch,
      playSfx,
    );
    addCraftInteraction(def, interactions, selected, location, flags, player, dispatch, playSfx);
    addSparInteraction(
      def,
      data,
      interactions,
      selected,
      location,
      flags,
      player,
      dispatch,
      playSfx,
      generatedSectCharacter
        ? {
            learnStances: false,
            setCooldown: (cooldown) =>
              dispatch(setSectWorldSparCooldown({ discipleId: selected.discipleId, cooldown })),
          }
        : undefined,
    );

    if (relDef) {
      addFollowRelationshipCharacterInteraction(
        data,
        interactions,
        relDef,
        selected,
        location,
        player,
        charactersData,
        breakthrough,
        dispatch,
        playSfx,
        flags,
        (action) => requestConfirmLeave(selected, relDef.followCharacter?.cooldown ?? 0, action),
        (candidates, onPick) => setPendingReplace({ candidates, onPick }),
        entities,
      );
    } else if (followDef) {
      addEndFollowCharacterInteraction(
        interactions,
        followDef,
        selected,
        location,
        player,
        charactersData,
        dispatch,
        playSfx,
        (action) => requestConfirmLeave(selected, followDef.cooldown, action),
      );
    }

    if (def.kind === 'companion') {
      addGiftInteraction(
        def,
        data,
        interactions,
        selected,
        location,
        flags,
        player,
        inventoryItems,
        dispatch,
        playSfx,
      );
      addChallengeInteraction(
        def,
        data,
        interactions,
        selected,
        location,
        flags,
        player,
        dispatch,
        playSfx,
      );
      addPatrolInteraction(
        def,
        data,
        gameData,
        interactions,
        selected,
        location,
        flags,
        player,
        dispatch,
        playSfx,
      );
      addAidBreakthroughInteraction(
        def,
        data,
        interactions,
        selected,
        location,
        flags,
        player,
        dispatch,
        playSfx,
      );
    }

    if (def.customInteractions) {
      addCustomInteraction(
        def,
        data,
        interactions,
        selected,
        location,
        flags,
        player,
        dispatch,
        playSfx,
      );
    }

    if (relDef) {
      addRelationshipProgressionInteraction(
        relDef,
        data,
        interactions,
        selected,
        location,
        flags,
        player,
        dispatch,
        playSfx,
        charactersData,
        sexuality,
      );
      addDualCultivationInteraction(
        data,
        relDef,
        interactions,
        selected,
        location,
        player,
        dispatch,
        playSfx,
      );
    }
  }

  const approvalTooltip = () => getApprovalTooltip(selected, relDef, data);
  const availableInteractions = getAvailableInteractions();

  return (
    <>
      <GameDialog
        id="selected-character"
        showBackdrop
        onClose={() => dispatch(setSelectedCharacter(undefined))}
        width="lg"
        height="70vh"
        removePad
      >
        <GameFlowBinding
          flow={() =>
            defineGameFlow(z.object({ interaction: z.string() }).strict(), {
              name: 'character_interaction',
              description:
                'Search and perform a currently available interaction with this character. Normal event and party-replacement choices remain separate.',
              priority: 0,
              state: {
                character: selected.name,
                location,
                relationship,
                approval: data.approval,
                realm: def.realm,
                realmProgress: def.realmProgress,
              },
              options: availableInteractions.map((entry, index) => ({
                id: String(index),
                name: entry.name,
                disabled: entry.disabled,
                notify: entry.notify,
              })),
              optionDetails: (option) => {
                const entry = availableInteractions.find(
                  (_entry, index) => String(index) === option.id,
                );
                return entry
                  ? {
                      details: extractTooltipText(
                        <Provider store={store}>
                          <>{entry.tooltip}</>
                        </Provider>,
                      ),
                    }
                  : {};
              },
              plan: ({ interaction }) => {
                const index = Number(interaction);
                const entry =
                  Number.isInteger(index) && String(index) === interaction
                    ? availableInteractions[index]
                    : undefined;
                if (!entry || entry.disabled) throw new Error('Interaction unavailable.');
                return {
                  summary: { character: selected.name, interaction: entry.name },
                  commit: entry.onClick,
                };
              },
            })
          }
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexGrow: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignSelf: 'center',
              mt: '-50px',
              position: 'relative',
            }}
          >
            <RelationshipDisplay relDef={relDef} relationship={relationship} />

            {relDef && canProgressRelationship && (
              <ApprovalHearts
                selected={selected}
                relDef={relDef}
                data={data}
                getApprovalTooltip={approvalTooltip}
              />
            )}

            <CharacterPortrait selected={selected} />

            <CharacterInfoPanel selected={selected} def={def} />

            <ArcLayout
              radius={interactions.length < 3 ? 375 : 380}
              angleStart={205}
              arcLength={-50}
              sx={{ position: 'absolute', top: '400px', left: '50%' }}
            >
              {Array.from({ length: 5 }, (_, index) =>
                createInteraction(index, availableInteractions),
              )}
            </ArcLayout>
            <ArcLayout
              radius={380}
              angleStart={-25}
              arcLength={50}
              sx={{ position: 'absolute', top: '400px', left: '50%' }}
            >
              {Array.from({ length: 5 }, (_, index) =>
                createInteraction(index + 5, availableInteractions),
              )}
            </ArcLayout>
          </Box>
        </Box>
      </GameDialog>
      {pendingLeave && (
        <LeavePartyConfirmDialog
          character={pendingLeave.character}
          cooldownMonths={pendingLeave.cooldownMonths}
          onConfirm={pendingLeave.action}
          onClose={() => setPendingLeave(null)}
        />
      )}
      {pendingReplace && (
        <ReplacePartyMemberDialog
          newCharacter={selected}
          candidates={pendingReplace.candidates}
          onPick={pendingReplace.onPick}
          onClose={() => setPendingReplace(null)}
        />
      )}
    </>
  );
};
