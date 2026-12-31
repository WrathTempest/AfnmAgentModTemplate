import { Avatar, Box, Typography } from '@mui/material';
import React from 'react';
import { Character } from '../../types/character';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { CharactersState } from '../../types/reduxState';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import { useGameFlags } from '../hooks/useGameFlags';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { Favorite, Group } from '@mui/icons-material';
import { parseTooltipLine } from './tooltipUtils';
import { getCompanionInteractionCooldowns } from '../game/characterList/getCompanionInteractionCooldowns';
import { getCustomInteractionCooldowns } from '../game/characterList/getCustomInteractionCooldowns';
import { isCharacterInParty } from '../../util/isCharacterInParty';
import type { RootState } from '../../store';
import { useSelector } from 'react-redux';

interface CharacterComponentProps {
  character: Character;
  charactersData: CharactersState;
  /**
   * Current player location. Required so the tooltip mirrors the dialog's
   * gating (condition + locations) for spar/challenge/patrol/custom
   * interactions.
   */
  location: string;
  nameOverride?: string;
}

export const CharacterComponent: React.FC<CharacterComponentProps> = ({
  character,
  charactersData,
  location,
  nameOverride,
}) => {
  const displayedName = nameOverride ?? character.displayName ?? character.name;
  const data = charactersData.characterData[character.name];
  const playerRealm = useSelector((state: RootState) => state.player.player.realm);
  const playerRealmProgress = useSelector((state: RootState) => state.player.player.realmProgress);
  // Fall back to the first definition for synthetic characters (e.g. the
  // player's manifestation) that have no entry in charactersData.
  const characterDefinition =
    character.definitions.length > 0
      ? data
        ? character.definitions[data.defIndex]
        : character.definitions[0]
      : undefined;
  const def =
    characterDefinition &&
    character.followInteraction?.realmFollowsPlayer &&
    isCharacterInParty(character.name, charactersData)
      ? {
          ...characterDefinition,
          realm: playerRealm,
          realmProgress: playerRealmProgress,
        }
      : characterDefinition;
  const relDef = data ? getCurrentRelDef(character, data) : undefined;
  const { flags } = useGameFlags();

  const interactionCooldowns = new Map<string, [number | undefined, React.ElementType]>();
  if (data && def && def.kind === 'companion') {
    // Spar/Seek Danger/Patrol are gated by condition + location the same way
    // `addSparInteraction`/`addChallengeInteraction`/`addPatrolInteraction`
    // gate them in the dialog: the condition is evaluated FIRST and only
    // when it holds (and the player is at an allowed location) is the
    // entry surfaced, with its cooldown attached. Without this, the
    // tooltip would list interactions that the dialog buttons never
    // offer, promising options the player cannot actually pick (see
    // #8981).
    const companionEntries = getCompanionInteractionCooldowns(def, flags, location, {
      sparCooldown: data.sparCooldown,
      challengeCooldown: data.challengeCooldown,
      patrolCooldown: data.patrolCooldown,
    });
    for (const entry of companionEntries) {
      interactionCooldowns.set(t(entry.name), [entry.cooldown, entry.icon]);
    }
    if (relDef?.dualCultivation) {
      interactionCooldowns.set(t('Dual Cultivate'), [data.dualCultivationCooldown, Favorite]);
    }
    if (relDef?.followCharacter && !isCharacterInParty(character.name, charactersData)) {
      interactionCooldowns.set(t('Follow'), [data.followCooldown, Group]);
    }
    if (def.customInteractions) {
      // Custom interactions also honour their `condition` via the shared
      // helper, matching the dialog's `addCustomInteraction` gate (see #8773).
      const customEntries = getCustomInteractionCooldowns(
        def.customInteractions,
        data.customCooldowns,
        flags,
      );
      for (const entry of customEntries) {
        interactionCooldowns.set(entry.name, [entry.cooldown, entry.icon]);
      }
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Avatar
          sx={{
            width: '75px',
            height: '75px',
            mt: 1,
            border: '5px outset gold',
            background: 'rgba(240,240,230,0.6)',
          }}
          src={getCharacterVisuals(character, flags).portrait}
        />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'end',
            ml: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {t(displayedName)}
            </Typography>
            {character.allegiance && (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    mx: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t('of the')}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t(character.allegiance)}
                </Typography>
              </>
            )}
          </Box>
          {def ? (
            <TooltipLine>
              {t(`${realmToName[def.realm]} (${realmToTier[def.realm]}) ${def.realmProgress}`)}
            </TooltipLine>
          ) : (
            <TooltipLine>{t('Realm: Unknown')}</TooltipLine>
          )}
        </Box>
      </Box>
      {interactionCooldowns.size > 0 && (
        <Box
          sx={{
            mt: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {parseTooltipLine(t('Available interactions:'))}
          </Typography>
          {Array.from(interactionCooldowns.entries()).map(([name, [cooldown, Icon]]) => {
            const InteractionIcon = Icon as React.ElementType;
            return (
              <Box
                key={name}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mt: 0.5,
                }}
              >
                {InteractionIcon ? (
                  <InteractionIcon sx={{ width: '18px', height: '18px' }} />
                ) : null}
                <Typography
                  sx={{
                    fontSize: '100%',
                  }}
                >
                  {parseTooltipLine(t(`<name>{name}</name>`, { name }))}
                </Typography>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '100%',
                  }}
                >
                  {parseTooltipLine(
                    !cooldown || cooldown === 0
                      ? t('Available')
                      : cooldown > 1
                        ? t('<num>{cooldown}</num> months left', { cooldown })
                        : t('<num>{cooldown}</num> month left', { cooldown }),
                  )}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
