import { Typography } from '@mui/material';
import { Rotate90DegreesCw } from '@mui/icons-material';
import Prando from 'prando';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { Character, CharacterState, CompanionCharacterDefinition } from '../../../types/character';
import { PlayerEntity, EnemyEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getLocationNeighbours } from '../../../util/getLocationNeighbours';
import { locationMap } from '../../../data/locations/locations';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';
import { getCachedUnlockedLocations } from '../../../util/unlockedLocations';
import { GameDataState } from '../../../types/reduxState';

export const addPatrolInteraction = (
  def: CompanionCharacterDefinition,
  data: CharacterState,
  gameData: GameDataState,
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

  let patrolInteraction = def.patrolInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (patrolInteraction) {
    const currentLocation = locationMap[location];

    const { locations: unlockedLocations } = getCachedUnlockedLocations(flags);
    const locationsWithEnemies = getLocationNeighbours(currentLocation.name)
      .filter((e) => unlockedLocations.some((l) => l.name === e.name))
      .filter(
        (e) =>
          e.enemies !== undefined &&
          e.enemies.filter((en) => !en.condition || evalExp(en.condition, flags)).length > 0,
      );

    if (locationsWithEnemies.length !== 0 && currentLocation.reputationName) {
      if ((data.patrolCooldown ?? 0) > 0) {
        interactions.push({
          name: t('Patrol Region'),
          icon: Rotate90DegreesCw,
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
                  'Secure the area by patrolling the vicinity while clearing out any threats (Available in {cooldown} {timeUnit})',
                  {
                    cooldown: data.patrolCooldown,
                    timeUnit: data.patrolCooldown > 1 ? t('months') : t('month'),
                  },
                )}
              </Typography>
            </GameTooltipBox>
          ),
          notify: patrolInteraction.notifyCondition
            ? Boolean(evalExp(patrolInteraction.notifyCondition, flags))
            : false,
        });
      } else {
        interactions.push({
          name: t('Patrol Region'),
          icon: Rotate90DegreesCw,
          onClick: () => {
            const chosenLocation =
              locationsWithEnemies[new Prando().nextInt(0, locationsWithEnemies.length - 1)];

            const rng = new Prando();

            const patrolEnemy =
              chosenLocation.enemies![rng.nextInt(0, chosenLocation.enemies!.length - 1)];

            const enemyNum = rng.nextInt(3, 5);

            const enemies: EnemyEntity[] = [];
            for (let i = 0; i < enemyNum; i++) {
              enemies.push(patrolEnemy.enemy);
            }

            const started = dispatch(
              startEvent({
                player,
                gameEvent: {
                  location: chosenLocation.name,
                  steps: [
                    ...patrolInteraction!.introSteps,
                    {
                      kind: 'setPatrolCooldown',
                      character: selected.name,
                      cooldown: 1,
                    },
                    {
                      kind: 'teamUp',
                      character: selected.name,
                    },
                    {
                      kind: 'combat',
                      enemies: enemies,
                      victory: [
                        ...patrolInteraction!.preRepVictorySteps,
                        {
                          kind: 'reputation',
                          amount: '1',
                          name: currentLocation.reputationName!,
                          max: 'exalted',
                        },
                        ...patrolInteraction!.postRepVictorySteps,
                      ],
                      defeat: [...patrolInteraction!.defeatSteps],
                    },
                  ],
                },
              }),
            );
            if (!started) {
              return;
            }
            playSfx('ChangeTab');
          },
          disabled: player.injured === true,
          tooltip: (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Secure the area by patrolling the vicinity while clearing out any threats')}{' '}
                {player.injured ? t('(Too Injured)') : ''}
              </Typography>
            </GameTooltipBox>
          ),
          notify: patrolInteraction.notifyCondition
            ? Boolean(evalExp(patrolInteraction.notifyCondition, flags))
            : false,
        });
      }
    } else {
      interactions.push({
        name: t('Patrol Region'),
        icon: Rotate90DegreesCw,
        onClick: () => {},
        disabled: true,
        tooltip: (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Current location cannot be patrolled')}
            </Typography>
          </GameTooltipBox>
        ),
        notify: false,
      });
    }
  }
};
