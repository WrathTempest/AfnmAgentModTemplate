import { Typography } from '@mui/material';
import { Diamond } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  NeutralCharacterDefinition,
  CompanionCharacterDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addShopInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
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

  const shopInteraction = def.shopInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (shopInteraction) {
    interactions.push({
      name: t('Trade'),
      icon: Diamond,
      onClick: () => {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location,
              steps: [
                ...shopInteraction.introSteps,
                {
                  kind: 'tradeWithCharacter',
                  character: selected.name,
                },
                ...shopInteraction.exitSteps,
              ],
            },
          }),
        );
        if (!started) {
          return;
        }
        playSfx('ChangeTab');
      },
      disabled: false,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Buy from {characterName}', {
              characterName: selected.displayName ?? selected.name,
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: shopInteraction.notifyCondition
        ? Boolean(evalExp(shopInteraction.notifyCondition, flags))
        : false,
    });
  }
};
