import { MenuBook } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types/character';
import { ChoiceStepChoice } from '../../../../types/event';
import { craftingTechniques } from '../../../crafting/allActions';
import { piLipKnownActions } from '../piLipCraftingActions';
import { piLipAidFlag, piLipCraftingActionsLearnt, piLipName } from '../piLipFlags';
import { tr } from '../../../../util/translation';

const teachMonth = 'piLipCraftingActionTeachMonth';

export const teachCraftingActionInteraction: CustomCharacterInteractionBlock = {
  condition: '1',
  name: 'Teach Crafting Action',
  tooltip: 'Teach Pi Lip a crafting action you know.',
  icon: MenuBook,
  cooldown: 1,
  interaction: {
    condition: '1',
    disableCondition: `month == ${teachMonth}`,
    disableTooltip: 'Teach Pi Lip a crafting action you know (Available next month).',
    event: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"Hey there, {forename}. Word is, you've been seen going in and out of Forgelord's workshop. Did you manage to learn anything you'd be willing to share?"`,
      },
      {
        kind: 'choice',
        choices: [
          ...craftingTechniques
            .filter((e) => !piLipKnownActions.has(e.name))
            .map(
              (e): ChoiceStepChoice => ({
                text: tr('"Sure, do you know {actionName}?"', {
                  actionName: e.displayName ?? e.name,
                }),
                showCondition: `${e.name.replaceAll(' ', '_')} && ${e.name.replaceAll(' ', '_')}Given == 0`,
                children: [
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'startled',
                    text: `"As it happens, I don't! Please, tell me more."`,
                  },
                  {
                    kind: 'flag',
                    flag: piLipAidFlag,
                    value: `${piLipAidFlag} + 1`,
                    global: true,
                  },
                  {
                    kind: 'flag',
                    flag: piLipCraftingActionsLearnt,
                    value: `${piLipCraftingActionsLearnt} + 1`,
                    global: true,
                  },
                  {
                    kind: 'flag',
                    flag: `${e.name.replaceAll(' ', '_')}Given`,
                    value: `1`,
                    global: true,
                  },
                  {
                    kind: 'flag',
                    flag: teachMonth,
                    value: `month`,
                    global: true,
                  },
                  {
                    kind: 'approval',
                    character: piLipName,
                    amount: '1',
                  },
                  {
                    kind: 'text',
                    text: `You spend some time teaching ${piLipName} the crafting action you learnt.`,
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'smiling',
                    text: `"Thank you so much, I owe you one! I can't wait to try this out in a real craft."`,
                  },
                ],
              }),
            ),
          {
            text: `"Nothing for now"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"Well, if you ever do learn anything new, please do teach me too. I'm always interesting in learning anything that will improve my crafting."`,
              },
            ],
          },
        ],
      },
    ],
  },
};
