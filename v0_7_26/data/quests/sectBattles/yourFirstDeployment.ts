import { balanceBattleEnemy } from '../../../battle/enemyBalance';
import type { Quest } from '../../../types/quest';
import { sectBattleBuilds, sectBattleLoadout } from '../../../battle/sectBuilds';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';
import { jadeCanopy } from '../../items/battleTreasures/jadeCanopy';
import { curator } from '../../characters/curator';
import { innerMaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { thirdMountainName } from '../../locations/locationNames';
import {
  battleInstructionStarted,
  battleInstructionComplete,
  battleArtsLearned,
  battleArtsPrepared,
  battlePreparationStepsVersion,
} from '../../../battle/progressionFlags';
import type { BattleUnitDefinition, SectBattleBuild } from '../../../types/battle';

const fistDisciple: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Fist Disciple',
    realm: 'meridianOpening',
    primarySchool: 'fist',
    image: {
      idle: sectDiscipleVisuals.maleII.image,
      hit: sectDiscipleVisuals.maleII.hitImage,
      aggressive: sectDiscipleVisuals.maleII.aggressiveImage,
    },
    arts: sectBattleLoadout(sectBattleBuilds.fist[1], 'outerDisciple'),
  },
  { difficulty: 'medium' },
);

const bloodDisciple: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Blood Disciple',
    realm: 'meridianOpening',
    primarySchool: 'blood',
    image: {
      idle: sectDiscipleVisuals.femaleI.image,
      hit: sectDiscipleVisuals.femaleI.hitImage,
      aggressive: sectDiscipleVisuals.femaleI.aggressiveImage,
    },
    arts: sectBattleLoadout(sectBattleBuilds.blood[0], 'outerDisciple'),
  },
  { difficulty: 'medium' },
);

const cloudDisciple: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Cloud Disciple',
    realm: 'meridianOpening',
    primarySchool: 'cloud',
    image: {
      idle: sectDiscipleVisuals.maleI.image,
      hit: sectDiscipleVisuals.maleI.hitImage,
      aggressive: sectDiscipleVisuals.maleI.aggressiveImage,
    },
    arts: sectBattleLoadout(sectBattleBuilds.cloud[1], 'outerDisciple'),
  },
  { difficulty: 'medium' },
);

const blossomDisciple: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Blossom Disciple',
    realm: 'meridianOpening',
    primarySchool: 'blossom',
    image: {
      idle: sectDiscipleVisuals.femaleII.image,
      hit: sectDiscipleVisuals.femaleII.hitImage,
      aggressive: sectDiscipleVisuals.femaleII.aggressiveImage,
    },
    arts: sectBattleLoadout(sectBattleBuilds.blossom[0], 'outerDisciple'),
  },
  { difficulty: 'medium' },
);

const weaponDisciple: BattleUnitDefinition = {
  ...fistDisciple,
  name: 'Weapon Disciple',
  primarySchool: 'weapon',
  arts: sectBattleLoadout(sectBattleBuilds.weapon[0], 'outerDisciple'),
};

const trainingDisciple = (
  build: SectBattleBuild,
  visual: (typeof sectDiscipleVisuals)[keyof typeof sectDiscipleVisuals],
): BattleUnitDefinition => {
  const arts = sectBattleLoadout(build, 'outerDisciple');
  return {
    name: build.name,
    realm: 'meridianOpening',
    primarySchool: arts.martial.school,
    image: {
      idle: visual.image,
      hit: visual.hitImage,
      aggressive: visual.aggressiveImage,
    },
    arts,
  };
};

/** The demonstration always offers the same balanced squad, even in a small sect. */
const trainingDisciples: BattleUnitDefinition[] = [
  trainingDisciple(sectBattleBuilds.fist[0], sectDiscipleVisuals.maleI),
  trainingDisciple(sectBattleBuilds.fist[1], sectDiscipleVisuals.maleII),
  trainingDisciple(sectBattleBuilds.blood[0], sectDiscipleVisuals.femaleI),
  trainingDisciple(sectBattleBuilds.blood[1], sectDiscipleVisuals.maleIII),
  trainingDisciple(sectBattleBuilds.blossom[0], sectDiscipleVisuals.femaleII),
  trainingDisciple(sectBattleBuilds.blossom[1], sectDiscipleVisuals.femaleIII),
  trainingDisciple(sectBattleBuilds.cloud[0], sectDiscipleVisuals.maleIII),
  trainingDisciple(sectBattleBuilds.cloud[1], sectDiscipleVisuals.maleI),
  trainingDisciple(sectBattleBuilds.weapon[1], sectDiscipleVisuals.maleIII),
  trainingDisciple(sectBattleBuilds.celestial[0], sectDiscipleVisuals.femaleIII),
];

export const sectBattleIntroduction: Quest = {
  name: 'Your First Deployment',
  acceptFlags: { [battlePreparationStepsVersion]: 1 },
  description:
    'The Curator has summoned you to Third Mountain. Bring his letter to the Mission Hall.',
  category: 'main',
  steps: [
    {
      kind: 'event',
      hint: 'Meet the Curator at the Mission Hall.',
      event: {
        location: thirdMountainName,
        onCompleteFlags: [{ flag: battleInstructionStarted, value: 1 }],
        steps: [
          {
            kind: 'text',
            text: 'You enter the Mission Hall and find the Curator behind his counter. As you approach, you take out the letter the disciple brought you.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"I received this summons. You wanted to see me?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"Ah, {forename}, yes." The Curator sets his ledger aside and looks up at you. "I have been going through your mission reports. You have done well. Would you be willing to take on more responsibility?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"That depends. What did you have in mind?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: `The Curator draws a commission from the pile beside his ledger and turns it towards you. "As you know, the world is dangerous. There are many threats that cannot be faced by a single cultivator alone. Beast waves, realmbreaking beasts, enemy sects. For those challenges, we dispatch squads intended to work together."`,
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"You have proven yourself capable many times over. So, you are qualified to train to be a squad leader. For now just over outer disciples, but in time maybe you can find yourself leading far more."`,
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'serious',
            text: `He leans in. "Prove yourself in this too, and I surely see the path to Elder in your future. So, what do you say?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"I would be willing to lead them."',
                children: [],
              },
              {
                text: `"I would like to try, but I haven't led other disciples before."`,
                children: [
                  {
                    kind: 'speech',
                    character: curator.name,
                    pose: 'smiling',
                    text: 'He chuckles. "If you said you had I would call you a liar. No, you simply need to practise."',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: 'The Curator pulls a slip from a pile to his side and scrawls on it. "Go to the arena on Third Mountain, and use this to requisition some training disciples for a demonstration match. If you can lead them to victory, then I can mark you down for more... serious undertakings."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: `"Before you begin you will need to learn some battle arts of your own, suitable for use in mass combat. A few technique crystals should do it, just meditate upon them as you normally would. I'm sure a cultivator of your talents will be able to comprehend the rest."`,
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `He sits back, smiling. "I'm sure you won't disappoint, disciple {forename}. I look forward to hearing news of your victory."`,
          },
          {
            kind: 'text',
            text: 'He holds the slip out across the counter. You take it and step aside as the next disciple comes forward.',
          },
        ],
      },
    },
    {
      kind: 'condition',
      hint: 'Learn battle arts from technique crystals.',
      completionCondition: battleArtsLearned + ' >= 1',
    },
    {
      kind: 'condition',
      hint: 'Equip a Martial and a Special in Techniques > Battle Arts.',
      completionCondition: battleArtsPrepared,
    },
    {
      kind: 'event',
      hint: `Take the Curator's slip to the arena on Third Mountain and win a demonstration match.`,
      event: {
        location: thirdMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You reach the arena as two disciples exchange bows on the fighting ground. The official watching from a low desk beside the steps waves them clear, then turns to you as you approach.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"The Curator sent me to arrange a demonstration match."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: `You hold out the slip. The official takes it and reads the Curator's instructions.`,
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            nameOverride: 'Arena Official',
            text: '"Very well. We can arrange that." The official beckons a waiting disciple over. "Find us some available Outer Disciples. We have a squad match to run."',
          },
          {
            kind: 'text',
            text: 'A short while later, the disciple returns with some Outer Disciples. The official sends some to the far side of the ground. The Fist and Blood disciples stand in front, with the Cloud and Blossom disciples behind them. The available disciples gather beside you, waiting to be chosen.',
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'pointing',
            nameOverride: 'Arena Official',
            text: '"Choose your squad and give them their positions." The official takes his place beside the steps, clear of the fighting ground. "Begin when you are ready, and stop when I call the halt."',
          },
          {
            kind: 'battle',
            encounter: 'training',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 0,
            setup: {
              arena: 'trainingSand',
              location: thirdMountainName,
              capacity: 5,
              allies: [{ count: trainingDisciples.length, pool: trainingDisciples }],
              enemies: [
                balanceBattleEnemy(fistDisciple, { difficulty: 'easy' }),
                balanceBattleEnemy(bloodDisciple, { difficulty: 'easy' }),
                balanceBattleEnemy(cloudDisciple, { difficulty: 'mediumEasy' }),
                balanceBattleEnemy(blossomDisciple, { difficulty: 'mediumEasy' }),
                balanceBattleEnemy(weaponDisciple, { difficulty: 'mediumEasy' }),
              ],
            },
            victory: [
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                pose: 'shouting',
                nameOverride: 'Arena Official',
                text: '"Halt! That is enough." The official steps onto the ground as the last opposing disciple raises a hand in surrender. "The match goes to {forename}."',
              },
              {
                kind: 'text',
                text: 'The disciples lower their guards and help one another clear the ground. One of your opponents rubs a bruised shoulder before joining the others in a bow towards your squad.',
              },
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                nameOverride: 'Arena Official',
                text: `The official beckons you over to his desk and writes the result beneath the Curator's note. "Well done, {forename}. Take this back to the Curator and let him know how you got on." He holds the signed slip out to you.`,
              },
              {
                kind: 'text',
                text: 'You accept the slip and leave the arena as the official calls for the next pair.',
              },
            ],
            defeat: [
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                pose: 'shouting',
                nameOverride: 'Arena Official',
                text: '"Halt! The match is over." The official steps between the squads and waves your opponents back.',
              },
              {
                kind: 'text',
                text: 'Your opponents help the unsteady disciples towards the steps. Those who stayed beside you bring water to the people still sitting on the ground.',
              },
              {
                kind: 'speech',
                character: innerMaleSectDiscipleActor,
                pose: 'offering',
                nameOverride: 'Arena Official',
                text: `The official brings the Curator's slip back from his desk. "Give them a moment to recover. You can try again once you are ready." He offers it back to you. "Bring this with you and we will arrange another match."`,
              },
              {
                kind: 'text',
                text: 'You take the slip and leave with the disciples while the official calls for the next pair.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Report the result to the Curator in the Mission Hall.',
      event: {
        location: thirdMountainName,
        onCompleteFlags: [{ flag: battleInstructionComplete, value: 1 }],
        steps: [
          {
            kind: 'text',
            text: 'You return to the Mission Hall with the signed slip. The Curator is counting a stack of spirit stones behind his counter and holds up a finger as you approach.',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'offering',
            text: 'He finishes the count and slides the stones into a pouch. "Ah, {forename}. How did it go?"',
          },
          {
            kind: 'choice',
            choices: [
              { text: `"I won. Here is the official's report."`, children: [] },
            ],
          },
          {
            kind: 'text',
            text: 'You place the slip on the counter. The Curator picks it up and reads the result, a smile spreading across his face.',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `"Excellent. I knew you wouldn't disappoint." He enters the result in his ledger. "I can put you down for squad commissions now. Before you go, take this." He reaches beneath the counter and sets a jade tortoise beside the slip.`,
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"A battle treasure, for your first field command. It can help protect your squad whilst they fight."',
          },
          { kind: 'addItem', item: { name: jadeCanopy.name }, amount: '1' },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'pointing',
            text: '"Look through the vault commissions on the board. We post fresh ones every three months. Choose one you think you can handle, then come and see me about the disciples." He taps the signed slip. "I will expect another good report."',
          },
        ],
      },
    },
  ],
  rewards: [],
};
