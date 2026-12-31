import { Typography } from '@mui/material';
import { SportsMartialArts } from '@mui/icons-material';
import Prando from 'prando';
import type { AppDispatch } from '../../../store';
import { setChallengeCooldown } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { Character, CharacterState, CompanionCharacterDefinition } from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { alphaPlus } from '../../../util/alphaBuff';
import { locationMap } from '../../../data/locations/locations';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addChallengeInteraction = (
  def: CompanionCharacterDefinition,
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

  let challengeInteraction = def.challengeInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (challengeInteraction) {
    const currentLocation = locationMap[location];
    const validEnemies = currentLocation.enemies?.filter(
      (e) => !e.condition || evalExp(e.condition, flags),
    );
    if (validEnemies?.length) {
      if ((data.challengeCooldown ?? 0) > 0) {
        interactions.push({
          name: t('Seek Danger', {}, 'characterInteraction'),
          icon: SportsMartialArts,
          onClick: () => {},
          disabled: true,
          tooltip: (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(
                  'Seek out the most dangerous foe in the area and battle it together (Available in {cooldown} {timeUnit})',
                  {
                    cooldown: data.challengeCooldown,
                    timeUnit:
                      data.challengeCooldown && data.challengeCooldown > 1
                        ? t('months')
                        : t('month'),
                  },
                )}
              </Typography>
            </GameTooltipBox>
          ),
          notify: challengeInteraction.notifyCondition
            ? Boolean(evalExp(challengeInteraction.notifyCondition, flags))
            : false,
        });
      } else {
        interactions.push({
          name: t('Seek Danger', {}, 'characterInteraction'),
          icon: SportsMartialArts,
          onClick: () => {
            const chosenEnemy = validEnemies[new Prando().nextInt(0, validEnemies.length - 1)];

            const started = dispatch(
              startEvent({
                player,
                gameEvent: {
                  location: location,
                  steps: [
                    ...challengeInteraction!.introSteps,
                    {
                      kind: 'teamUp',
                      character: selected.name,
                    },
                    {
                      kind: 'combat',
                      enemies: [
                        {
                          ...alphaPlus(chosenEnemy.enemy),
                        },
                      ],
                      victory: [...challengeInteraction!.victorySteps],
                      defeat: [...challengeInteraction!.defeatSteps],
                    },
                  ],
                },
              }),
            );
            if (!started) {
              return;
            }
            dispatch(setChallengeCooldown({ character: selected.name, cooldown: 1 }));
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
                {t('Seek out the most dangerous foe in the area and battle it together')}
              </Typography>
            </GameTooltipBox>
          ),
          notify: challengeInteraction.notifyCondition
            ? Boolean(evalExp(challengeInteraction.notifyCondition, flags))
            : false,
        });
      }
    } else {
      interactions.push({
        name: t('Seek Danger', {}, 'characterInteraction'),
        icon: SportsMartialArts,
        onClick: () => {},
        disabled: true,
        tooltip: (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Current location is not dangerous')}
            </Typography>
          </GameTooltipBox>
        ),
        notify: false,
      });
    }
  }
};
