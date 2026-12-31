import { Typography } from '@mui/material';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  CompanionCharacterDefinition,
  NeutralCharacterDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { substituteTextVariables } from '../../../util/substituteTextVariables';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';
import { setCustomCooldown } from '../../../store/slices/charactersSlice';

export const addCustomInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
) => {
  if (!selected) {
    return;
  }

  if (!def.customInteractions) {
    return;
  }
  for (let i = 0; i < def.customInteractions?.length; i++) {
    const customInteraction = def.customInteractions[i];

    if (evalExp(customInteraction.condition, flags)) {
      const interaction = customInteraction.interaction;

      const disabled =
        interaction.disableCondition !== undefined &&
        Boolean(evalExp(interaction.disableCondition, flags));

      const onCooldown = (data.customCooldowns?.[customInteraction.name] ?? 0) > 0;

      interactions.push({
        name: t(customInteraction.name),
        icon: customInteraction.icon,
        onClick: () => {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                character: selected.name,
                steps: interaction.event,
              },
            }),
          );
          if (!started) {
            return;
          }
          if (!customInteraction.cooldownOnComplete) {
            dispatch(
              setCustomCooldown({
                character: selected.name,
                customName: customInteraction.name,
                cooldown: customInteraction.cooldown ?? 0,
              }),
            );
          }
          playSfx('ChangeTab');
        },
        disabled: disabled || onCooldown,
        tooltip: (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                disabled
                  ? substituteTextVariables(
                      t(interaction.disableTooltip!, interaction.disableTooltipVariables?.(flags)),
                      player,
                      flags,
                    )
                  : onCooldown
                    ? t('{tooltip} (Available in {cooldown} {unit})', {
                        tooltip: substituteTextVariables(
                          t(customInteraction.tooltip),
                          player,
                          flags,
                        ),
                        cooldown: data.customCooldowns[customInteraction.name],
                        unit:
                          data.customCooldowns[customInteraction.name] > 1
                            ? t('months')
                            : t('month'),
                      })
                    : substituteTextVariables(t(customInteraction.tooltip), player, flags),
              )}
            </Typography>
          </GameTooltipBox>
        ),
        notify: interaction.notifyCondition
          ? Boolean(evalExp(interaction.notifyCondition, flags))
          : false,
      });
    }
  }
};
