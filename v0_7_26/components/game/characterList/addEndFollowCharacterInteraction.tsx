import { Typography } from '@mui/material';
import { GroupOutlined } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { breakPartyMember } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { Character, FollowCharacterDefinition } from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';
import { isCharacterInParty } from '../../../util/isCharacterInParty';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';
import { CharactersState } from '../../../types/reduxState';

export const addEndFollowCharacterInteraction = (
  interactions: CharacterInteraction[],
  followDef: FollowCharacterDefinition,
  selected: Character | undefined,
  location: string,
  player: PlayerEntity,
  charactersData: CharactersState,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
  /** Wraps the dissolve action so the parent can require a confirmation step. */
  requestConfirm?: (action: () => void) => void,
) => {
  if (!selected) {
    return;
  }

  if (isCharacterInParty(selected.name, charactersData)) {
    const dissolveAction = () => {
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location,
            steps: followDef.dissolveParty,
          },
        }),
      );
      if (!started) {
        return;
      }

      dispatch(breakPartyMember(selected.name, followDef.cooldown));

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
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('Ask {characterName} to stop travelling with you', {
              characterName: selected.displayName ?? selected.name,
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
  }
};
