import { Quest } from '../../types/quest';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { tidaoFengName, corruptedTidaoFengName } from '../characters/characterNames';
import { fifthMountainName } from '../locations/locationNames';
import { tidaoFengDefeated } from './questFlags';

export const tidaoFengFinalConfrontationQuest: Quest = {
  name: 'The Corrupted Elder',
  description: `Tidao Feng has retreated to the remote peaks to complete her demonic transformation. She must be stopped before her power grows beyond all resistance.`,
  category: 'main',
  failureCondition: tidaoFengDefeated,
  steps: [
    {
      kind: 'condition',
      hint: `Reach ${realmToName['pillarCreation']} (${realmToTier['pillarCreation']}) to withstand the crushing qi of Fifth Mountain.`,
      completionCondition: `realm >= ${realms.indexOf('pillarCreation')}`,
    },
    {
      kind: 'event',
      hint: 'Seek out Tidao Feng in her mountain lair on Fifth Mountain.',
      completionCondition: tidaoFengDefeated,
      event: {
        location: fifthMountainName,
        steps: [
          {
            kind: 'updateCharacterDefinition',
            character: tidaoFengName,
          },
          {
            kind: 'text',
            text: `You climb the treacherous path up Fifth Mountain, following the trail of withered vegetation and corrupted qi that marks Tidao Feng's passage. The very air grows thick with malevolent energy as you ascend.`,
          },
          {
            kind: 'text',
            text: `At the summit, you find her. Tidao Feng stands at the centre of a massive ritual circle carved directly into the mountain's stone. Dark energy swirls around her form, and the remnants of what were once beautiful blossoms now writhe like living shadows at her feet.`,
          },
          {
            kind: 'speech',
            character: tidaoFengName,
            pose: 'smug',
            text: `"So, my former disciple comes to witness my ascension." Her voice carries an otherworldly echo, and when she turns to face you, her eyes burn with crimson fire. "How fitting that you should be here for my moment of triumph."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"You've fallen to corruption, Elder Feng. This isn't advancement, it's damnation."`,
                children: [
                  {
                    kind: 'speech',
                    character: tidaoFengName,
                    pose: 'laughing',
                    text: `"Damnation?" She laughs, the sound like breaking glass. "I have transcended the limitations that you and the sect cling to so desperately. The power of The Creator flows through me now!"`,
                  },
                ],
              },
              {
                text: `"The sect will never bow to you. Your ambition has led you astray."`,
                children: [
                  {
                    kind: 'speech',
                    character: tidaoFengName,
                    pose: 'smug',
                    text: `"The sect?" Her expression twists with contempt. "Those fools rejected true power in favour of their safe, slow cultivation. I will make them see the error of their ways."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `The corrupted blossoms around her feet begin to pulse with dark energy, and the very ground beneath your feet trembles with the force of her power. You can feel the twisted fragments of consumed souls swirling around her like a vortex of madness.`,
          },
          {
            kind: 'speech',
            character: tidaoFengName,
            pose: 'stern',
            text: `"You could have stood at my side, disciple. Your potential was... adequate. But you chose to spurn my guidance, to force me to seek power elsewhere. Now you face the consequences of that choice."`,
          },
          {
            kind: 'text',
            text: `Dark petals begin to rain from the sky, each one sharp as a blade and dripping with corrupted qi. There is no reasoning with her now.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Prepare for battle',
                children: [
                  {
                    kind: 'text',
                    text: `You steel yourself for what must be done. The woman who brought you to the sect, who once guided your early steps on the cultivation path, is gone. What stands before you now is a monster wearing her face.`,
                  },
                ],
              },
              {
                text: 'Try one last time to reach her humanity',
                children: [
                  {
                    kind: 'speech',
                    character: tidaoFengName,
                    pose: 'angry',
                    text: `"Humanity?" She spits, and the spittle hisses where it hits the stone. "I have evolved beyond such weakness. Your pathetic attempt at sentiment only proves how far beneath me you truly are."`,
                  },
                  {
                    kind: 'text',
                    text: `Any trace of the woman you once knew is buried beneath layers of corruption and madness. There is only one path forward now.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: tidaoFengName,
            pose: 'smug',
            text: `"Your soul will make a fine addition to my own. Perhaps in death, you will finally serve a purpose worthy of the power I once tried to grant you!"`,
          },
          {
            kind: 'text',
            text: `With those words, she raises her hands, and the ritual circle erupts with dark energy. The final confrontation begins.`,
          },
          {
            kind: 'fightCharacter',
            character: corruptedTidaoFengName,
            victory: [
              {
                kind: 'text',
                text: `With a final, agonising scream, Tidao Feng collapses to her knees. The dark energy surrounding her begins to dissipate, and for a moment, you catch a glimpse of the woman she once was. Proud, ambitious, but not yet lost to madness.`,
              },
              {
                kind: 'speech',
                character: tidaoFengName,
                pose: 'sad',
                text: `"I... I sought only to advance... to reach heights beyond imagination..." Her voice is weak now, the corruption fading from her eyes. "The power... it promised so much..."`,
              },
              {
                kind: 'text',
                text: `She raises a shaking hand to the sky, fingers spread wide as if to grasp the sun.`,
              },
              {
                kind: 'speech',
                character: tidaoFengName,
                pose: 'sad',
                text: `"I just wanted to advance. The Creator... someone had to rule, why not me... Why. Not. Me..."`,
              },
              {
                kind: 'text',
                text: `With her final words, the corruption consuming her body completes its work. Tidao Feng, Fifth Elder of the Nine Mountain Sect, crumbles to ash, carried away by the mountain wind. The ritual circle goes dark, and the oppressive energy that had settled over the peak finally lifts.`,
              },
              {
                kind: 'text',
                text: `You stand alone on the summit, watching as the person who set you on the path of ascension is carried away by the wind.`,
              },
              {
                kind: 'flag',
                flag: tidaoFengDefeated,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'tidaoFengBossDefeated',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The corrupted power proves too much. As you flee, you hear Tidao Feng's mad laughter echoing across the peaks.`,
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
