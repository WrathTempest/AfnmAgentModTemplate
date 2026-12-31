import { Typography } from '@mui/material';
import { RecordVoiceOver } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { setBreakthroughInteractionDone } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  NeutralCharacterDefinition,
  CompanionCharacterDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';
import type { QuestProgressState } from '../../../types/quest';
import { getQuestCurrentStepIndex } from '../../../store/slices/questSlice';
import { questMap } from '../../../data/quests/quests';

export const addTalkInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
  quests: QuestProgressState[] = [],
) => {
  if (!selected) {
    return;
  }

  const breakthroughInteraction = !data.doneBreakthroughInteraction
    ? def.breakthroughInteraction
    : undefined;
  const talkInteraction =
    breakthroughInteraction ??
    def.talkInteraction?.findLast(
      (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
    );

  const activeQuestSteps = quests.map((progress) => {
    const index = getQuestCurrentStepIndex(progress, flags);
    const step = questMap[progress.name]?.steps[index];
    return { progress, index, step };
  });
  const activeQuest = activeQuestSteps.find(
    ({ step }) => step?.kind === 'speakToCharacter' && step.character === selected.name,
  );

  for (const { progress, step } of activeQuestSteps) {
    for (const dialogue of step?.optionalDialogues ?? []) {
      if (
        dialogue.character !== selected.name ||
        (dialogue.condition && !evalExp(dialogue.condition, flags))
      ) continue;
      interactions.push({
        name: t(dialogue.name),
        icon: RecordVoiceOver,
        onClick: () => {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: { location, character: selected.name, steps: dialogue.event },
            }),
          );
          if (started) playSfx('ChangeTab');
        },
        disabled: false,
        tooltip: (
          <GameTooltipBox>
            <Typography>{t(questMap[progress.name].displayName ?? progress.name)}</Typography>
            <Typography>{t('Optional conversation')}</Typography>
          </GameTooltipBox>
        ),
        notify: false,
      });
    }
  }

  const questStep = breakthroughInteraction ? undefined : activeQuest?.step;
  const isQuestTalk = questStep?.kind === 'speakToCharacter';
  const eventSteps = isQuestTalk ? questStep.event : talkInteraction?.event;

  if (eventSteps) {
    interactions.push({
      name: t('Talk'),
      icon: RecordVoiceOver,
      onClick: () => {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location,
              character: selected.name,
              steps: eventSteps,
            },
            quest:
              isQuestTalk && !questStep.completionCondition && activeQuest
                ? { name: activeQuest.progress.name, index: activeQuest.index }
                : undefined,
          }),
        );
        if (!started) {
          return;
        }
        if (!isQuestTalk) dispatch(setBreakthroughInteractionDone(selected.name));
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
            {t('Talk to {characterName}', { characterName: selected.displayName ?? selected.name })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: isQuestTalk
        ? true
        : talkInteraction?.notifyCondition
          ? Boolean(evalExp(talkInteraction.notifyCondition, flags))
          : false,
    });
  }
};
