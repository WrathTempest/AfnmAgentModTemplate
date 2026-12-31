import { tr } from '../../../util/translation';
import { Quest } from '../../../types';
import { firstElderName } from '../../characters/firstElder';
import { eighthMountainName } from '../../locations/locationNames';
import { aberrantEnemies, grotesqueAberrant } from '../../monsters/bodyForging/grotesqueAberrant';
import { aberrantDefeated } from '../questFlags';

export const firstElderGuidance: Quest = {
  name: 'Return to the Root',
  description: tr(
    'The {char_firstElder} has offered to guide you in finding an infusion reagent to forge your muscles.',
    { char_firstElder: firstElderName },
  ),
  category: 'breakthrough',
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElderName,
      hint: tr('Speak to the {char_firstElder} about forging your muscles.', {
        char_firstElder: firstElderName,
      }),
      event: [
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'smiling',
          text: `"So, you have returned. Come, sit and ask your questions." The First Elder gestures to the cushion beside him.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"You offered to teach me about forging my muscles."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElderName,
          text: `"Muscles, then. You will need blood from a creature of the firmament. Handle it carefully. It is a potent forging reagent, but it will kill you if you mistake it for ordinary medicine."`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'pointing',
          text: tr(
            `"You can find it on the <loc>{loc_eighthMountain}</loc>, where reality has grown thin and the firmament presses close. Aberrations appear on those slopes, and a particular kind brings this poison with it. Seek one out and defeat it to recover what you need."`,
            { loc_eighthMountain: eighthMountainName },
          ),
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'stern',
          text: `"Keep to the lower slopes. The creatures near the peak could kill you before you raised a hand. Prepare your techniques before you set out, and leave yourself a way back. Even the beast you seek will be a hard fight."`,
        },
      ],
    },
    {
      kind: `event`,
      hint: tr(
        'The {char_firstElder} said to explore the {loc_eighthMountain} to find what you need to forge your muscles.',
        { char_firstElder: firstElderName, loc_eighthMountain: eighthMountainName },
      ),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: `You walk along the paths until you find a heavily shrouded area. Cutting through the brush and fog you find yourself in a space illuminated only by the twisting space and stars above.`,
          },
          {
            kind: 'text',
            text: `Just ahead you begin to hear the sound of scratching. Low at first, it slowly grows louder and louder until it's deafening. You frantically look around and find nothing and begin to notice the darkness creeping closer all around you.`,
          },
          {
            kind: 'text',
            text: `Just as you feel like you are about to be fully engulfed, you release your qi and dash backwards to the sound of screaming. Snapping your head up, you see a grotesque beast dragging one of its limbs on the ground towards you.`,
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [
              {
                kind: 'randomPhases',
                options: [...aberrantEnemies, grotesqueAberrant],
                phaseCount: 3,
                firstPool: [grotesqueAberrant],
              },
            ],
            victory: [
              {
                kind: 'text',
                text: `With one final blow, the beast shudders and stills. You slowly approach and circle it a few times to check if it is waiting to strike, but after close inspection you realize it is truly dead.`,
              },
              {
                kind: 'text',
                text: `Pulling out a vial you drain the beast of its blood, before turning and heading back down the mountain.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The beast strikes heavily, knocking you to the ground. In a last ditch effort you blast a desperate qi attack and flee. You exit the brush and rush down the mountain, worried the beast is giving chase. Looking back, you find the grove you exited has disappeared as if an illusion.`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: firstElderName,
      hint: tr('Return and speak to the {char_firstElder}.', { char_firstElder: firstElderName }),
      event: [
        {
          kind: 'text',
          text: tr('The {char_firstElder} looks up as you arrive.', {
            char_firstElder: firstElderName,
          }),
        },
        {
          kind: 'speech',
          character: firstElderName,
          text: `"So? Did you find anything of interest?" the First Elder says with a knowing look.`,
        },
        {
          kind: 'text',
          text: `You take out the bottle and present it to the elder.`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'offering',
          text: `The First Elder turns the bottle in his hands, then passes it back to you. "Yes. You found it quickly. Keep the stopper in while I explain how to use it."`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'stern',
          text: `"Taken alone, this blood is a deadly poison. Consume it with your primer during forging. Together they draw qi out through your blood as your old body breaks down. Follow the method carefully. Surviving the beast does not mean you can afford carelessness here."`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          text: `"The first to return after your body is destroyed will be your muscles, and all that was lost will be infused into those new muscles, able to wield qi to a level they never have before. If you endure, you will be far stronger than your peers, simply by surviving."`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'pointing',
          text: tr(
            `"If you find you need more, you'll have to wait. That poison is a fateful encounter brought with a particular aberration on the {loc_eighthMountain}. You will be notified when another has been spotted, however."`,
            { loc_eighthMountain: eighthMountainName },
          ),
        },
        {
          kind: 'flag',
          flag: aberrantDefeated,
          global: true,
          value: `1`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'smiling',
          text: `"You have done well. Go and prepare. Study the method until you understand each step, before you put it to the test."`,
        },
      ],
    },
  ],
  failureCondition: `realm > 1`,
  rewards: [],
};
