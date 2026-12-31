import {
  innerMaleSectDiscipleActor,
  outerMaleSectDiscipleActor,
} from '../../sect/sectEventDiscipleActors';
import type { Quest } from '../../../types/quest';
import {
  lingfengBattleEnemy,
  shamenBattleEnemy,
  shasheBattleEnemy,
  stoneBeeBattleEnemy,
  zhiyanBattleEnemy,
} from '../../battles/sectBattleMonsters';
import { curator } from '../../characters/curator';
import {
  thirdMountainName,
  nineMountainSectName,
  shenHendaSectBranchName,
  northernWastesName,
} from '../../locations/locationNames';
import {
  battleLifesavingUnlocked,
  battleLifesavingTrialStarted,
} from '../../../battle/progressionFlags';

const halls = [
  thirdMountainName,
  nineMountainSectName,
  shenHendaSectBranchName,
];

export const sectBattleLifesavingQuest: Quest = {
  name: 'Bring Them Home',
  category: 'main',
  description: `Rescue a group of disciples whose beast hunt has left them trapped with their wounded.`,
  steps: [
    {
      kind: 'event',
      hint: `Speak to the Curator about the missing disciples.`,
      locations: halls,
      event: {
        location: thirdMountainName,
        onCompleteFlags: [{ flag: battleLifesavingTrialStarted, value: 1 }],
        steps: [
          {
            kind: 'text',
            text: `You find the two disciples at the Mission Hall counter. The injured one is sitting on a stool, his bandaged arm resting in his lap. His companion steps aside as you approach.`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"{forename}, a moment, please." The Curator gestures towards the two disciples. "They went hunting with six others. Those six are still out there, and some of them are badly hurt."`,
          },
          {
            kind: 'choice',
            choices: [{ text: `"What happened to them?"`, children: [] }],
          },
          {
            kind: 'speech',
            character: outerMaleSectDiscipleActor,
            pose: 'worried',
            nameOverride: 'Sect Disciple',
            text: `"More beasts came while we were fighting. We tried to withdraw, but some of the others could barely move. We raised a formation around them." He rests a hand on his companion's shoulder. "The two of us managed to get clear, but we could not carry anyone else through with us."`,
          },
          {
            kind: 'choice',
            choices: [{ text: `"How badly are they hurt?"`, children: [] }],
          },
          {
            kind: 'speech',
            character: outerMaleSectDiscipleActor,
            pose: 'worried',
            nameOverride: 'Sect Disciple',
            text: `"Three can barely stand. The others are feeding qi into the formation to keep the beasts out."`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"I can have disciples ready to go with you. Will you take a party out to them?"`,
          },
          {
            kind: 'choice',
            choices: [
              { text: `"Yes. Have them meet me at the gate."`, children: [] },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'examining',
            text: `The Curator writes out an assignment and passes it to a disciple waiting beside the counter. "Find disciples for a rescue party. Have them meet {forename} at the gate." He gestures towards the disciple standing beside the stool. "He can show you where they were hunting."`,
          },
          {
            kind: 'text',
            text: `The disciple waits for you by the doors while his companion is helped off the stool and towards the healer.`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Lead a party to rescue the trapped disciples.`,
      locations: halls,
      event: {
        location: thirdMountainName,
        steps: [
          {
            kind: 'text',
            text: `Your guide stops beside a rock and points ahead. Six disciples are huddled inside a pale barrier, with beasts pressing against it from several sides. One of the disciples kneels over a formation core on the ground. He raises a hand when he sees you.`,
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'shouting',
            nameOverride: 'Wounded Disciple',
            text: `"Senior! Over here!" The disciple keeps one hand on the core as a beast strikes the barrier above him. "We cannot carry the wounded through them. Please help us!"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Keep the formation up. We will deal with the beasts."`,
                children: [],
              },
            ],
          },
          {
            kind: 'battle',
            encounter: 'lifesavingTrial',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'wasteDunes',
              location: northernWastesName,
              capacity: 10,
              enemies: [
                shamenBattleEnemy,
                shasheBattleEnemy,
                lingfengBattleEnemy,
                lingfengBattleEnemy,
                stoneBeeBattleEnemy,
                stoneBeeBattleEnemy,
                zhiyanBattleEnemy,
                zhiyanBattleEnemy,
              ],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: `Once the beasts are dead, the barrier fades. Your companions go forward to help the wounded onto makeshift stretchers. The disciple beside the core reaches towards you with his free hand, keeping the other pressed beneath his torn robe.`,
              },
              {
                kind: 'text',
                text: `His knees buckle as you help him up. You ease him against a rock while he draws a sharp breath. Qi gathers beneath his hand, and the trembling in his legs gradually stops.`,
              },
              {
                kind: 'choice',
                choices: [{ text: `"Can you walk?"`, children: [] }],
              },
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                pose: 'weary',
                nameOverride: 'Wounded Disciple',
                text: `"Give me a moment." He keeps his palm pressed to his side. "I had a little qi set aside for that. I would have been on the ground back there otherwise."`,
              },
              {
                kind: 'text',
                text: `Once he can walk, you put companions beside him and the other wounded disciples. Your party escorts all six back to the sect, where healers meet the stretchers at the gates.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `You call your party back. Your guide helps a wounded disciple towards the road while the six trapped cultivators remain inside their formation.`,
              },
              {
                kind: 'speech',
                character: outerMaleSectDiscipleActor,
                nameOverride: 'Sect Disciple',
                text: `"This way, senior. We can get your wounded back along the road." Your guide points the way you came. "Please come back for the others. Their formation is still holding."`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Return to the Mission Hall and reflect on the rescue.`,
      locations: halls,
      event: {
        location: thirdMountainName,
        steps: [
          {
            kind: 'text',
            text: `After leaving the rescued disciples with the healers, you return to the Mission Hall. The Curator puts down his brush as you reach the counter.`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"You are back, {forename}. Did you reach them?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"All six are back. The wounded are with the healers."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Good. Thank you, {forename}." He crosses the six names off his list and puts it beneath the ledger.`,
          },
          {
            kind: 'text',
            text: `Back in your quarters, you sit down to cultivate. You recall the wounded disciple leaning against the rock, drawing on qi he had kept ready even while he could barely stand.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Examine how to keep qi ready when your defences fail.`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: `You draw a small reserve aside from your usual circulation and try to hold it apart. It scatters when you begin another form. You slow the movement and try again. Each change of form draws the prepared qi back into the main flow.`,
          },
          {
            kind: 'text',
            text: `You try a shorter circulation, keeping the prepared qi close instead of drawing it through the whole sequence. This time it stays in place when you change forms. You repeat the movement, then try another, keeping the reserve intact throughout.`,
          },
          {
            kind: 'flag',
            flag: battleLifesavingUnlocked,
            value: '1',
            global: true,
          },
          {
            kind: 'text',
            text: `<gold>✦ <b>Lifesaving Slot Unlocked</b> ✦</gold><br/><br/>You can now learn Lifesaving arts from technique crystals and equip them in <gold>Techniques > Battle Arts</gold>.`,
            sfx: 'MasteryUnveil',
          },
        ],
      },
    },
  ],
  rewards: [],
};
