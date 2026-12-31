import { Avatar, Badge, Box, Typography } from '@mui/material';
import { Buff, EnemyEntity, PlayerEntity, Scaling, StoredStance, Technique } from '../../../types';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { BuffTooltip } from '../../tooltip/BuffTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { advanceRound, beginRound, initCombat } from '../../../combat/combatActions';
import { CurrentCombatState } from '../../../types/combat';
import { cloneDeep } from 'lodash';
import { ReactNode } from 'react';
import { setPlayerStance } from '../../../combat/playerStanceHandling';
import { CombatState } from '../../../types/reduxState';
import { BreakthroughState } from '../../../types/breakthrough';
import { t } from '../../../util/translation';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';

const getTechniquesInStance = (
  stance: StoredStance,
  knownTechniques: { name: string }[],
  _player: PlayerEntity,
): Technique[] => {
  const techniqueInStance: Technique[] = [];

  const currentStance: StoredStance = stance;

  // for each technique in the stance
  for (let i = 0; i < currentStance.techniques.length; i++) {
    // find the known technique
    const known = knownTechniques.find((e) => e.name === currentStance.techniques[i]);

    // handle if the technique is unknown
    if (!known) {
      continue;
    }

    // Build the actual technique from the known technique
    const technique = techniqueFromKnown(known);

    // Add the technique to the list
    techniqueInStance.push(technique);
  }

  return techniqueInStance;
};

const setupCombat = (
  player: PlayerEntity,
  stance: StoredStance,
  breakthrough: BreakthroughState,
): CurrentCombatState => {
  const playerCpy = cloneDeep(player);
  playerCpy.stances = [stance];

  const playerCombatEntity = createPlayerCombatEntity(playerCpy, breakthrough);

  playerCombatEntity.stats.qiDroplets = 100;

  playerCombatEntity.stance.techniques.forEach((technique) => {
    technique.mastery = technique.mastery?.filter((e) => {
      if (e.kind === 'effect') {
        if (!e.condition || (e.condition.kind === 'chance' && e.condition.percentage === 100)) {
          if (e.effects.find((e) => e.kind === 'buffSelf' && !e.buff.name.includes('('))) {
            return true;
          }
        }
      }

      return false;
    });
  });

  const enemyTechnique: Technique = {
    name: '',
    icon: '',
    type: 'none',
    effects: [],
  };

  const enemy: EnemyEntity = {
    name: '',
    image: '',
    imageScale: 0,
    realm: 'soulAscension',
    realmProgress: 'Late',
    difficulty: 'hard',
    battleLength: 'verylong',
    stances: [
      {
        name: 'attack',
        techniques: [enemyTechnique],
      },
    ],
    stanceRotation: [
      {
        kind: 'single',
        stance: 'attack',
      },
    ],
    rotationOverrides: [],
    drops: [],
  };

  const enemyCombatState = createEnemyCombatEntity(enemy, {});

  const combatState: CombatState = {
    player,
    playerState: playerCombatEntity,
    breakthrough,
    enemies: [enemy],
    enemyState: enemyCombatState,
    background: '',
    screenEffect: 'rain',
  };

  return initCombat(combatState, {}, []);
};

const previewStanceRequirements = (
  stance: StoredStance,
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): {
  requiredBuffs: Buff[];
  produces: Buff[];
  isValid: boolean;
  failedAt?: number;
} => {
  if (stance.techniques?.filter((e) => e).length === 0) {
    return { requiredBuffs: [], produces: [], isValid: false };
  }

  const initialBuffs: Buff[] = [];

  let lastInsufficient: string | undefined = undefined;
  let lastRoundLength = 0;
  let attempts = 0;
  while (attempts < stance.techniques.length * 3) {
    attempts++;

    let combatState = setupCombat(player, stance, breakthrough);

    initialBuffs.forEach((buff) => {
      const existing = combatState.playerState!.buffs.find((b) => b.name === buff.name);
      if (existing) {
        existing.stacks += buff.stacks;
      } else {
        combatState.playerState!.buffs.push(buff);
      }
    });

    combatState = setPlayerStance(combatState, {
      stance,
      knownTechniques: player.knownTechniques,
    });
    combatState = beginRound(combatState);

    const knownBuffs: Record<string, Buff> = {};
    combatState.playerState!.buffs.forEach((buff) => {
      knownBuffs[buff.name] = buff;
    });

    const roundLength = combatState.roundState!.roundQueue.length;
    let i = 0;
    for (; i < roundLength; i++) {
      mutateCombatEntity(combatState.playerState!, (e) => {
        e.stats.hp = e.stats.maxhp;
      });
      mutateCombatEntity(combatState.enemyState!, (e) => {
        e.stats.hp = e.stats.maxhp;
      });

      if (
        combatState.roundState!.roundQueue[0].kind === 'player' &&
        combatState.roundState!.player.techniques.length > 0
      ) {
        const technique = combatState.roundState!.player.techniques[0];

        technique.costs?.forEach((cost) => {
          knownBuffs[cost.buff.name] = cost.buff;
        });
        technique.requirements?.forEach((requirement) => {
          knownBuffs[requirement.buff.name] = requirement.buff;
        });

        // convert scaling and conditions into pseudo-requirements
        const addFakeRequirement = (
          buff: string,
          amount: number,
          mode: 'less' | 'equal' | 'more',
        ) => {
          if (!technique.requirements) {
            technique.requirements = [];
          }

          // get existing requirement
          const existing = technique.requirements.find((e) => e.buff.name === buff);

          // keep the one with the highest amount
          if (existing) {
            if (existing.amount < amount) {
              existing.amount = amount;
              existing.mode = mode;
            }
          } else {
            technique.requirements.push({
              buff: knownBuffs[buff],
              amount,
              mode,
            });
          }
        };

        const convertScalingToRequirement = (scaling: Scaling) => {
          if (scaling.multiplier) {
            convertScalingToRequirement(scaling.multiplier);
          }
          if (scaling.buff) {
            knownBuffs[scaling.buff.name] = scaling.buff;
          }

          const limit = scaling.scalingMax ?? scaling.max;
          if (!scaling.scaling || !limit || !knownBuffs[scaling.scaling]) {
            return;
          }

          const mult = Math.floor(1 / scaling.value);
          const actualMaxStacks =
            scaling.scalingMax || scaling.value >= 1
              ? limit.value
              : Math.floor(limit.value * mult) - mult;

          addFakeRequirement(scaling.scaling, actualMaxStacks, 'more');
        };

        for (const effect of technique.effects) {
          if (effect.condition) {
            if (effect.condition.kind === 'buff' && effect.condition.buff !== 'self') {
              knownBuffs[effect.condition.buff.name] = effect.condition.buff;
              addFakeRequirement(
                effect.condition.buff.name,
                effect.condition.count,
                effect.condition.mode,
              );
            }
          }

          switch (effect.kind) {
            case 'buffSelf':
            case 'buffTarget':
              knownBuffs[effect.buff.name] = effect.buff;
              convertScalingToRequirement(effect.amount);
              if (effect.hits?.scaling) {
                convertScalingToRequirement(effect.hits);
              }
              break;
            case 'consumeSelf':
            case 'consumeTarget':
              knownBuffs[effect.buff.name] = effect.buff;
              break;
            case 'damage':
            case 'barrier':
            case 'heal':
              convertScalingToRequirement(effect.amount);
              if (effect.hits?.scaling) {
                convertScalingToRequirement(effect.hits);
              }
              break;
            case 'damageSelf':
              break;
            case 'convertSelf':
            case 'mergeSelf':
              knownBuffs[effect.source.name] = effect.source;
              knownBuffs[effect.target.name] = effect.target;
              break;
          }
        }

        // Convert buffs that requirements into pseudo-requirements
        for (const buff of combatState.playerState!.buffs) {
          if (buff.condition?.kind === 'buff' && buff.condition.buff !== 'self') {
            knownBuffs[buff.condition.buff.name] = buff.condition.buff;
            //addFakeRequirement(buff.condition.buff.name, buff.condition.count, buff.condition.mode);
          }
        }

        const possibleBuffs: Buff[] = [];
        technique.costs?.forEach((cost) =>
          possibleBuffs.push({ ...cost.buff, stacks: cost.amount }),
        );
        technique.requirements?.forEach((requirement) =>
          possibleBuffs.push({
            ...requirement.buff,
            stacks: requirement.amount,
          }),
        );

        // strip out buffs that fall off
        if (technique.costs) {
          technique.costs = technique.costs.filter((cost) => {
            if (
              (cost.buff.beforeTechniqueEffects ?? []).find(
                (e) => e.kind === 'add' || e.kind === 'multiply',
              )
            ) {
              return false;
            }

            return true;
          });
        }

        if (technique.requirements) {
          technique.requirements = technique.requirements.filter((cost) => {
            if (
              (cost.buff.beforeTechniqueEffects ?? []).find(
                (e) => e.kind === 'add' || e.kind === 'multiply',
              )
            ) {
              return false;
            }

            return true;
          });
        }

        const fromBuffBuffs: string[] = [];
        const existingBuffs = combatState.playerState!.buffs.map((buff) => ({
          ...buff,
        }));
        combatState.previewCallbacks = {
          onBuffFailed: (failedBuff) => {
            if (failedBuff.condition?.kind !== 'buff' || failedBuff.condition.buff === 'self') {
              return;
            }

            const buff = {
              ...failedBuff.condition.buff,
              stacks: failedBuff.condition.count,
            };
            const current = existingBuffs.find((b) => b.name === buff.name);
            const diff = current ? buff.stacks - current.stacks : buff.stacks;

            fromBuffBuffs.push(buff.name);

            const existing = initialBuffs.find((b) => b.name === buff.name);
            if (existing) {
              existing.stacks += diff;
            } else {
              initialBuffs.push({
                ...buff,
                stacks: diff,
              });
            }
          },
        };

        combatState = advanceRound(combatState);

        const excessErrors = combatState.playerState!.messages.filter((message) =>
          t(message.text).startsWith('Excessive '),
        );
        if (excessErrors.length) {
          // Too many buffs, bail
          console.log('Excessive, bail:', initialBuffs);
          return {
            requiredBuffs: [],
            produces: [],
            isValid: false,
            failedAt: combatState.roundState!.player.used.length - 1,
          };
        }

        const insufficientMessages = combatState.playerState!.messages.filter((message) =>
          t(message.text).startsWith('Insufficient '),
        );

        if (insufficientMessages.length) {
          const messagesJoined = i + insufficientMessages.map((e) => t(e.text)).join('');
          if (lastInsufficient === messagesJoined) {
            // its invalid, exit
            console.log('Stuck in a loop, bail', insufficientMessages);
            return {
              requiredBuffs: [],
              produces: [],
              isValid: false,
              failedAt: combatState.roundState!.player.used.length - 1,
            };
          }
          lastInsufficient = messagesJoined;

          for (const message of insufficientMessages) {
            const buffName = t(message.text)
              .replace('Insufficient ', '')
              .replace('<itm>', '')
              .replace('</itm>', '');
            const buff = possibleBuffs.find((buff) => buff.name === buffName);
            const current = existingBuffs.find((b) => b.name === buffName);
            if (buff) {
              const diff = current ? buff.stacks - current.stacks : buff.stacks;

              const existing = initialBuffs.find((b) => b.name === buff.name);
              if (existing) {
                existing.stacks += diff;
              } else {
                initialBuffs.push({
                  ...buff,
                  stacks: diff,
                });
              }
            } else {
              if (!fromBuffBuffs.includes(buffName)) {
                console.error('Failed to find required buff', buffName);
              }
            }
          }

          break;
        }
      } else {
        combatState = advanceRound(combatState);
      }

      combatState.playerState!.messages = [];
    }

    if (i === roundLength) {
      // We are done!
      const finalBuffs = combatState.playerState!.buffs;

      const startCombatState = setupCombat(player, stance, breakthrough);
      const startBuffs = startCombatState.playerState!.buffs;
      initialBuffs.forEach((buff) => {
        const existing = startBuffs.find((b) => b.name === buff.name);
        if (existing) {
          existing.stacks += buff.stacks;
        } else {
          startBuffs.push(buff);
        }
      });

      const added: Buff[] = [];
      const removed: Buff[] = [];
      const changed: Buff[] = [];

      finalBuffs.forEach((buff) => {
        const startBuff = startBuffs.find((b) => b.name === buff.name);
        if (startBuff) {
          changed.push({ ...buff, stacks: buff.stacks - startBuff.stacks });
        } else {
          added.push(buff);
        }
      });

      startBuffs.forEach((buff) => {
        const finalBuff = finalBuffs.find((b) => b.name === buff.name);
        if (!finalBuff) {
          removed.push({ ...buff, stacks: -buff.stacks });
        }
      });

      console.log('Complete in:', attempts);
      return {
        requiredBuffs: initialBuffs,
        produces: [...added, ...removed, ...changed].filter((buff) => buff.stacks !== 0),
        isValid: true,
      };
    } else {
      if (i < lastRoundLength) {
        // invalid stance, exit
        console.log('Complete in:', attempts);
        return {
          requiredBuffs: [],
          produces: [],
          isValid: false,
          failedAt: combatState.roundState!.player.used.length - 1,
        };
      }

      lastRoundLength = i;
    }
  }

  console.log('Complete in:', attempts);

  return { requiredBuffs: [], produces: [], isValid: false };
};

export const getStancePreview = (
  stance: StoredStance,
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): {
  LeftBlock: ReactNode;
  RightBlock: ReactNode;
  FailedBlock: ReactNode;
  FailedStatus: boolean;
  FailedLocation?: number;
} => {
  const knownTechniques = player.knownTechniques;
  const playerCombatEntity = createPlayerCombatEntity(player, breakthrough);

  const actualTechniquesInStance = getTechniquesInStance(stance, knownTechniques, player);

  const previewRequirements = previewStanceRequirements(stance, player, breakthrough);

  const producedBuffs = previewRequirements.produces;
  const previewRequiredBuffs = previewRequirements.requiredBuffs;
  const validStance = previewRequirements.isValid;
  let failedLocation: number | undefined = undefined;
  let erroredTechnique: Technique | undefined = undefined;
  if (previewRequirements.failedAt) {
    failedLocation = previewRequirements.failedAt;
    erroredTechnique = actualTechniquesInStance[failedLocation];
  }

  const leftBlock: ReactNode = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'wrap',
      }}
    >
      {(previewRequiredBuffs.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexWrap: 'wrap-reverse',
            maxHeight: '90px',
            gap: '2px',
          }}
        >
          {previewRequiredBuffs.map((buffs) => (
            <Box sx={{ display: 'flex', flexBasis: '25px', flexWrap: 'wrap' }}>
              <GameTooltip
                provider={() => <BuffTooltip buff={buffs} entity={playerCombatEntity} />}
              >
                <Badge
                  overlap="circular"
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  badgeContent={
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        bottom: 7,
                        right: 8,
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          fontSize: '20px',
                          fontWeight: 600,
                          textAlign: 'right',

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {`${buffs.stacks}`}
                      </Typography>
                    </Box>
                  }
                >
                  <Avatar
                    src={buffs.icon}
                    sx={{
                      background: `radial-gradient(#659bdf 33%, #404040)`,
                      border: '1px outset gold',
                      height: '38px',
                      width: '38px',
                    }}
                  />
                </Badge>
              </GameTooltip>
            </Box>
          ))}
        </Box>
      )) || (
        <Box>
          <Typography
            sx={{
              color: 'white',
              fontSize: '150%',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            <i>{previewRequirements.isValid ? t('None') : '-'}</i>
          </Typography>
        </Box>
      )}
    </Box>
  );

  const rightBlock: ReactNode = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'wrap',
      }}
    >
      {/* Final Buffs */}
      {(producedBuffs.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexWrap: 'wrap',
            maxHeight: '90px',
            gap: '2px',
          }}
        >
          {producedBuffs.map(
            (buffs) =>
              (buffs.stacks > 0 && (
                <Box sx={{ display: 'flex', flexBasis: '25px', flexWrap: 'wrap' }}>
                  <GameTooltip
                    provider={() => <BuffTooltip buff={buffs} entity={playerCombatEntity} />}
                  >
                    <Badge
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      sx={{ flexWrap: 'wrap' }}
                      badgeContent={
                        <Box
                          sx={{
                            bottom: 3,
                            right: 15,
                            position: 'absolute',
                          }}
                        >
                          <Typography
                            sx={{
                              color: 'white',
                              fontSize: '20px',
                              fontWeight: 600,
                              textAlign: 'right',

                              textShadow:
                                '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                            }}
                          >
                            {`+${buffs.stacks}`}
                          </Typography>
                        </Box>
                      }
                    >
                      <Avatar
                        src={buffs.icon}
                        sx={{
                          background: `radial-gradient(#98fb98 33%, #404040)`,
                          border: '1px outset gold',
                          height: '38px',
                          width: '38px',
                        }}
                      />
                    </Badge>
                  </GameTooltip>
                </Box>
              )) ||
              (buffs.stacks < 0 && (
                <Box sx={{ display: 'flex', flexBasis: '25px', flexWrap: 'wrap' }}>
                  <GameTooltip
                    provider={() => <BuffTooltip buff={buffs} entity={playerCombatEntity} />}
                  >
                    <Badge
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      sx={{ flexWrap: 'wrap' }}
                      badgeContent={
                        <Box
                          sx={{
                            bottom: 3,
                            right: 15,
                            position: 'absolute',
                          }}
                        >
                          <Typography
                            sx={{
                              color: 'white',
                              fontSize: '20px',
                              fontWeight: 600,
                              textAlign: 'right',

                              textShadow:
                                '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                            }}
                          >
                            {`${buffs.stacks}`}
                          </Typography>
                        </Box>
                      }
                    >
                      <Avatar
                        src={buffs.icon}
                        sx={{
                          background: `radial-gradient(#ff5f5f 33%, #404040)`,
                          border: '1px outset gold',
                          height: '38px',
                          width: '38px',
                        }}
                      />
                    </Badge>
                  </GameTooltip>
                </Box>
              )),
          )}
        </Box>
      )) || (
        <Box>
          <Typography
            sx={{
              color: 'white',
              fontSize: '150%',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            <i>{previewRequirements.isValid ? t('No Change') : t('Invalid Stance')}</i>
          </Typography>
        </Box>
      )}
    </Box>
  );

  const failedBlock: ReactNode = (
    <Box>
      {/* Validity & Failed Location */}
      {!validStance &&
        actualTechniquesInStance.length > 0 &&
        erroredTechnique &&
        failedLocation && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexWrap: 'wrap',
              position: 'absolute',
              maxHeight: '90px',
              gap: '2px',
            }}
          >
            <Typography
              noWrap
              sx={{
                color: 'white',
                fontSize: '15px',
                fontWeight: 600,
                top: 0,
                position: 'absolute',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                transform: 'translateY(-100%)',
              }}
            >
              {t('Stance Error')}
            </Typography>
            <GameTooltip
              provider={() => (
                <TechniqueTooltip
                  technique={erroredTechnique}
                  entity={playerCombatEntity}
                  opponent={undefined}
                />
              )}
            >
              <Avatar
                src={erroredTechnique.icon}
                sx={{
                  background: `radial-gradient(#880000 33%, #404040)`,
                  border: '1px outset gold',
                  height: '70px',
                  width: '70px',
                }}
              />
            </GameTooltip>
            <Typography
              noWrap
              sx={{
                color: 'white',
                fontSize: '20px',
                fontWeight: 600,
                bottom: 0,
                textAlign: 'right',
                position: 'absolute',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                transform: 'translateY(100%)',
              }}
            >
              {t('Slot: {slot}', { slot: failedLocation + 1 || 0 })}
            </Typography>
          </Box>
        )}
    </Box>
  );

  return {
    LeftBlock: leftBlock,
    RightBlock: rightBlock,
    FailedBlock: failedBlock,
    FailedStatus: validStance,
    FailedLocation: failedLocation,
  };
};
