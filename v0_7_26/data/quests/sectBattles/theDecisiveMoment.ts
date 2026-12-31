import {
  coreMaleSectDiscipleActor,
  innerMaleSectDiscipleActor,
} from '../../sect/sectEventDiscipleActors';
import type { Quest } from '../../../types/quest';
import { balanceBattleEnemy } from '../../../battle/enemyBalance';
import {
  lingfengBattleEnemy,
  shamenBattleEnemy,
  shasheBattleEnemy,
  shujingOscillatorBattleEnemy,
  stoneBeeBattleEnemy,
  zhiyanBattleEnemy,
} from '../../battles/sectBattleMonsters';
import { shujingShatteringWave } from '../../battleArts/monster/oscillator/shujingShatteringWave';
import {
  sectMonsterLeaderFinishers,
  sectMonsterLeaderUtilities,
} from '../../battleArts/monster/sectMonsterLoadouts';
import { curator } from '../../characters/curator';
import {
  thirdMountainName,
  nineMountainSectName,
  shenHendaSectBranchName,
  northernWastesName,
} from '../../locations/locationNames';
import {
  battleFinishersUnlocked,
  battleFinisherTrialStarted,
} from '../../../battle/progressionFlags';
import type { BattleUnitDefinition } from '../../../types/battle';

const halls = [
  thirdMountainName,
  nineMountainSectName,
  shenHendaSectBranchName,
];

// The player has reached Pillar Creation, but the assigned disciples fight at
// Core Formation and the player's Finisher is still locked. The pursuit builds
// through three groups, ending with a Pillar Creation leader using its full kit.
const pursuingShamen = balanceBattleEnemy(shamenBattleEnemy, {
  difficulty: 'medium',
  profile: 'durable',
});
const pursuingShashe = balanceBattleEnemy(shasheBattleEnemy, {
  difficulty: 'medium',
  profile: 'durable',
});
const pursuingLingfeng = balanceBattleEnemy(lingfengBattleEnemy, {
  difficulty: 'medium',
  profile: 'striker',
});
const pursuingZhiyan = balanceBattleEnemy(zhiyanBattleEnemy, {
  difficulty: 'medium',
  profile: 'balanced',
});
const pursuingStoneBee = balanceBattleEnemy(stoneBeeBattleEnemy, {
  difficulty: 'mediumEasy',
  profile: 'striker',
});
const baseOscillator = shujingOscillatorBattleEnemy;
const pursuingOscillator: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseOscillator, {
    difficulty: 'veryhard',
    profile: 'durable',
  }),
  name: `${baseOscillator.name}:leader`,
  displayName: baseOscillator.displayName ?? baseOscillator.name,
  arts: {
    ...baseOscillator.arts,
    special: shujingShatteringWave,
    utility: sectMonsterLeaderUtilities.oscillator,
    finisher: sectMonsterLeaderFinishers.oscillator,
  },
  scale: (baseOscillator.scale ?? 1) * 1.7,
  collisionScale: (baseOscillator.scale ?? 1) * 1.15,
};

export const sectBattleFinisherQuest: Quest = {
  name: 'The Decisive Moment',
  category: 'main',
  description:
    'Hold back the beasts following a retreating force until its wounded can be escorted to safety.',
  steps: [
    {
      kind: 'event',
      hint: 'Speak to the Curator about the retreating defenders.',
      locations: halls,
      event: {
        location: thirdMountainName,
        onCompleteFlags: [{ flag: battleFinisherTrialStarted, value: 1 }],
        steps: [
          {
            kind: 'text',
            text: `The Curator is listening to a mud-spattered scout when you arrive at the Mission Hall. He beckons you over, and the scout turns from the counter to make room for you.`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"{forename}. I have had word from one of our expeditions. They have been forced to withdraw with their wounded." He gestures towards the scout. "Tell {forename} what you told me."`,
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'weary',
            nameOverride: 'Expedition Scout',
            text: `"We lost the camp. The captain got the wounded onto carts, but the beasts followed us onto the road. Every time our people stop to fight, the carts have to wait for them."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Can the carts get through if we take over the fighting?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            nameOverride: 'Expedition Scout',
            text: `"Yes, senior. That is what the captain sent me to ask for. They can move the wounded if another party holds the road behind them."`,
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'serious',
            text: `"I am assembling a relief party. A larger one this time." The Curator rests his brush across the inkstone. "Will you lead them?"`,
          },
          {
            kind: 'choice',
            choices: [
              { text: `"I will. Have the scout come with us."`, children: [] },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"Of course. I will have the disciples meet you at the gate." He pulls a fresh sheet towards him and begins writing the assignment. The scout waits beside you until you are ready to leave.`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: "Take a squad from the Mission Hall to cover the defenders' withdrawal.",
      locations: halls,
      event: {
        location: thirdMountainName,
        steps: [
          {
            kind: 'text',
            text: `The scout leads your party past carts carrying wounded cultivators. At the back of the column, their captain is helping two bearers settle a stretcher between them. The scout calls him over to you.`,
          },
          {
            kind: 'speech',
            character: coreMaleSectDiscipleActor,
            nameOverride: 'Escort Captain',
            text: `"You are the relief? Good." The captain points back along the road, where beasts are emerging from behind a bend. "They keep coming in separate groups. We have barely had time to move between attacks."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Get your people moving. We will take over here."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: coreMaleSectDiscipleActor,
            pose: 'shouting',
            nameOverride: 'Escort Captain',
            text: `"I will send word when the last cart is through." He calls the remaining bearers to their feet, and the carts move away along the road ahead of your party.`,
          },
          {
            kind: 'battle',
            encounter: 'finisherTrial',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 3,
            setup: {
              arena: 'wasteDunes',
              location: northernWastesName,
              capacity: 12,
              enemies: [
                pursuingShamen,
                pursuingShashe,
                pursuingStoneBee,
                pursuingZhiyan,
                pursuingShamen,
                pursuingShashe,
                pursuingStoneBee,
                pursuingZhiyan,
              ],
              waves: [
                {
                  delay: 20,
                  units: [
                    pursuingShamen,
                    pursuingLingfeng,
                    pursuingStoneBee,
                    pursuingStoneBee,
                    pursuingShamen,
                    pursuingLingfeng,
                    pursuingStoneBee,
                    pursuingStoneBee,
                  ],
                },
                {
                  delay: 40,
                  units: [
                    pursuingShashe,
                    pursuingLingfeng,
                    pursuingZhiyan,
                    pursuingZhiyan,
                    pursuingShashe,
                    pursuingLingfeng,
                    pursuingZhiyan,
                    pursuingOscillator,
                  ],
                },
              ],
              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: `The road falls quiet after the last attack. Your disciples lower their hands, but you can still sense how strongly their qi is circulating after the long fight. You turn as the scout comes running back along the track, raising a hand to you.`,
              },
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                pose: 'shouting',
                nameOverride: 'Expedition Scout',
                text: `"The last cart is clear! The captain has everyone together. You can bring your party down now."`,
              },
              {
                kind: 'text',
                text: `You gather your disciples and follow him back to the column. The wounded are moving again, with enough cultivators beside the carts to help push them. Your party escorts them for the rest of the journey to the sect.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The escort captain halts the carts as you pull your party back down the road. The disciples walking beside them turn to face the pursuing beasts.`,
              },
              {
                kind: 'speech',
                character: coreMaleSectDiscipleActor,
                pose: 'shouting',
                nameOverride: 'Escort Captain',
                text: `"Behind the carts! Get your wounded out of their way." The captain moves forward to join the guard. "We will hold here. Come back as soon as you can."`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Return to the Mission Hall and reflect on the battle.`,
      locations: halls,
      event: {
        location: thirdMountainName,
        steps: [
          {
            kind: 'text',
            text: `You return to the Mission Hall after seeing the expedition through the gates. The Curator has its departure list open beside his ledger. He looks up as you approach.`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"{forename}. How did you find them?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"We took over from their rear guard. The carts and the wounded are back at the sect."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `The Curator closes the list. "Thank you, {forename}. I will send someone to take the captain's report once he has seen to his people."`,
          },
          {
            kind: 'text',
            text: `You leave the hall. Later, at the arena, you take an empty patch of ground and begin a familiar battle art. You recall the qi still circulating through your disciples after the long fight. Perhaps you could gather that sustained effort into a stronger release.`,
          },
          {
            kind: 'text',
            text: `At the end of the sequence, you feel the qi still in motion. You guide it into the next repetition instead of letting it settle. Pressure builds along your arms, then the flow breaks apart as you change forms. You stop and begin again.`,
          },
          {
            kind: 'text',
            text: `You slow the transition and follow the qi through it. After several repetitions, you can keep the growing reserve intact as you move from one art to another.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Try directing the accumulated qi into one art.`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: `You work through the familiar form again, guiding the reserve into it as you release. The force runs through your arms and leaves them shaking. You settle your breathing before trying again, adjusting the form to carry more qi. With each attempt, you learn to draw more of the accumulated force into that final release.`,
          },
          {
            kind: 'flag',
            flag: battleFinishersUnlocked,
            value: '1',
            global: true,
          },
          {
            kind: 'text',
            text: `<gold>✦ <b>Finisher Slot Unlocked</b> ✦</gold><br/><br/>You can now learn Finisher arts from technique crystals and equip them in <gold>Techniques > Battle Arts</gold>.`,
            sfx: 'MasteryUnveil',
          },
        ],
      },
    },
  ],
  rewards: [],
};
