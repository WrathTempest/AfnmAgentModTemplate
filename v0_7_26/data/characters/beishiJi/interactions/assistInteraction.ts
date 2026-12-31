import { FrontHand } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types';
import { beishiJiAidFlag, beishiJiAssistMonth, beishiJiName } from '../beishiJiFlags';
import { corruptDropsIV, corruptDropsV, corrupted } from '../../../../util/corrupted';
import { shenHendaCityName } from '../../../locations/locationNames';
import { tournamentMonsters } from '../../../monsters/tournament/tournament';

const enemiesIV = tournamentMonsters.filter((e) => e.realm === 'coreFormation').map(corrupted);
const enemiesV = tournamentMonsters.filter((e) => e.realm === 'pillarCreation').map(corrupted);

export const beishiJiAssistInteraction: CustomCharacterInteractionBlock = {
  condition: '1',
  name: 'Noble Crackdown',
  icon: FrontHand,
  tooltip: 'Assist the takedown of a notorious corrupt noble',
  cooldown: 3,
  cooldownOnComplete: true,
  interaction: {
    condition: `month >= ${beishiJiAssistMonth}`,
    event: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"{forename}, its good to see you." ${beishiJiName} greets, as you approach. "I don't want to burden you, but I need a bit of help again, if you don't mind?"`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"Theres this tough character I've been instructed to handle, but after doing my research, I'm not sure I can handle it alone. Can you join me in bringing them to justice?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Maybe another time"`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'smiling',
                text: `"I understand {forename}, I'll figure something else out, no worries!"`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: `"Sure, let's go."`,
            children: [],
          },
        ],
      },
      {
        kind: 'flag',
        flag: beishiJiAssistMonth,
        value: 'month + 2',
        global: true,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Great, let's go take them out right away then!"`,
      },
      {
        kind: 'location',
        location: shenHendaCityName,
      },
      {
        kind: 'teamUp',
        character: beishiJiName,
      },
      {
        kind: 'combat',
        enemies: enemiesIV,
        numEnemies: 1,
        victory: [
          {
            kind: 'text',
            text: `With a final decisive blow, the noble crumples to the ground unconscious.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'smiling',
            text: `"Nice! I'd expect nothing less from someone like you {forename}, you're so powerful!"`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'serious',
            text: `"I'll get this wrapped up here, it'll be a nice little bonus when this fella is behind bars."`,
          },
          {
            kind: 'approval',
            character: beishiJiName,
            amount: '1',
          },
          {
            kind: 'flag',
            flag: beishiJiAidFlag,
            value: `${beishiJiAidFlag} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'offering',
            text: `"Oh and here, I found this in their spatial ring. Not everything needs to be reported." She says as she winks at you.`,
          },
          {
            kind: 'dropItem',
            items: corruptDropsIV,
            count: '1',
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `A dastardely strike catches you off guard, sending you tumbling. ${beishiJiName} quickly acts, blasting the noble in to the dirt, before running over to you.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'stern',
            text: `"You need to pay more attention {forename}, otherwise how are you supposed to show off for me?" She asks while helping you up.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'laughing',
            text: `Laughing a bit at your wretched appearance, she continues. "In any case, this is a job done. I'll wrap things up here, thanks for your help {forename}. Next time, lets try to execute the plan a bit more smoothly though."`,
          },
        ],
      },
      {
        kind: 'setCustomCooldown',
        character: beishiJiName,
        customName: 'Noble Crackdown',
        cooldown: 3,
      },
    ],
  },
};

export const beishiJiAssistInteractionV: CustomCharacterInteractionBlock = {
  condition: '1',
  name: 'Noble Crackdown',
  icon: FrontHand,
  tooltip: 'Assist the takedown of a notorious corrupt noble',
  cooldown: 3,
  cooldownOnComplete: true,
  interaction: {
    condition: `month >= ${beishiJiAssistMonth}`,
    event: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"{forename}, its good to see you." ${beishiJiName} greets, as you approach. "I don't want to burden you, but I need a bit of help again, if you don't mind?"`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"Theres this tough character I've been instructed to handle, but after doing my research, I'm not sure I can handle it alone. Can you join me in bringing them to justice?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Maybe another time"`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'smiling',
                text: `"I understand {forename}, I'll figure something else out, no worries!"`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: `"Sure, let's go."`,
            children: [],
          },
        ],
      },
      {
        kind: 'flag',
        flag: beishiJiAssistMonth,
        value: 'month + 2',
        global: true,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Great, let's go take them out right away then!"`,
      },
      {
        kind: 'location',
        location: shenHendaCityName,
      },
      {
        kind: 'teamUp',
        character: beishiJiName,
      },
      {
        kind: 'combat',
        enemies: enemiesV,
        numEnemies: 1,
        victory: [
          {
            kind: 'text',
            text: `With a final decisive blow, the noble crumples to the ground unconscious.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'smiling',
            text: `"Nice! I'd expect nothing less from someone like you {forename}, you're so powerful!"`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'serious',
            text: `"I'll get this wrapped up here, it'll be a nice little bonus when this fella is behind bars."`,
          },
          {
            kind: 'approval',
            character: beishiJiName,
            amount: '1',
          },
          {
            kind: 'flag',
            flag: beishiJiAidFlag,
            value: `${beishiJiAidFlag} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'offering',
            text: `"Oh and here, I found this in their spatial ring. Not everything needs to be reported." She says as she winks at you.`,
          },
          {
            kind: 'dropItem',
            items: corruptDropsV,
            count: '1',
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `A dastardely strike catches you off guard, sending you tumbling. ${beishiJiName} quickly acts, blasting the noble in to the dirt, before running over to you.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'stern',
            text: `"You need to pay more attention {forename}, otherwise how are you supposed to show off for me?" She asks while helping you up.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'laughing',
            text: `Laughing a bit at your wretched appearance, she continues. "In any case, this is a job done. I'll wrap things up here, thanks for your help {forename}. Next time, lets try to execute the plan a bit more smoothly though."`,
          },
        ],
      },
      {
        kind: 'setCustomCooldown',
        character: beishiJiName,
        customName: 'Noble Crackdown',
        cooldown: 3,
      },
    ],
  },
};
