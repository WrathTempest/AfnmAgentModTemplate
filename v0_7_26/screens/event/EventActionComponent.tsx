import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useContext, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import useEventData from './useEventData';
import { GameButton } from '../../components/mui/GameButton';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { advanceEvent, pickChoice } from '../../store/slices/event/eventSlice';
import {
  EventChoiceCondition,
  realms,
  reputationTierToReputation,
  realmToName,
  realmToTier,
  physicalStatToName,
  socialStatToName,
  elementToName,
  techniqueElements,
  reputationTierToNameOnly,
  ChoiceStepChoice,
} from '../../types';
import type { TechniqueElement } from '../../types/element';
import { evalExp } from '../../util/evalExpNoFloor';
import { formatNumber } from '../../util/formatNumber';
import { getReputationTierName } from '../../util/getReputationTierName';
import { substituteTextVariables } from '../../util/substituteTextVariables';
import { t } from '../../util/translation';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { getFullItem } from '../../util/getFullItem';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import EventTooltipWrapper from './EventTooltipWrapper';
import { itemMap } from '../../data/items/items';
import { countMatchingItemStacks } from '../../util/itemMatching';

interface EventActionComponentProps {
  setIsAnimationComplete: (value: boolean) => void;
}

const getChoiceSchool = (choice: ChoiceStepChoice): TechniqueElement | undefined => {
  if (choice.school) return choice.school;

  const sourceText =
    typeof choice.text === 'string'
      ? choice.text
      : '_plural' in choice.text
        ? choice.text.other
        : choice.text.key;
  const schoolName = sourceText.match(/<elem>(.*?)<\/elem>/)?.[1];
  return techniqueElements.find((school) => elementToName[school] === schoolName);
};

const EventActionComponent: React.FC<EventActionComponentProps> = ({ setIsAnimationComplete }) => {
  const themeContext = useContext(ThemeContext);
  const gameSettings = useContext(GameSettings);
  const { eventData, currentStep, player, inventory, flags, dispatch } = useEventData();
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (currentStep?.kind === 'choice') {
      setAnimate(true);
    }
  }, [currentStep]);

  const isDisabled = (condition: EventChoiceCondition): boolean => {
    switch (condition.kind) {
      case 'realm':
        if (condition.mode === 'exact') {
          return player.realm !== condition.realm;
        } else if (condition.mode === 'less') {
          return realms.indexOf(player.realm) >= realms.indexOf(condition.realm);
        } else if (condition.mode === 'lessOrEqual') {
          return realms.indexOf(player.realm) > realms.indexOf(condition.realm);
        }
        return realms.indexOf(player.realm) < realms.indexOf(condition.realm);
      case 'physicalStatistic':
        return player.physicalStats[condition.stat] < condition.amount;
      case 'socialStatistic':
        return flags[condition.stat] < condition.amount;
      case 'item':
        let itemHeld = countMatchingItemStacks(inventory.items, condition.item);
        if (condition.alternates) {
          for (const item of condition.alternates) {
            itemHeld += countMatchingItemStacks(inventory.items, item);
          }
        }
        return itemHeld < condition.amount;
      case 'buff': {
        const eventStacks =
          eventData.eventBuffs.find((b) => b.name === condition.buff.name)?.stacks ?? 0;
        const persistentStacks =
          player.monthBuffs?.find((b) => b.name === condition.buff.name)?.stacks ?? 0;
        return eventStacks + persistentStacks < condition.amount;
      }
      case 'money':
        return inventory.money < condition.amount;
      case 'favour':
        return inventory.favour < condition.amount;
      case 'multiple':
        return condition.conditions.find((e) => isDisabled(e)) !== undefined;
      case 'affinity':
        return player.affinities[condition.element] < condition.amount;
      case 'qi':
        return typeof condition.amount === 'number'
          ? player.qi < condition.amount
          : player.qi < evalExp(condition.amount, flags);
      case 'reputation':
        return (
          (player.reputation[condition.name] ?? 0) < reputationTierToReputation[condition.tier]
        );
      case 'hp':
        let hp = player.hp;
        if (condition.mode === 'equal') {
          return hp !== condition.amount;
        } else if (condition.mode === 'less') {
          return hp >= condition.amount;
        }
        return hp < condition.amount;
      case 'injured':
        return Boolean(player.injured) !== condition.injured;
      case 'sexuality':
        if (gameSettings.sexuality === 'bisexual') return false;
        if (gameSettings.sexuality === 'straight') {
          return player.sex === condition.targetSex;
        }
        // gay
        return player.sex !== condition.targetSex;
    }
  };

  const renderCondition = (condition: EventChoiceCondition, disabled: boolean) => {
    switch (condition.kind) {
      case 'realm':
        if (condition.mode === 'exact') {
          return (
            <Typography>
              <i>
                {t(
                  `Requires ${realmToName[condition.realm]} (${realmToTier[condition.realm]}) realm (Current: {current})`,
                  {
                    current: realmToTier[player.realm],
                  },
                )}
              </i>
            </Typography>
          );
        } else if (condition.mode === 'less') {
          return (
            <Typography>
              <i>
                {t(
                  `Requires less than ${realmToName[condition.realm]} (${realmToTier[condition.realm]}) realm (Current: {current})`,
                  {
                    current: realmToTier[player.realm],
                  },
                )}
              </i>
            </Typography>
          );
        } else if (condition.mode === 'lessOrEqual') {
          return (
            <Typography>
              <i>
                {t(
                  `Requires ${realmToName[condition.realm]} (${realmToTier[condition.realm]}) realm or below (Current: {current})`,
                  {
                    current: realmToTier[player.realm],
                  },
                )}
              </i>
            </Typography>
          );
        }
        return (
          <Typography>
            <i>
              {t(
                `Requires at least ${realmToName[condition.realm]} (${realmToTier[condition.realm]}) realm (Current: {current})`,
                {
                  current: realmToTier[player.realm],
                },
              )}
            </i>
          </Typography>
        );
      case 'physicalStatistic':
        return (
          <Typography>
            <i>
              {t('Requires {amount} {stat} (Current: {current})', {
                amount: condition.amount,
                stat: t(physicalStatToName[condition.stat], {}, 'physicalStat'),
                current: flags[condition.stat],
              })}
            </i>
          </Typography>
        );
      case 'socialStatistic':
        return (
          <Typography>
            <i>
              {t('Requires {amount} {stat} (Current: {current})', {
                amount: condition.amount,
                stat: t(socialStatToName[condition.stat], {}, 'socialStat'),
                current: flags[condition.stat],
              })}
            </i>
          </Typography>
        );
      case 'item':
        let itemHeld = countMatchingItemStacks(inventory.items, condition.item);
        if (condition.alternates) {
          for (const item of condition.alternates) {
            itemHeld += countMatchingItemStacks(inventory.items, item);
          }
        }

        return (
          <Typography>
            <i>
              {t('Requires {amount} {items} (Held: {held})', {
                amount: condition.amount,
                items: condition.displayName
                  ? t(condition.displayName, { amount: condition.amount })
                  : [condition.item, ...(condition.alternates ?? [])]
                      .map(getFullItem)
                      .map((e) =>
                        t(e.displayName ?? e.name, {
                          amount: condition.amount,
                        }),
                      )
                      .reduce((a, b) => t('{item1} or {item2}', { item1: a, item2: b })),
                held: itemHeld,
              })}
            </i>
          </Typography>
        );
      case 'buff':
        return (
          <Typography>
            <i>
              {t('Requires {amount} {buff}', {
                amount: condition.amount,
                buff: condition.buff.name,
              })}
            </i>
          </Typography>
        );
      case 'favour':
        return (
          <Typography>
            <i>
              {t('Requires {amount} Sect Favour (Current: {current})', {
                amount: formatNumber(condition.amount),
                current: formatNumber(inventory.favour),
              })}
            </i>
          </Typography>
        );
      case 'money':
        return (
          <Typography>
            <i>
              {t('Requires {amount} Spirit Stones (Current: {current})', {
                amount: formatNumber(condition.amount),
                current: formatNumber(inventory.money),
              })}
            </i>
          </Typography>
        );
      case 'multiple':
        return condition.conditions.map((e) => (
          <span
            style={{
              opacity: isDisabled(e) ? 0.7 : undefined,
            }}
          >
            {renderCondition(e, isDisabled(e))}
          </span>
        ));
      case 'affinity':
        return (
          <Typography>
            <i>
              {t(
                `Requires {amount} ${elementToName[condition.element]} Root (Current: {current})`,
                {
                  amount: condition.amount,
                  current: player.affinities[condition.element],
                },
              )}
            </i>
          </Typography>
        );
      case 'qi':
        return (
          <Typography>
            <i>
              {t('Requires {amount} Qi (Current: {current})', {
                amount:
                  typeof condition.amount === 'number'
                    ? condition.amount
                    : evalExp(condition.amount, flags),
                current: player.qi,
              })}
            </i>
          </Typography>
        );
      case 'reputation':
        return (
          <Typography>
            <i>
              {t('Requires {tier} with {name} (Current: {current})', {
                tier: t(reputationTierToNameOnly[condition.tier], {}, 'reputationTier'),
                name: condition.name,
                current: t(
                  reputationTierToNameOnly[
                    getReputationTierName(player.reputation[condition.name] ?? 0)
                  ],
                  {},
                  'reputationTier',
                ),
              })}
            </i>
          </Typography>
        );
      case 'hp':
        if (condition.mode === 'equal') {
          return (
            <Typography>
              <i>
                {t('Requires {amount} Health (Current: {current})', {
                  amount: condition.amount,
                  current: player.hp,
                })}
              </i>
            </Typography>
          );
        } else if (condition.mode === 'less') {
          return (
            <Typography>
              <i>
                {t('Requires less than {amount} Health (Current: {current})', {
                  amount: condition.amount,
                  current: player.hp,
                })}
              </i>
            </Typography>
          );
        }
        return (
          <Typography>
            <i>
              {t('Requires at least {amount} Health (Current: {current})', {
                amount: condition.amount,
                current: player.hp,
              })}
            </i>
          </Typography>
        );
      case 'injured':
        if (condition.injured) {
          if (!player.injured) {
            return (
              <Typography>
                <i>{t('Requires Injured')}</i>
              </Typography>
            );
          }
        } else {
          if (player.injured) {
            return (
              <Typography>
                <i>{t('Requires Not Injured')}</i>
              </Typography>
            );
          }
        }
        return null;
      case 'sexuality':
        if (disabled) {
          return (
            <Typography>
              <i>{t('Not available with your current sexuality setting')}</i>
            </Typography>
          );
        }
        return null;
    }
  };

  const textSpeedToMs = (): number => {
    switch (themeContext.textSpeed) {
      case 'slow':
        return 0.5;
      case 'normal':
        return 0.35;
      case 'fast':
        return 0.2;
      case 'instant':
        return 0;
    }
  };

  if (currentStep?.kind === 'choice') {
    // Pre-process choices to determine which ones are visible
    const visibleChoices = currentStep.choices
      .map((choice, originalIndex) => {
        if (choice.showCondition && !evalExp(choice.showCondition, flags)) {
          return null;
        }

        const disabled = choice.condition ? isDisabled(choice.condition) : false;

        if (disabled && choice.hideIfDisabled) {
          return null;
        }

        return { choice, originalIndex, disabled };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pb: 'var(--event-choice-offset)',
        }}
      >
        {visibleChoices.map((item, buttonIndex) => {
          const { choice, originalIndex, disabled } = item;
          const choiceText = substituteTextVariables(t(choice.text), player, flags);
          const choiceItems = [...choiceText.matchAll(/<itm>(.*?)<\/itm>/g)]
            .map((match) => match[1].trim())
            .map((name) =>
              Object.values(itemMap).find(
                (candidate) =>
                  candidate.name === name || t(candidate.displayName ?? candidate.name) === name,
              ),
            )
            .filter((candidate) => candidate !== undefined)
            .map((candidate) => ({ name: candidate.name }));

          return (
            <GameButton
              data-controller-event-choice
              data-controller-key={`event-choice:${eventData.eventHash}:${eventData.indexStack.join('.')}:${originalIndex}`}
              data-controller-default={
                themeContext.textSpeed !== 'instant' &&
                !disabled &&
                buttonIndex === visibleChoices.findLastIndex((item) => !item.disabled)
                  ? 'true'
                  : undefined
              }
              keybinding={buttonIndex < 9 ? `${buttonIndex + 1}` : undefined}
              keyContext="dialog"
              keyPriority={0}
              disabled={disabled}
              key={'choice' + originalIndex}
              sx={{
                mt: 2,
                mx: 5,
                py: 2,
                px: 5,
                width: '100%',
                maxWidth: '60vw',
                fontSize: '150%',
                fontWeight: 200,
                border: '5px outset goldenrod',
                borderRadius: '10px',
                opacity: 'var(--afnm-eventactioncomponent-40-0)',
                '@keyframes fadeInUp': {
                  from: {
                    opacity: 0,
                    transform: 'translate3d(0, var(--event-choice-offset), 0)',
                  },
                  to: {
                    opacity: 1,
                    transform: 'translate3d(0, 0, 0)',
                  },
                },
                '&.Mui-disabled': {
                  color: 'rgba(160, 160, 160, 1)',
                },
              }}
              onClick={() => {
                dispatch(pickChoice(originalIndex));
                setIsAnimationComplete(false);
              }}
              style={cssVariableStyle({
                '--afnm-eventactioncomponent-40-0': animate ? 1 : 0,
                animation: animate
                  ? `fadeInUp ${textSpeedToMs()}s ease-out ${buttonIndex * textSpeedToMs() * 0.3}s both`
                  : 'none',
              })}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    display: 'inline',
                  }}
                >
                  <EventTooltipWrapper
                    historyItem={{ text: choice.text, sfx: 'Text', items: choiceItems }}
                  >
                    <Box>{parseTooltipLine(choiceText, getChoiceSchool(choice))}</Box>
                  </EventTooltipWrapper>
                </Box>
                {choice.condition && renderCondition(choice.condition, disabled)}
              </Box>
            </GameButton>
          );
        })}
        {visibleChoices.length === 0 ||
          (!visibleChoices.some((item) => !item.disabled) && (
            <GameButton
              key={'choiceFallback'}
              data-controller-event-choice
              keybinding="1"
              keyContext="dialog"
              keyPriority={0}
              sx={{
                mt: 2,
                mx: 5,
                py: 2,
                px: 5,
                width: '100%',
                maxWidth: '60vw',
                fontSize: '150%',
                fontWeight: 200,
                border: '5px outset goldenrod',
                borderRadius: '10px',
              }}
              onClick={() => {
                dispatch(advanceEvent());
                setIsAnimationComplete(false);
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    display: 'inline',
                  }}
                >
                  {t('Continue (Event encountered an error)')}
                </Box>
              </Box>
            </GameButton>
          ))}
      </Box>
    );
  }
};

export default EventActionComponent;
