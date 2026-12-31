import React from 'react';
import { Typography, Box } from '@mui/material';
import { Group, GroupOutlined } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { breakParty, breakPartyMember, formParty } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  CharacterRelationshipDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../../util/createPlayerCraftingEntity';
import { isPermanentFollow, resolveFollowMonths } from '../../../util/followDuration';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { BuffTooltip } from '../../tooltip/BuffTooltip';
import { CraftingBuffTooltip } from '../../tooltip/CraftingBuffTooltip';
import { defaultProgressState, defaultRecipeStats } from '../../../store/slices/crafting/statics';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { t } from '../../../util/translation';
import { isCharacterInParty } from '../../../util/isCharacterInParty';
import { getDismissCooldown, getJoinPlan, getPartyJoinPrompt } from '../../../util/partySlots';
import { getPlayerCompanionProgression } from '../../../util/companionProgression';
import { rolesToName } from '../../../types/expedition';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';
import { CharactersState } from '../../../types/reduxState';
import { BreakthroughState } from '../../../types/breakthrough';
import { rarityToTier } from '../../../types';
import { isExpeditionRoleVisible } from '../../../util/isExpeditionRoleVisible';

export const addFollowRelationshipCharacterInteraction = (
  data: CharacterState,
  interactions: CharacterInteraction[],
  relDef: CharacterRelationshipDefinition,
  selected: Character | undefined,
  location: string,
  player: PlayerEntity,
  charactersData: CharactersState,
  breakthrough: BreakthroughState,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
  flags: Record<string, number> = {},
  /** Wraps the dissolve action so the parent can require a confirmation step. */
  requestConfirm?: (action: () => void) => void,
  /**
   * Opens a dialog asking which current party member to dismiss to make room.
   * `candidates` is one name (a straight dismiss confirmation) or several (a
   * pick-one choice). The chosen name is passed to `onPick`.
   */
  requestReplaceMember?: (candidates: string[], onPick: (picked: string) => void) => void,
  entities?: {
    getPlayerCombatEntity: () => ReturnType<typeof createPlayerCombatEntity>;
    getPlayerCraftingEntity: () => ReturnType<typeof createPlayerCraftingEntity>;
  },
) => {
  const getPlayerCombatEntity = () =>
    entities ? entities.getPlayerCombatEntity() : createPlayerCombatEntity(player, breakthrough);
  const getPlayerCraftingEntity = () =>
    entities
      ? entities.getPlayerCraftingEntity()
      : createPlayerCraftingEntity(player, breakthrough);
  if (!selected) {
    return;
  }

  const follow = relDef.followCharacter;

  if (!follow) {
    interactions.push({
      name: t('Team up'),
      icon: Group,
      onClick: () => {},
      disabled: true,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Invite {characterName} to travel with you (Relationship rank too low)', {
              characterName: selected.displayName ?? selected.name,
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
    return;
  }

  const characterName = selected.displayName ?? selected.name;
  const permanent = isPermanentFollow(follow.duration);
  const companionProgression = getPlayerCompanionProgression(player, breakthrough);

  const dissolveCooldown = permanent ? 0 : follow.cooldown;

  if (charactersData.followingCharacter === selected.name) {
    const dissolveAction = () => {
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location,
            steps: follow.dissolveParty,
          },
        }),
      );
      if (!started) {
        return;
      }

      dispatch(breakParty(dissolveCooldown));

      playSfx('ChangeTab');
    };

    interactions.push({
      name: t('Dissolve team'),
      icon: GroupOutlined,
      onClick: () => {
        if (requestConfirm) {
          requestConfirm(dissolveAction);
        } else {
          dissolveAction();
        }
      },
      disabled: false,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Ask {characterName} to stop travelling with you', { characterName })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
    return;
  }

  if (isCharacterInParty(selected.name, charactersData)) {
    const dissolveAction = () => {
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location,
            steps: follow.dissolveParty,
          },
        }),
      );
      if (!started) {
        return;
      }

      dispatch(breakPartyMember(selected.name, dissolveCooldown));

      playSfx('ChangeTab');
    };

    interactions.push({
      name: t('Dissolve team'),
      icon: GroupOutlined,
      onClick: () => {
        if (requestConfirm) {
          requestConfirm(dissolveAction);
        } else {
          dissolveAction();
        }
      },
      disabled: false,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Ask {characterName} to stop travelling with you', { characterName })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
    return;
  }

  // Renders the shared follow tooltip (combat + crafting buff previews) below a
  // set of lead lines describing what inviting this character will do.
  const renderTooltip = (leadLines: React.ReactNode) => (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {leadLines}
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {parseTooltipLine(
              t("You will gain <name>{characterName}'s aid</name> in combat.", { characterName }),
            )}
          </Typography>
          {follow.craftingBuff && (
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t("You will gain <name>{characterName}'s assistance</name> in crafting.", {
                  characterName,
                }),
              )}
            </Typography>
          )}
          {isExpeditionRoleVisible(follow.expeditionRole, flags) && (
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t(
                  'They will join your expedition team as a <loc>{role}</loc> <b><{rarityName}>({rarity})</{rarityName}></b>.',
                  {
                    role: t(rolesToName[follow.expeditionRole.role], {}, 'roles'),
                    rarityName: follow.expeditionRole.rarity,
                    rarity: rarityToTier[follow.expeditionRole.rarity],
                  },
                ),
              )}
            </Typography>
          )}
        </Box>
      </GameTooltipBox>
      <BuffTooltip
        buff={{
          ...follow.buff,
          name: t("{characterName}'s aid", { characterName }),
          icon: selected.portrait,
          ...(permanent
            ? {}
            : {
                canStack: true,
                stacks: resolveFollowMonths(follow.duration),
                stacksAreMonths: true,
              }),
        }}
        entity={getPlayerCombatEntity()}
        isAux
        kindLabel={follow.craftingBuff ? t('Combat Buff') : undefined}
      />
      {follow.craftingBuff && (
        <CraftingBuffTooltip
          buff={{
            ...follow.craftingBuff,
            name: t("{characterName}'s assistance", { characterName }),
            icon: selected.portrait,
            ...(permanent
              ? {}
              : {
                  canStack: true,
                  stacks: resolveFollowMonths(follow.duration),
                  stacksAreMonths: true,
                }),
          }}
          entity={getPlayerCraftingEntity()}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
          isAux
          kindLabel={t('Crafting Buff')}
        />
      )}
    </>
  );

  if (data.followCooldown > 0) {
    interactions.push({
      name: t('Team up'),
      icon: Group,
      onClick: () => {},
      disabled: true,
      tooltip: renderTooltip(
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t('Invite {characterName} to travel with you (available in {count} {unit}).', {
            characterName,
            count: data.followCooldown,
            unit: data.followCooldown > 1 ? t('months') : t('month'),
          })}
        </Typography>,
      ),
      notify: false,
    });
    return;
  }

  const runJoin = () => {
    const started = dispatch(
      startEvent({
        player,
        gameEvent: {
          location: location,
          steps: follow.formParty,
        },
      }),
    );
    if (!started) {
      return;
    }

    dispatch(formParty(selected.name, follow.duration));

    playSfx('ChangeTab');
  };

  const replaceWith = (picked: string) => {
    dispatch(breakPartyMember(picked, getDismissCooldown(picked, charactersData)));
    runJoin();
  };

  const onClick = () => {
    const plan = getJoinPlan(charactersData, companionProgression.capacity, selected.name);
    if (plan.kind === 'place') {
      runJoin();
    } else {
      if (requestReplaceMember) {
        requestReplaceMember(plan.candidates, replaceWith);
      } else {
        replaceWith(plan.candidates[0]);
      }
    }
  };

  const plan = getJoinPlan(charactersData, companionProgression.capacity, selected.name);
  const partyJoinPrompt = getPartyJoinPrompt(plan);

  const leadLines: React.ReactNode[] = [
    <Typography
      key="lead"
      sx={{
        fontSize: '120%',
      }}
    >
      {t('Invite {characterName} to join your party.', { characterName })}
    </Typography>,
  ];

  if (partyJoinPrompt === 'partyFull') {
    leadLines.push(
      <Typography
        key="warn"
        sx={{
          fontSize: '120%',
          color: 'warning.main',
        }}
      >
        {t(
          'Your active companion slots are full. You will choose someone to dismiss to make room.',
        )}
      </Typography>,
    );
  }

  interactions.push({
    name: t('Join party'),
    icon: Group,
    onClick,
    disabled: false,
    tooltip: renderTooltip(<>{leadLines}</>),
    notify: false,
  });
};
