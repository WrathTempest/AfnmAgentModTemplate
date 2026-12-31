import { EnemyEntity } from '../../types/entity';
import { Buff } from '../../types/buff';
import { GameEvent, TriggeredEvent } from '../../types/event';
import silverMothNestIcon from '../../assets/locations/icon/silverMothNest.png';
import { suLianhuaName } from '../characters/roamingSeniors/suLianhua';
import {
  baiShuren,
  luoZhelan,
  qiaoMingshu,
  renChao,
  renChaoName,
} from '../characters/roamingSeniors/suLianhuaDisciples';
import {
  suLianhuaStory,
  suLianhuaStudyQuestName,
} from '../characters/roamingSeniors/roamingSeniorFlags';
import { heianForestName, silverMothNestName } from '../locations/locationNames';
import { tournamentBloodIII } from '../monsters/tournament/bloodIII/tournamentBloodIII';
import { tournamentBloodIV } from '../monsters/tournament/bloodIV/tournamentBloodIV';
import { tournamentBlossomIII } from '../monsters/tournament/blossomIII/tournamentBlossomIII';
import { tournamentBlossomIV } from '../monsters/tournament/blossomIV/tournamentBlossomIV';
import { tournamentCelestialIII } from '../monsters/tournament/celestialIII/celestialIII';
import { tournamentCelestialIV } from '../monsters/tournament/celestialIV/celestialIV';
import { tournamentCloudIII } from '../monsters/tournament/cloudIII/cloudIII';
import { tournamentCloudIV } from '../monsters/tournament/cloudIV/cloudIV';
import { tournamentCloudII } from '../monsters/tournament/cloudII/cloudII';
import { tournamentFistIV } from '../monsters/tournament/fistIV/fistIV';
import { tournamentWeaponIII } from '../monsters/tournament/weaponIII/weaponIII';
import { tournamentWeaponIV } from '../monsters/tournament/weaponIV/weaponIV';

const oppenentsBF: EnemyEntity[] = [...tournamentCloudII].map((build) => ({
  ...build,
  name: renChaoName,
  image: renChao.image,
  defensiveImage: { image: renChao.image },
  offensiveImage: { image: renChao.image },
  hitImage: { image: renChao.image },
}));
const baiShurenQiCondensationOpponents: EnemyEntity[] = [
  ...tournamentCelestialIII,
  ...tournamentCloudIII,
].map((build) => ({
  ...build,
  name: baiShuren.name,
  image: baiShuren.image,
  defensiveImage: { image: baiShuren.image },
  offensiveImage: { image: baiShuren.image },
  hitImage: { image: baiShuren.image },
}));
const qiaoMingshuQiCondensationOpponents: EnemyEntity[] = [
  ...tournamentBloodIII,
  ...tournamentWeaponIII,
].map((build) => ({
  ...build,
  name: qiaoMingshu.name,
  image: qiaoMingshu.image,
  defensiveImage: { image: qiaoMingshu.image },
  offensiveImage: { image: qiaoMingshu.image },
  hitImage: { image: qiaoMingshu.image },
}));
const renChaoQiCondensationOpponents: EnemyEntity[] = [
  ...tournamentBlossomIII,
  ...tournamentCloudIII,
].map((build) => ({
  ...build,
  name: renChao.name,
  image: renChao.image,
  defensiveImage: { image: renChao.image },
  offensiveImage: { image: renChao.image },
  hitImage: { image: renChao.image },
}));
const luoZhelanCoreFormationOpponents: EnemyEntity[] = [
  ...tournamentBlossomIV,
  ...tournamentFistIV,
].map((build) => ({
  ...build,
  name: luoZhelan.name,
  image: luoZhelan.image,
  defensiveImage: { image: luoZhelan.image },
  offensiveImage: { image: luoZhelan.image },
  hitImage: { image: luoZhelan.image },
}));
const baiShurenCoreFormationOpponents: EnemyEntity[] = [
  ...tournamentCelestialIV,
  ...tournamentCloudIV,
].map((build) => ({
  ...build,
  name: baiShuren.name,
  image: baiShuren.image,
  defensiveImage: { image: baiShuren.image },
  offensiveImage: { image: baiShuren.image },
  hitImage: { image: baiShuren.image },
}));
const qiaoMingshuCoreFormationOpponents: EnemyEntity[] = [
  ...tournamentBloodIV,
  ...tournamentWeaponIV,
].map((build) => ({
  ...build,
  name: qiaoMingshu.name,
  image: qiaoMingshu.image,
  defensiveImage: { image: qiaoMingshu.image },
  offensiveImage: { image: qiaoMingshu.image },
  hitImage: { image: qiaoMingshu.image },
}));

export const silverMothMeditation: Buff = {
  name: 'Silver Moth Meditation',
  icon: silverMothNestIcon,
  canStack: true,
  stats: {
    power: { value: 0.15, stat: 'power' },
    barrierMitigation: { value: 15, stat: undefined },
    protection: { value: 15, stat: undefined },
  },
  stacks: 60,
  stacksAreMonths: true,
  persistence: {
    persistAfterCombat: true,
    decayPerMonth: 1,
  },
};

export const suLianhuaDiscovery: GameEvent = {
  location: heianForestName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: 'White light breaks through the wet canopy as you follow the tracks through Heian Forest. You stop and raise a hand against the glare. Around you, branches crack beneath fleeing beasts, and the ground trembles beneath your feet.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'You are following fresh tracks through Heian Forest, the forest cold and wet around you. Then, between one moment and the next, the forest disappears. A flash of white light so bright it sears through your eyes, even as you close them. You let out a cry, the sounds of collapsing figures crashing through the stillness all around you. The light fades to silver as you fall to one knee, arm raised to shield yourself.',
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: "A column of silver light rises above the trees. You recognise the qi pouring through it as that of another cultivator's inner world. Birds scatter from the canopy beneath it as you turn towards the source.",
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Your sight returns slowly, to reveal something new. The sky above the forest now hosts a vast column of light, stretching high into the sky. Birds pour from the broken trees beneath it, colliding as they flee. Qi pulses from it, thrumming through the forest and calling to you. Calling strongly.',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'You begin to make your way towards the light. All around you the forest is unnaturally still, undergrowth broken from the passage of beasts fleeing the scene. Then, eventually, you break out into a wide clearing.',
    },
    {
      kind: 'location',
      location: silverMothNestName,
    },
    { kind: 'unlockLocation', location: silverMothNestName },
    {
      kind: 'text',
      text: 'Hanging in the air is a brass ring taller than the surrounding trees. Through it you can see something else, another world of pale trees beneath a white sky. Silver moths pour through the ring, thick as a cloud. A woman in white floats beneath it, her robes hanging still in the rushing air. One hand reaches into the other sky while the other guides dark soil into the clearing. Wherever her fingers turn, the earth rolls level and roots close over it.',
    },
    {
      kind: 'text',
      text: 'A flying sword soars over the canopy and strikes the edge of the silver light. Its forward rush turns straight down. The woman riding it bends her knees as the blade drops beside you, followed by three more cultivators from other directions. Each wears different robes emblazoned with the sigils of various sects. Nine Mountains, Jade Serpent, Heavenly Sword, and Azure Dragon.',
    },
    {
      kind: 'setMultiCharacter',
      left: [suLianhuaName],
      right: [qiaoMingshu.name, luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'bowing',
      nameOverride: qiaoMingshu.name,
      text: `The first rider steps into the mud and bows towards the woman among the rings. "Senior. Qiao Mingshu of the Jade Serpent Sect pays her respects."`,
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      nameOverride: 'Woman in White',
      text: `The woman closes two fingers, cutting a watercourse through the new soil below her. "Su Lianhua. Stay where you are. Your qi has reached far enough, and I do not need interruptions at such a critical time."`,
    },
    {
      kind: 'speech',
      character: luoZhelan.name,
      pose: 'bowing',
      nameOverride: luoZhelan.name,
      text: `A woman in white and gold steps down from her sword and bows beside Qiao Mingshu. "Luo Zhelan of the Nine Mountain Sect pays her respects. If Senior requires hands, ours are at your disposal."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: 'Luo Zhelan turns towards you and bows just as deeply. "Honoured Senior. Forgive me, I was watching the grove." The others turn with her, their hands clasped as they bow.',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              text: 'Su Lianhua glances from the disciples to you. "Please give me a moment to finish moving these trees. Then we can speak."',
            },
          ],
        },
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: 'Luo Zhelan recognises your cultivation and bows to you. "Senior. It is good to have someone of your standing here."',
            },
          ],
        },
        {
          condition: 'realm > meridianOpening',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: 'Luo Zhelan inclines her head to you. "Senior. Luo Zhelan, of the Nine Mountains."',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'The last cloud of moths spills through the standing ring and folds into a single spiral above the new grove. One moth slips out of the turn. It skims past Qiao Mingshu, crosses the boundary, and catches on your sleeve.',
    },
    {
      kind: 'text',
      text: 'Su Lianhua closes her raised hand. Thousands of wings hang open above the clearing, lights glinting off the watercourse now carved through the soil. Only the moth on your sleeve continues to move, its antennae brushing the cloth.',
    },
    {
      kind: 'text',
      text: 'Su Lianhua descends slowly, her robes fluttering around her. The wet ground firms into pale stone beneath her feet. She reaches out a hand, and the moth on your sleeve flutters away to land on her outstretched fingers. Turning, she flicks it over to join with the rest.',
    },
    {
      kind: 'text',
      text: 'The other two arrivals, two men, hop off their swords and step forward to speak, but stop as Su Lianhua holds up a hand.',
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `"Quiet." She says, her voice cold. "I will have need of your services soon, so observe."`,
    },
    {
      kind: 'text',
      text: 'The boiling cloud of moths slowly settles, the flying creatures landing on every available surface, turning the whole forest a shimmering silver. Minutes pass as you all stand there, watching the wonderous display. Eventually, it is Su Lianhua who breaks the silence.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: 'Su Lianhua turns to the four disciples. "You wish to prove yourself useful? Step forward."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `"You wish to prove yourself useful? Step forward."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      pose: 'bowing',
      nameOverride: baiShuren.name,
      text: `The man in cold grey bows beside his grounded blade. "Bai Shuren, Heavenly Sword Sect. What does Senior require from us?"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'pointing',
              text: 'Su Lianhua turns to the four disciples and points to a slab of stone emerging from the mud. "My moths have been too sheltered. Too coddled. They must experience the world. The cultivation of others. You will show yourselves to them, upon that slab, once they have truely settled. In one year." She holds up a hand, eyes flashing. "No higher than Meridian Opening. I warn you."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'pointing',
              text: `Su Lianhua points to a slab of stone emerging from the mud. "My moths have been too sheltered. Too coddled. They must experience the world. The cultivation of others. You will show yourselves to them, upon that slab, once they have truely settled. In one year." She holds up a hand, eyes flashing. "No higher than Meridian Opening. I warn you."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > meridianOpening',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm > lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'bowing',
                      text: 'Su Lianhua bows to you with her hands clasped. "Senior, I would welcome your opinion. I am trying to create true life. I brought these moths into Linghe to see whether they can develop minds of their own. Would you care to watch?"',
                    },
                  ],
                },
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: 'Su Lianhua comes to stand beside you. "Another Life Flourishing cultivator. Good. I am trying to create true life, and I would value your thoughts on where I have gone wrong."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: 'Su Lianhua studies you for a moment. "Pillar Creation. Then you have begun forming your own world. Come and watch. In time you will have to create life within it, and these moths still do only what I made them to do. I want them to develop minds of their own."',
                    },
                  ],
                },
                {
                  condition: 'realm >= coreFormation',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"At Core Formation, your qi would overwhelm this brood. You may watch from outside the grove. I want to see whether they can learn from someone other than their creator."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: `Su Lianhua turns to you. "You are already beyond that. You may return to watch, but keep your qi contained. They have only just arrived."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'examining',
              text: '"They eat, breed, and die. Yet every action follows an instinct I gave them. I can make a more elaborate creature, but I still decide everything it will do. How would you begin teaching one to think for itself?"',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"You might be deciding too much for them. Even here, you have brought their trees and chosen who they will meet."',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'stern',
                      text: '"Would you have me turn them loose in the forest? They have lived their whole lives under my care. I want to give them unfamiliar experiences without killing them before they can learn from any of it."',
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: '"Keep them safe, but give them time to do something you have not asked of them."',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              text: '"Time, then. A year here before the disciples return. I can watch how they live in Linghe, and whether they begin to act differently from one another. Will you return to see what they have become?"',
                            },
                          ],
                        },
                        {
                          text: '"A creature that has always been protected has had little reason to make a decision."',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: 'Su Lianhua looks towards the forest beyond the grove. "Danger might force them to try something new. Or simply make them flee by instinct. I will consider it, once they have had time to live here."',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: '"How will you distinguish a decision of their own from an instinct you have forgotten giving them?"',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: '"That is the difficulty. A movement I did not expect could still come from something I put into them. I need to see them remember an experience and use it when they meet something different."',
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: '"Then repeating a trick will prove very little. They need to find another use for what they have learned."',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              text: '"Agreed. I can give them an instinct for almost any task. I want to see one recognise when that instinct is useless and try something else. I would welcome your judgement when we have more to observe."',
                            },
                          ],
                        },
                        {
                          text: '"Watch them individually. If they have different experiences, they should have different things to learn."',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: '"Yes. I have spent so long making each brood alike that I may be overlooking the differences. That one came to your sleeve while the others stayed together. I should pay attention if it does so again."',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: renChao.name,
      pose: 'bowing',
      nameOverride: renChao.name,
      text: `The man in deep blue bows. "Ren Chao, of the Azure Dragon. I will fulfill your wishes, Senior."`,
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      pose: 'stern',
      text: `"Back off, water boy. The Heavenly Sword was here first."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: 'Luo Zhelan lowers her voice and bows towards you. "I hope our conduct will reflect well on the sect, Senior."',
            },
          ],
        },
        {
          condition: 'realm > meridianOpening',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              text: 'Luo Zhelan glances towards you. "Our senior can speak for themselves. I will stand for the Nine Mountains in the selection."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              text: `"No, the Nine Mountains were. In fact, theres two of us here." She says, gesturing at you. "You are outnumbered."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'angry',
              text: '"Enough!" Su Lianhua fixes her gaze on the four disciples. "I must leave, my cultivation disturbs their rest. You will settle it between yourselves, <i>without</i> disturbing the moths. Am I understood? Return in one year, and you will be rewarded."',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: 'She turns back to you. "If you can spare the time, I would be glad to discuss what we find when they have settled."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'angry',
              text: `"Enough!" Su Lianhua's gaze flickers over you all. "I must leave, my cultivation disturbs their rest. You will settle it between yourselves, <i>without</i> disturbing the moths. Am I understood? Return in one year, and you will be rewarded."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'bowing',
      text: `"Of course, Senior!" The Jade Serpent disciple says, her words echoed by the others.`,
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `"Good. I will be watching." She says. Then, she shimmers and vanishes, nothing but the wind left behind by her passing.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [qiaoMingshu.name],
      right: [luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      text: `"So, I guess we will meet back here in a year." She says, looking over the others. "I think this should be a secret kept between us, don't you? One of us should claim the prize of the favour of the Senior."`,
    },
    {
      kind: 'speech',
      character: renChao.name,
      text: `"Agreed. A tournament then, between us. To show which of us is the best suited to the task."`,
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      pose: 'smiling',
      text: `"I'm in, and I won't lose. Look forward to witnessing my triumph next year."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > meridianOpening',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'bowing',
                      text: 'Qiao Mingshu bows to you before she puts away her sword. "If your affairs allow you to return, Senior, we would be honoured to have you watch."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'bowing',
                      text: '"Will you be joining us, Senior?" Qiao Mingshu bows to you with her hands clasped. "I would value your judgement of the matches."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      text: `Qiao Mingshu turns to you. "You will come back, won't you? Someone ought to remember what he just said."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I would hate to miss his triumph."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'bowing',
                              text: 'Bai Shuren bows, his hands pressed firmly together. "I will do my best to give you a match worth watching, Senior."',
                            },
                          ],
                        },
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'bowing',
                              text: '"Thank you, Senior. I will do my best."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'smiling',
                              text: `"Then I shall see you here."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"I would like to see more of Su Lianhua's work."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: qiaoMingshu.name,
                              pose: 'bowing',
                              text: '"Of course, Senior. We will keep the path clear for you both."',
                            },
                          ],
                        },
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: qiaoMingshu.name,
                              pose: 'bowing',
                              text: '"Of course, Senior. I hope we may listen when you discuss it."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: qiaoMingshu.name,
                              pose: 'smiling',
                              text: `"So would I. How often do we get to watch someone bring a forest out of a ring?"`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    { kind: 'quest', quest: suLianhuaStudyQuestName },
    {
      kind: 'text',
      text: 'One by one the others mount their swords and fly off into the sky, leaving you along in the clearing.',
    },
    { kind: 'flag', flag: suLianhuaStory, value: '1', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'suLianhuaDiscovery' },
  ],
};

export const suLianhuaFirstSelection: GameEvent = {
  location: silverMothNestName,
  steps: [
    {
      kind: 'text',
      text: 'The pale path through Heian Forest brings you back to the Silver Moth Nest. Since you were last here pale saplings have crowded the clearing and silver moths have covered their trunks. The stone slab at its centre has spread into a broad platform, with a thin line of silver light marking its edge. Qiao Mingshu, Luo Zhelan, Bai Shuren, and Ren Chao wait beside it.',
    },
    {
      kind: 'setMultiCharacter',
      left: [qiaoMingshu.name, luoZhelan.name],
      right: [baiShuren.name, renChao.name],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: 'Luo Zhelan steps away from the platform and bows deeply to you. The others follow, leaving the space beside the grove clear. "Welcome, honoured Senior. We are ready whenever you wish to watch."',
            },
          ],
        },
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'bowing',
              text: '"Welcome, Senior." Luo Zhelan bows to you before turning to Qiao Mingshu. "We are all here. You had a proposal?"',
            },
          ],
        },
        {
          condition: 'realm > meridianOpening',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'smiling',
              text: '"Good to see you, Senior." Luo Zhelan makes room beside the platform. "Qiao, you had a proposal?"',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'smiling',
              text: `"Good, we're all here. So, Qiao. You had a proposal?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'smiling',
      text: `"Sparring of course!" She says, revealing five stones in her palm and a cloth bag. Two bear a circle, two bear a cross, and one is blank. "Matching marks fight. The blank waits until the other matches are settled. Meridian Opening and below, as Senior Su said." She looks around.`,
    },
    {
      kind: 'flag',
      flag: 'playerWon',
      value: '0',
      global: false,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm <= meridianOpening',
          children: [
            {
              kind: 'speech',
              character: baiShuren.name,
              text: `Bai Shuren peers into the empty bag. "If you kept the blank in your sleeve, I am telling Senior Su."`,
            },
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'offering',
              text: `"Then check my sleeves." Qiao Mingshu pours the stones in the bag and shakes it vigorously. Then she turns to you and holds out the bag.`,
            },
            {
              kind: 'text',
              text: 'You draw the blank. Bai Shuren faces Qiao Mingshu first, while Luo Zhelan and Ren Chao take the second match. The first match is fast. A mere three strikes are exchanged before Qiao sends Bai flying back with a blast of blood, the man bouncing off a tree before sprawling to the ground.',
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              pose: 'weary',
              text: `Bai Shuren scrapes mud from one sleeve, glowering. "My foot slipped."`,
            },
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'smiling',
              text: `"Your whole body slipped." Luo Zhelan steps onto the platform to face Ren Chao.`,
            },
            {
              kind: 'text',
              text: 'Their match lasts longer. Techniques flash between them in a dazzling display, until finally Luo falls under an onslaught of lightning.',
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'smiling',
              text: `"Looks like its you and me now."`,
            },
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'smug',
              text: `"Prepare to lose."`,
            },
            {
              kind: 'text',
              text: 'Wind meets blood, lightning against blade. The fight goes back and forth, until eventually Qiao falls, leaving Ren victorious.',
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'weary',
              text: `Ren Chao turns to you, still breathing hard. "That leaves us. Just give me a moment." He pulls a vial of something from his spatial ring and drinks it, all signs of exhaustion fleeing him in an instant. "Right then, ready?"`,
            },
            {
              kind: 'combat',
              enemies: oppenentsBF,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: renChao.name,
                  pose: 'weary',
                  text: `"Ah!" He cries out as he falls. "You got me there. Fine, you win."`,
                },
                {
                  kind: 'flag',
                  flag: 'playerWon',
                  value: '1',
                  global: false,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: renChao.name,
                  pose: 'laughing',
                  text: `"Yes! Victory is mine!"`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'smiling',
                      text: 'Qiao Mingshu puts the blank stone away and tips the marked stones into the bag. "Four competitors. Please watch from wherever you wish, Senior. We will leave you plenty of room."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'pointing',
                      text: 'Qiao Mingshu puts the blank stone away and shakes the marked stones in the bag. "Four competitors, then. There is a clear view from this side, Senior, if you would care to watch."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'pointing',
                      text: `Qiao Mingshu puts the blank stone back into her ring. "Four of us, with you above the limit." She tips the marked stones into the bag and shakes it. "Come round this side. You will have a better view, and Bai will have someone to impress."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: 'Bai Shuren faces Qiao Mingshu first, while Luo Zhelan and Ren Chao take the second match. The first match is fast. A mere three strikes are exchanged before Qiao sends Bai flying back with a blast of blood, the man bouncing off a tree before sprawling to the ground.',
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              pose: 'weary',
              text: `Bai Shuren scrapes mud from one sleeve, glowering. "My foot slipped."`,
            },
            {
              kind: 'speech',
              character: luoZhelan.name,
              pose: 'smiling',
              text: `"Your whole body slipped." Luo Zhelan steps onto the platform to face Ren Chao.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Qiao was quicker."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'weary',
                              text: 'Bai Shuren gets to his feet before answering you. "Yes, Senior. I left myself open."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'smiling',
                              text: `"I noticed. From rather close up."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"Should I leave this part out when I describe your triumph?"`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'bowing',
                              text: 'Bai Shuren rises and bows to you, mud dripping from his sleeve. "Senior is kind to spare me."',
                            },
                          ],
                        },
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              pose: 'bowing',
                              text: '"I would be grateful, Senior."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: baiShuren.name,
                              text: `Bai Shuren looks up at you. "I would appreciate that."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: 'Their match lasts longer. Techniques flash between them in a dazzling display, until finally Luo falls under an onslaught of lightning.',
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'smiling',
              text: `"Looks like its just you and me now."`,
            },
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'smug',
              text: `"Prepare to lose."`,
            },
            {
              kind: 'text',
              text: 'Wind meets blood, lightning against blade. The fight goes back and forth, until eventually Qiao falls, leaving Ren victorious.',
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'laughing',
              text: `"Yes! Victory is mine!"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'setCharacter',
      character: renChao.name,
    },
    {
      kind: 'text',
      text: "Ren Chao's shout is still echoing through the clearing when every moth leaves the trees. Silver wings close over the sky, blotting out the sun as the swarm turns above the platform. A brass ring opens through the centre of it, revealing pale trees beneath a white sky. Su Lianhua steps through, and the pressure of her arrival drives the moths flat against the branches. Cracks race across the stone beneath your feet.",
    },
    {
      kind: 'setMultiCharacter',
      left: [suLianhuaName],
      right: [qiaoMingshu.name, luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'examining',
      text: `Su Lianhua looks over the broken branches and churned mud around the platform. "Crude, but decisive." She lowers one hand. The bent trees pull themselves upright, torn roots sinking back into the earth as bark closes over their trunks. "The winner will step forward."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'You cross the silver line. The stone repairs itself ahead of you, each crack closing before your foot reaches it. The last one seals beneath your feet as you reach the centre of the platform.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'setCharacter',
              character: renChao.name,
            },
            {
              kind: 'text',
              text: 'Ren Chao steps over the silver line. The stone repairs itself ahead of him, each crack closing before his foot reaches it. The last one seals beneath his feet as he reaches the centre of the platform.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      text: `"Sit. Cultivate as you would in solitude, and do not stop until I command it." Su Lianhua raises a finger towards the moth-covered trees. "They have known only the qi I gave them. Now they will know yours."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            { kind: 'pose', character: suLianhuaName, pose: 'examining' },
            {
              kind: 'text',
              text: 'You sit at the centre of the platform and settle your breathing. Qi gathers with each turn of your cultivation, stirring the nearest moths from the branches. They circle once before landing across your knees, shoulders, and outstretched hands. More descend with every breath, until the weight of them presses cold through your robes.',
            },
            {
              kind: 'text',
              text: 'Silver light begins to move beneath their wings. It enters through your skin in hundreds of fine threads and catches against the qi already moving through your body. Your next cycle drags at the new strands. They tighten around it, holding the qi together until it returns denser than before. A thin silver film spreads across your skin and hardens each time your pulse strikes it.',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `Su Lianhua closes her hand. The moths tear away from you, leaving silver light threaded beneath your skin. Her gaze follows it through your arms, cold and clinical, until she eventually looks away.`,
            },
            {
              kind: 'createBuff',
              buff: silverMothMeditation,
              amount: '60',
              persistBeyondEvent: true,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'setCharacter',
              character: renChao.name,
            },
            {
              kind: 'text',
              text: 'Ren Chao sits at the centre of the platform and begins to cultivate. Qi rolls from him in steady waves, stirring the nearest moths from the branches. They circle him once, then settle across his robes until only his face remains uncovered. Silver light gathers beneath their wings and sinks into his body in hundreds of fine threads.',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `Su Lianhua closes her hand. The moths tear away from Ren Chao, leaving silver light threaded beneath his skin.`,
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'bowing',
              text: `Ren Chao opens his eyes and bows from where he sits. "Thank you, Senior."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Su Lianhua draws several of the moths into one of the rings around her arm. Through its narrow opening, you see them settle among the pale trees of that other place. The remaining brood pours back into the grove, covering the branches in silver once more.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'examining',
              text: 'Su Lianhua holds the ring level with your eyes. "They approached him, gathered qi, and returned to the trees. Everything I made them to do. They can survive away from me, but I have seen nothing here that suggests they thought about what they were doing."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"You gave them a familiar task. What happens when their instincts are not enough?"',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"That is what I intend to try next. A predator from Linghe, which they have never encountered. I want to see whether they can learn from surviving an attack, rather than flee in the same way each time."',
                    },
                  ],
                },
                {
                  text: '"Will you bring them home to see whether they remember living here?"',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"Yes. If their experience here matters, I want to see whether it changes how they behave at home. A mind must be able to keep what it has learned when its surroundings change."',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'thoughtful',
              text: '"Hmm." She says, her eyes distant. "It is... insufficient. I suppose we shall try again." She turns to the four disciples. "Return in two years. Qi Condensation will be the limit for the next selection. Maybe with a stronger base we will get a stronger reaction."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'thoughtful',
              text: `"Hmm." She says, her eyes distant. "It is... insufficient. I suppose we shall try again." She turns to you all. "Return in two years. Qi Condensation will be the limit for the next selection. Maybe with a stronger base we will get a stronger reaction."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > qiCondensation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"Would you join me again in two years? I intend to bring a predator here, and I would like your judgement on whether they learn from the encounter."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"Come back in two years. Watch from beside me. You should be able to follow how they use the qi they take."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'stern',
                      text: `"You will remain outside the grove." Su Lianhua looks towards you. "Come and watch. You have seen them feed. Next time you will see what they do when something feeds on them."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'The brass ring rises around Su Lianhua and closes above her head. And then she is gone. Bai Shuren pushes himself away from the tree, while Qiao Mingshu retrieves the marked stones from the mud and begins counting them into her bag.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > qiCondensation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'bowing',
                      text: 'Ren Chao bows to you before calling his sword. "Thank you for attending, Senior. If you return, I hope to show you a better match."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'bowing',
                      text: '"I hope we will see you again, Senior. If you noticed a fault in my techniques, I would be grateful to hear it."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      text: `Ren Chao stops beside you on his way to his sword. "Well, I hope you will come. I would like someone to see me win who is willing to admit it."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm > meridianOpening',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'smiling',
                      text: `"Qi Condensation next time. That puts you within the limit, if you are still there in two years." Ren Chao grins at you. "I had better practise."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'smiling',
                      text: `"So, I guess see you in a couple years."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    { kind: 'flag', flag: suLianhuaStory, value: '2', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'suLianhuaFirstSelection' },
  ],
};

export const suLianhuaSecondSelection: GameEvent = {
  location: silverMothNestName,
  steps: [
    {
      kind: 'text',
      text: 'The path through Heian Forest has narrowed beneath two years of new growth. Pale branches tug at your robes until you push through the last screen of leaves and enter the Silver Moth Nest. Qiao Mingshu and Luo Zhelan are waiting where the pale trees thin out. Ren Chao arrives from the opposite path, followed by Bai Shuren on a flying sword that drops neatly into the wet leaves.',
    },
    {
      kind: 'setMultiCharacter',
      left: [qiaoMingshu.name, luoZhelan.name],
      right: [baiShuren.name, renChao.name],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'bowing',
              text: 'Qiao Mingshu steps forward and bows deeply to you. Luo Zhelan joins her while the two men bow their heads. "Honoured Senior. Thank you for making time for us."',
            },
          ],
        },
        {
          condition: 'realm > qiCondensation',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'bowing',
              text: 'Qiao Mingshu bows as you approach. "Welcome back, Senior. We are about to draw for the matches."',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      text: `Bai Shuren steps off his sword and sends it into its sheath with a flick of two fingers. "Two years, and none of you had the decency to fall behind."`,
    },
    {
      kind: 'speech',
      character: renChao.name,
      text: `Lightning cracks between Ren Chao's fingers. "Good. I wanted another match."`,
    },
    {
      kind: 'speech',
      character: luoZhelan.name,
      text: `Luo Zhelan looks at the lightning. "So did I."`,
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      text: `Bai Shuren rests one hand on his sword. "Fight each other, then. I have plans for Qiao."`,
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'smiling',
      text: `"You had plans last time." Qiao Mingshu takes the cloth bag from her spatial ring and shows you five numbered stones.`,
    },
    { kind: 'flag', flag: 'playerWon', value: '0', global: false },
    { kind: 'flag', flag: 'suLianhuaSecondRoundOne', value: '0', global: false },
    { kind: 'flag', flag: 'suLianhuaSecondRoundTwo', value: '0', global: false },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm <= qiCondensation',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              text: `Qiao Mingshu drops the stones into the bag and shakes it. "One and two fight first. Three takes the winner. Four and five settle the other side."`,
            },
            {
              kind: 'text',
              text: 'Qiao Mingshu offers the bag around. You draw the stone marked one. Bai Shuren draws two, Qiao three, Luo four, and Ren five.',
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              pose: 'stern',
              text: `Bai Shuren calls his sword back out of its sheath. "First match, then."`,
            },
            {
              kind: 'combat',
              enemies: baiShurenQiCondensationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: baiShuren.name,
                  pose: 'weary',
                  text: `Bai Shuren catches his sword before it buries itself in the roots behind him. He lands hard on one knee and raises his empty hand. "I yield."`,
                },
                {
                  kind: 'flag',
                  flag: 'suLianhuaSecondRoundOne',
                  value: '1',
                  global: false,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: baiShuren.name,
                  pose: 'smiling',
                  text: `Bai Shuren draws his sword back and waits until you sit up among the leaves. "First round is mine."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'bowing',
                      text: 'Qiao Mingshu returns one stone to her ring and puts the other four in the bag. "With your leave, Senior, we will begin. One faces two, three faces four, then the final."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'smiling',
                      text: 'Qiao Mingshu puts four stones in the bag. "We would welcome your advice afterwards, Senior. One faces two, three faces four, then the final."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      text: `Qiao Mingshu returns one stone to her spatial ring and drops the other four into the bag. "You are above Qi Condensation, so we will have to settle this ourselves." She shakes the bag. "One faces two, three faces four, then the winners take the final. You can judge whether any of us have improved."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'text',
              text: 'Bai Shuren draws the stone marked one, Qiao Mingshu two, Luo Zhelan three, and Ren Chao four.',
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'suLianhuaSecondRoundOne == 1',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'pointing',
              text: `Qiao Mingshu walks between the trees while Luo Zhelan presses a recovery pill into your hand. "I drew three. Come back when you can stand straight."`,
            },
            { kind: 'changeHp', amount: 'maxhp' },
            {
              kind: 'combat',
              enemies: qiaoMingshuQiCondensationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: qiaoMingshu.name,
                  pose: 'weary',
                  text: `Qiao Mingshu wipes blood from the corner of her mouth and lowers her blades. "Fine. Go on."`,
                },
                {
                  kind: 'flag',
                  flag: 'suLianhuaSecondRoundTwo',
                  value: '1',
                  global: false,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: qiaoMingshu.name,
                  text: `Qiao Mingshu waits until you have risen before recalling her blades. "Better than last time. Still mine."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Bai Shuren swallows a recovery pill and follows Qiao Mingshu between the trees. Cold light fills the branches above him, but Qiao catches the first beam against a curtain of blood. Three narrow blades follow its edge and stop at his throat. Bai raises his empty hand.',
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              text: `Bai Shuren returns his sword to its sheath. "That was considerably worse than the tree."`,
            },
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'smiling',
              text: `"You stayed upright this time."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Luo Zhelan and Ren Chao move deeper into the grove. Luo crosses the space between them in a single bound, one fist driving through the rain Ren calls between the trees. Pale petals stream from her sleeve and stick to the wet trunks. Ren gives ground until blue flowers open beneath the leaves behind her. They burst as Luo steps among them, throwing up a wall of cloud that hurls her against a tree and pins her there.',
    },
    {
      kind: 'speech',
      character: luoZhelan.name,
      text: `Luo Zhelan pulls a blue flower from her hair and crushes it between her fingers. "I hate fighting cloud cultivators."`,
    },
    {
      kind: 'speech',
      character: renChao.name,
      text: `"We know." Ren Chao turns back towards the others.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > qiCondensation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      pose: 'bowing',
                      text: 'Luo Zhelan brushes the petals from her collar and approaches with her hands clasped. "May I ask your advice, Senior? I kept advancing, but he had flowers waiting wherever I stepped."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      pose: 'bowing',
                      text: 'Luo Zhelan bows her head to you. "Senior, could you tell me where I went wrong? I thought I had him retreating."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      pose: 'weary',
                      text: `Luo Zhelan turns to you, still picking blue petals from her collar. "Go on, then. You watched the whole thing. Where did I go wrong?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"You kept following him into the rain."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: luoZhelan.name,
                              pose: 'bowing',
                              text: '"Yes, Senior. I took his retreat for an opening."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: luoZhelan.name,
                              text: `"He kept backing away!"`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: renChao.name,
                              pose: 'bowing',
                              text: 'Ren Chao inclines his head to you. "That was what I was trying to draw her into, Senior."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: renChao.name,
                              pose: 'smiling',
                              text: `"And I was very grateful that you followed."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"You could try making him come to you."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: luoZhelan.name,
                              pose: 'bowing',
                              text: '"I see, Senior. I could have held my ground and made him spend qi reaching me."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: luoZhelan.name,
                              pose: 'smiling',
                              text: `"I would be standing here until the next selection."`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: renChao.name,
                              text: '"I would have had to leave the rain behind me. Senior is right."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: renChao.name,
                              pose: 'laughing',
                              text: `"Possibly. I had a very comfortable spot."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'suLianhuaSecondRoundTwo == 1',
          children: [
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'smiling',
              text: `Ren Chao waits while you swallow another recovery pill. "You have already fought twice. I will give you as long as you need."`,
            },
            { kind: 'changeHp', amount: 'maxhp' },
            {
              kind: 'combat',
              enemies: renChaoQiCondensationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: renChao.name,
                  pose: 'laughing',
                  text: `Ren Chao lands flat among the leaves and remains there, staring up through the branches. Then he laughs. "Again. Fine, you win."`,
                },
                { kind: 'flag', flag: 'playerWon', value: '1', global: false },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: renChao.name,
                  pose: 'offering',
                  text: `Ren Chao lets the cloud holding you against the roots disperse, then offers you his hand. "You nearly made it."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Qiao Mingshu meets Ren Chao in the final. Her blades shear through the first bank of cloud and draw blood from his shoulder, but blue flowers have already rooted in the drops scattered across the leaves. They open together. The cloud returns from every side and slams Qiao against a pale trunk. Her blades fall into the undergrowth, and she raises one hand.',
            },
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'laughing',
              text: `Ren Chao raises both arms. "Victory is mine! Again!"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'A shriek cuts across the last echoes of the fight. The moths vanish from the branches in a rush, packing themselves beneath leaves and inside hollows. High above them, a brass ring opens across the sky. A wenziao falls through headfirst, beating its wings against threads of silver light wound around its legs and proboscis. Su Lianhua descends behind it with those threads looped around one finger.',
    },
    {
      kind: 'setMultiCharacter',
      left: [suLianhuaName],
      right: [qiaoMingshu.name, luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `Su Lianhua draws the wenziao down until its wingbeats tear leaves from the nearest trees. "The winner will enter the grove and cultivate. Whatever this creature does, you will not break your cycle."`,
    },
    { kind: 'pose', character: suLianhuaName, pose: 'examining' },
    {
      kind: 'text',
      text: 'Silver light rises between the trees around the inner grove, sealing the moths and the wenziao inside.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'thoughtful',
              text: 'Su Lianhua joins you outside the enclosure, the silver threads still looped around her finger. "I caught this wenziao in Linghe. If I made a predator myself, I would be deciding how it hunts, just as I decided how the moths feed. I want them to encounter a creature whose actions I have not decided. Whatever they learn from it will come from their experience here."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"You told Ren Chao to keep cultivating so the moths would have a steady supply of qi."',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'examining',
                      text: '"Exactly. If he attacks the beast, the sudden release of qi might scatter them. I want to see how they escape the wenziao using the qi they have already gathered."',
                    },
                  ],
                },
                {
                  text: '"When will you stop it?"',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"Once I have seen how they try to escape. I can pull the beast back from anywhere within those walls. Letting it eat the rest of the brood would serve no purpose."',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'A gap opens in the wall of light for you. You sit beneath the first pale tree and begin to cultivate. Qi rolls through the grove with each cycle, drawing the moths from beneath the leaves. They settle across your shoulders and arms, their wings lifting and falling with your breath. Silver threads sink through your robes and catch against the qi moving beneath them.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'A gap opens in the wall of light for Ren Chao and closes behind him. You stand beside the others as he sits beneath the first pale tree and begins to cultivate. Qi rolls through the grove with each cycle, drawing the moths from beneath the leaves. They settle across his shoulders and arms, their wings lifting and falling with his breath. Silver threads sink through his robes and catch against the qi moving beneath them.',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Su Lianhua slips the threads from the wenziao. The beast drops through the canopy and tears a moth from the air on its first pass. One silver wing hangs almost in half as the moth tumbles between the roots. The wenziao turns after the wounded light, folds its wings, and drives its proboscis towards the ground.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'The moths covering you lift together, pulling fine strands of qi from your body as they scatter. Silver flashes across six empty trunks. The wenziao tears away from the wounded moth and follows the brighter lights, driving its proboscis into bark coated with wing dust. The rest of the brood buries itself beneath the wet leaves.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'The moths covering Ren Chao lift together, pulling fine strands of qi from his body as they scatter. Silver flashes across six empty trunks. The wenziao tears away from the wounded moth and follows the brighter lights, driving its proboscis into bark coated with wing dust. The rest of the brood buries itself beneath the wet leaves.',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Su Lianhua crooks one finger. The wenziao rips free of the trunk and flies backwards into her palm, shrinking with every frantic beat of its wings. A brass ring closes around it when it is no larger than a fly.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'The scattered moths return to you and settle over the silver threads beneath your skin. Your cultivation draws them tighter with every cycle, until the light hardens around the qi moving through your body.',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `"Enough." Su Lianhua closes her hand, and the moths lift from you.`,
            },
            {
              kind: 'createBuff',
              buff: silverMothMeditation,
              amount: '60',
              persistBeyondEvent: true,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'The scattered moths return to Ren Chao and settle over the silver threads beneath his skin. His cultivation draws them tighter with every cycle, until the light hardens around the qi moving through his body.',
            },
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `"Enough." Su Lianhua closes her hand, and the moths lift from Ren Chao.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'The wounded moth crawls from between the roots. Su Lianhua offers it one hand, but it struggles past her fingers and reaches you instead. Its damaged wing drags across your sleeve as it lands.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'The wounded moth crawls from between the roots. Su Lianhua offers it one hand, but it struggles past her fingers and crosses the boundary towards you. Its damaged wing drags across your sleeve as it lands.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'examining',
      text: `Su Lianhua lifts the moth from your sleeve and turns its torn wing towards the light. "Interesting. They hid after a single attack." Her eyes lift to you. "And this one remembers you."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > qiCondensation',
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Why come to me? Ren Chao was the one feeding it."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: '"I cannot explain that yet. Leaving qi on the trunks lured the beast away, so I can understand why they did it. But once the beast was gone, this one came to you instead of returning to Ren Chao for more qi."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              text: `"Yes. And you stayed outside." Su Lianhua lowers the moth towards your sleeve, then draws it back. "I will have to watch that."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"It went past your hand to reach me."`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              text: 'Su Lianhua holds her finger between you and the grove. "Ren Chao fed it. I removed the danger. It passed us both. I would like to repeat this with you in another position, to see whether it recognises you or simply returns to the same place."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'examining',
                              text: `"I saw." Su Lianhua turns the moth on her finger until it faces you. "It has become quite insistent."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: 'The moth disappears into the ring around her wrist. Su Lianhua addresses the four disciples. "Return in three years. Core Formation or below for the final selection. I want them strong enough for the final trial."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `The moth disappears into the ring around her wrist. "Return in three years. Core Formation or below for the final selection. I want them strong enough for the final trial."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > coreFormation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: '"If you return, would you help me find out whether it recognises you? Watch from outside the grove as you did today, then move to the other side so we can see whether the moth comes to you there."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'pointing',
                      text: `"That includes you, {forename}. Stand outside as you did today. I want to see where it goes when I bring it back."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm > qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: `"You may enter that selection if you are still within the limit. If you advance, come to watch. I want to see how this moth behaves around you."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'The silver threads gather around Su Lianhua and pull her back through the open ring. It closes behind her, taking the pressure and the captive wenziao with it. The moths stay hidden beneath the wet leaves. Qiao Mingshu begins collecting the marked stones from the undergrowth.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'speech',
              character: renChao.name,
              pose: 'weary',
              text: `Ren Chao rubs mud from the back of his robe. "Three matches. Next time, I am drawing the first stone."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: renChao.name,
              text: `Ren Chao reaches for the cloth bag. "I will keep these for next time."`,
            },
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              text: `Qiao Mingshu closes her fist around them. "You absolutely will not."`,
            },
          ],
        },
      ],
    },
    { kind: 'flag', flag: suLianhuaStory, value: '3', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'suLianhuaSecondSelection' },
  ],
};

export const suLianhuaThirdSelection: GameEvent = {
  location: silverMothNestName,
  steps: [
    {
      kind: 'text',
      text: "The path into the Silver Moth Nest has vanished beneath three years of growth. Pale branches lock together above you, heavy with so many moths that their wings hide the sky. Familiar voices carry between the trunks. Qiao Mingshu, Luo Zhelan, Bai Shuren, and Ren Chao are gathered where the trees open around a patch of wet ground. Six blades float behind Qiao Mingshu. Rain turns around Ren Chao in a broad circle without touching the leaves, and cold sunlight runs along the edge of Bai Shuren's sword.",
    },
    {
      kind: 'setMultiCharacter',
      left: [qiaoMingshu.name, luoZhelan.name],
      right: [baiShuren.name, renChao.name],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: baiShuren.name,
              pose: 'bowing',
              text: 'Bai Shuren lowers his sword as he sees you and bows with the others. "Honoured Senior. It is a privilege to have you here."',
            },
          ],
        },
        {
          condition: 'realm > coreFormation',
          children: [
            {
              kind: 'speech',
              character: baiShuren.name,
              pose: 'bowing',
              text: 'Bai Shuren lowers his sword to bow to you. "Senior. Welcome back."',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      text: `Bai Shuren looks from the rain to Qiao Mingshu's blades. "All this because none of us wants to be the one who falls behind."`,
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'smiling',
      text: `"You say that as though you haven't enjoyed it."`,
    },
    {
      kind: 'speech',
      character: baiShuren.name,
      text: `"I didn't say that." Bai Shuren points his sword at the cloth bag in Qiao Mingshu's hand. "I am not opening the matches again."`,
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'smug',
      text: `"Then draw better."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > coreFormation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      pose: 'bowing',
                      text: 'Luo Zhelan bows to you with her hands clasped. "If you can spare a word on my technique afterwards, Senior, I would be grateful."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      pose: 'bowing',
                      text: '"I would be grateful for your judgement of my match, Senior. I have been working on getting within reach before my opponent can strike."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: luoZhelan.name,
                      text: `Luo Zhelan looks you over. "I would have liked a match with you. Another time, when I can make it worth your while."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'bowing',
                      text: 'Ren Chao bows to you in turn. "As would I, Senior."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: renChao.name,
                      pose: 'smiling',
                      text: `"You could start by beating me."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: luoZhelan.name,
              text: `Luo Zhelan rolls her shoulders as she looks at you. "I want {forename} this time."`,
            },
            { kind: 'speech', character: renChao.name, pose: 'laughing', text: `"Take it up with the bag."` },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Qiao Mingshu empties the numbered stones from the cloth bag into her palm.',
    },
    { kind: 'flag', flag: 'playerWon', value: '0', global: false },
    { kind: 'flag', flag: 'suLianhuaThirdRoundOne', value: '0', global: false },
    { kind: 'flag', flag: 'suLianhuaThirdRoundTwo', value: '0', global: false },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm <= coreFormation',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              text: `Qiao Mingshu drops all five stones into the bag. "One and two open. Three takes the winner. Four and five settle the other side."`,
            },
            {
              kind: 'text',
              text: 'The bag passes from hand to hand. You draw the stone marked one. Luo Zhelan draws two, Bai Shuren three, Ren Chao four, and Qiao Mingshu five.',
            },
            {
              kind: 'speech',
              character: luoZhelan.name,
              text: `Luo Zhelan closes her fist around the second stone. "Finally."`,
            },
            {
              kind: 'combat',
              enemies: luoZhelanCoreFormationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: luoZhelan.name,
                  text: `Luo Zhelan catches herself against a pale trunk and raises one hand. "Good fight."`,
                },
                {
                  kind: 'flag',
                  flag: 'suLianhuaThirdRoundOne',
                  value: '1',
                  global: false,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: luoZhelan.name,
                  pose: 'offering',
                  text: `Luo Zhelan lowers her hands and offers you her forearm. "Good fight."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      text: 'Qiao Mingshu puts four stones into the bag. "Please take your place by the grove, Senior. We will conduct the draw here. One faces two, three faces four, then the final."',
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      pose: 'bowing',
                      text: 'Qiao Mingshu puts four stones into the bag and bows her head to you. "May we ask you to witness the draw, Senior? One faces two, three faces four, then the final."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: qiaoMingshu.name,
                      text: `Qiao Mingshu returns one stone to her spatial ring and drops the other four into the bag. "Four competitors. One faces two, three faces four, then the winners take the final." She holds the bag out to you. "Would you hold this for us? Bai might stop complaining about the draw."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'text',
                      text: 'You watch Qiao Mingshu pass the bag around. Luo Zhelan draws the stone marked one, Bai Shuren two, Ren Chao three, and Qiao Mingshu four.',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'text',
                      text: 'You take the bag and hold it open for each of them. Luo Zhelan draws the stone marked one, Bai Shuren two, Ren Chao three, and Qiao Mingshu four.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'suLianhuaThirdRoundOne == 1',
          children: [
            {
              kind: 'speech',
              character: baiShuren.name,
              text: `Bai Shuren waits beneath the trees while Ren Chao gives you a recovery pill. "We meet again."`,
            },
            { kind: 'changeHp', amount: 'maxhp' },
            {
              kind: 'combat',
              enemies: baiShurenCoreFormationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: baiShuren.name,
                  pose: 'weary',
                  text: `Bai Shuren's sword drops point-first into the mud. He leaves it there and raises an empty hand. "I yield."`,
                },
                {
                  kind: 'flag',
                  flag: 'suLianhuaThirdRoundTwo',
                  value: '1',
                  global: false,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: baiShuren.name,
                  pose: 'offering',
                  text: `Bai Shuren lowers his sword and offers you his hand. "Mine this time."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: "Luo Zhelan meets Bai Shuren among the pale trees. Her fists tear through two banks of cloud before a white sun opens above Bai's sword. Its light fixes Luo's shadow across the roots. She strains against it until one knee strikes the ground, then raises her hand.",
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              text: `Bai Shuren lets the white sun close. "That makes up for last time."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Ren Chao fills the far side of the grove with rain. Blue flowers open wherever it strikes the ground, hiding him behind wet petals and cloud. Qiao Mingshu opens one palm. Blood runs between her fingers and along the six blades behind her. They cut through the flowers at their stems, divide the falling rain, and stop around Ren with every point turned towards his throat.',
    },
    {
      kind: 'speech',
      character: renChao.name,
      pose: 'smiling',
      text: `Ren Chao raises both hands. "I preferred the last draw."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'suLianhuaThirdRoundTwo == 1',
          children: [
            {
              kind: 'speech',
              character: qiaoMingshu.name,
              pose: 'smiling',
              text: `Qiao Mingshu waits while you swallow another recovery pill. Her six blades turn slowly behind her. "Ready?"`,
            },
            { kind: 'changeHp', amount: 'maxhp' },
            {
              kind: 'combat',
              enemies: qiaoMingshuCoreFormationOpponents,
              numEnemies: 1,
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: qiaoMingshu.name,
                  text: `Qiao Mingshu steps back and lowers her hands. "You win."`,
                },
                { kind: 'flag', flag: 'playerWon', value: '1', global: false },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: qiaoMingshu.name,
                  text: `Qiao Mingshu holds her next attack and waits for your answer. "Yield."`,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Bai Shuren meets Qiao Mingshu beneath the broken canopy. Cold sunlight pours from his sword and burns holes through the first curtain of blood. Qiao sends her blades through those openings. Bai turns aside five. The sixth stops against his chest, and the cold light dies around him.',
            },
            {
              kind: 'speech',
              character: baiShuren.name,
              text: `Bai Shuren looks down at the blade touching his robe. "I yield."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Thunder shakes the nest. A bolt of blue lightning strikes between you, stops a hand above the ground, and bends back towards the sky. Su Lianhua descends along it with one bare foot resting on the burning arc. Behind her, a brass ring turns around a black thunderhead. Rain and wind tear at its rim without spilling into the forest.',
    },
    {
      kind: 'setMultiCharacter',
      left: [suLianhuaName],
      right: [qiaoMingshu.name, luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `Su Lianhua steps from the lightning onto empty air. "The winner will cultivate inside the grove. The brood has learned to hide from a predator. Now it will lose every shelter it finds."`,
    },
    { kind: 'pose', character: suLianhuaName, pose: 'examining' },
    {
      kind: 'text',
      text: 'Silver light rises between the trees around the inner grove. Above it, the brass ring widens until the thunderhead fills the sky from one side of the enclosure to the other.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'examining',
              text: 'Su Lianhua turns the ring so you can see the storm held within it. "Last time they hid beneath the leaves and lured the beast towards empty trunks. The rain will flood those hiding places, and the wind will tear the branches down. They already know how to draw qi into threads. I want to see whether they can find a way to use those threads to protect themselves from the storm."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"If you destroy each shelter, you may simply exhaust them."',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"They may tire before they find a way to shelter themselves. I will leave the broken branches where they fall, and Qiao Mingshu will keep cultivating. They can use the wood and her qi. If they become too exhausted, I will stop the storm."',
                    },
                  ],
                },
                {
                  text: '"You want to see whether they can make shelter rather than find it."',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      text: '"Yes. They already know how to draw qi into threads. I want to see whether they can work out another use for them. Building a shelter would interest me because they would have found the use themselves."',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'A gap opens in the wall of light. You enter, sit beneath the nearest pale tree, and begin to cultivate. Moths descend from the canopy as your qi spreads through the grove. They settle over your robes until silver wings cover you from shoulder to ankle.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'A gap opens in the wall of light for Qiao Mingshu and closes behind her. You remain with the others as she sits beneath the nearest pale tree and begins to cultivate. Moths descend from the canopy as her qi spreads through the grove. They settle over her robes until silver wings cover her from shoulder to ankle.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'examining',
      text: `Su Lianhua turns the ring above her. "Continue until I stop you."`,
    },
    { kind: 'pose', character: suLianhuaName, pose: 'thoughtful' },
    {
      kind: 'text',
      text: 'The thunderhead falls through the ring. Rain strikes the grove sideways, stripping leaves from the trees and driving the first moths beneath the roots. Lightning splits their shelter open. The ground floods before they can find another, and the wind tears whole branches from the canopy.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'You hold your cultivation steady as water rises around your knees. The moths leave the broken roots and fight through the rain towards you. Each carries a strand of your qi between its legs. They bind those strands through the fallen branches, drawing the wood together above your head. Thousands more lock their wings along the gaps until the storm breaks around a living shelter.',
            },
            {
              kind: 'text',
              text: 'Silver threads sink back into your body from every moth touching you. They tighten around your cycling qi, layer upon layer, while thunder beats against the woven branches above.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'Qiao Mingshu holds her cultivation steady as water rises around her knees. The moths leave the broken roots and fight through the rain towards her. Each carries a strand of her qi between its legs. They bind those strands through the fallen branches, drawing the wood together above her head. Thousands more lock their wings along the gaps until the storm breaks around a living shelter.',
            },
            {
              kind: 'text',
              text: 'Silver threads sink back into Qiao Mingshu from every moth touching her. They tighten around her cycling qi, layer upon layer, while thunder beats against the woven branches above.',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Su Lianhua closes her fingers. The rain stops in the air. Floodwater rises from the ground in a single sheet, branches fly back to their trunks, and the entire thunderhead contracts into a blue spark above her palm.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `"Enough." The moths lift from you, leaving their silver threads bound around your qi.`,
            },
            {
              kind: 'createBuff',
              buff: silverMothMeditation,
              amount: '60',
              persistBeyondEvent: true,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `"Enough." The moths lift from Qiao Mingshu, leaving silver light beneath her skin.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: suLianhuaName, pose: 'examining' },
    {
      kind: 'text',
      text: 'The wall of light falls, opening the inner grove around you.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'playerWon == 1',
          children: [
            {
              kind: 'text',
              text: 'The moth with the torn wing remains on your sleeve after the others leave you. Su Lianhua watches it drag itself closer to the silver light beneath your skin.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'text',
                      text: 'Su Lianhua gestures towards the far side of the grove. You walk around the fallen branches until you stand opposite the place you watched from. The moth with the torn wing leaves Qiao Mingshu, crosses the flooded ground towards you, and settles on your sleeve. Su Lianhua follows it with her eyes.',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'text',
                      text: 'The moth with the torn wing leaves Qiao Mingshu, crosses the flooded ground, and settles on your sleeve. Su Lianhua watches it drag itself closer to your wrist.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > coreFormation',
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Is it looking for more qi?"`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: '"Qiao Mingshu still had plenty of qi to give it. Would you keep yours contained a little longer? I would like to see whether it stays with you even when you give it nothing."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'examining',
                              text: `Su Lianhua watches the moth crawl along your sleeve. "It left Qiao Mingshu while she had plenty to give. Keep your qi contained. I want to see how long it stays."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"Does it do this in your world?"`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: '"At home, I can predict where each of them will land. This one has followed you to a different place while the others returned to the brood. I could make a moth repeat that flight, but I would be choosing its destination myself."',
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: suLianhuaName,
                              pose: 'thoughtful',
                              text: `"In my world, I know where each of them will go." Su Lianhua brings her hand beside your sleeve. The moth continues towards your wrist. "Every time."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: "The brood rises through the restored branches, circles the grove once, and pours into the ring around Su Lianhua's wrist. The moth on your sleeve leaves last. The pale trees are bare by the time it follows the others through the ring.",
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: 'Su Lianhua closes the ring around the brood and turns to you. "I will try to create another brood with what I have learned here. If these are beginning to learn for themselves, perhaps I can understand what allows them to do so. Would you return in a year to see the result?"',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: `Su Lianhua closes the ring around the brood. "I have what I require. Return in one year. I will know then whether any of this mattered."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'The blue spark opens beneath Su Lianhua and becomes a pillar of lightning. It carries her above the canopy, leaving the five of you beneath a clear sky and dripping trees.',
    },
    { kind: 'flag', flag: suLianhuaStory, value: '4', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'suLianhuaThirdSelection' },
  ],
};

export const suLianhuaConclusion: GameEvent = {
  location: silverMothNestName,
  steps: [
    {
      kind: 'text',
      text: 'The pale path brings you into the Silver Moth Nest. Bare branches cover the clearing, their wet bark dark against the white stone beneath them. Qiao Mingshu, Luo Zhelan, Bai Shuren, and Ren Chao stand together at the edge of the grove. Su Lianhua floats above its centre, surrounded by three brass rings tall enough to frame the trees.',
    },
    {
      kind: 'setMultiCharacter',
      left: [suLianhuaName],
      right: [qiaoMingshu.name, luoZhelan.name, baiShuren.name, renChao.name],
    },
    {
      kind: 'text',
      text: "One moth emerges from each ring. The three fly shoulder to shoulder, circle the same branch, and land in a straight line along Su Lianhua's forearm. She moves the middle moth to her other hand. It immediately returns to the space between the other two.",
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `She frowns. "Insufficient." She says, the word almost spat at the floor.`,
    },
    {
      kind: 'text',
      text: 'Su Lianhua lowers her arm. The three moths rise together and disappear through their separate rings. The four disciples remain at the edge of the grove with their hands clasped before them.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: 'Su Lianhua lowers herself to stand beside you. "I tried to give the new brood the ability to learn for themselves. Instead, they were born knowing how to build the shelter I remembered. When the storm came, they chose the same branches and built it in exactly the same way. Every one of them."',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"You already knew how they could survive the storm when you made them."',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: '"Yes. I made another instinct. I can make them perform ever more complicated tasks, but I still have no way to give them a mind that can decide what to do for itself."',
                    },
                  ],
                },
                {
                  text: '"You made the moth that came to me as well. What did it learn here that the others have not?"',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'thoughtful',
                      text: '"I wish I knew. I could make another moth that flew to you, but only by giving it that instinct myself. This one has begun to do things I cannot explain. I need to learn whether it is developing a mind of its own, and how that became possible."',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: qiaoMingshu.name,
      pose: 'bowing',
      text: `Qiao Mingshu bows. "What does Senior require of us?"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: 'Su Lianhua turns to the four disciples. "Continue as you have been. Travel, cultivate, and place yourselves in danger. I will accompany whichever of you has a journey worth observing. A part of the brood will come with me."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: `"Continue as you have been. Travel, cultivate, and place yourselves in danger." Su Lianhua turns the rings around her until their pale light falls across all five of you. "I will accompany whichever of you has a journey worth observing. A part of the brood will come with me."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: renChao.name,
      text: `Ren Chao glances at the others. "Senior means to travel with each of us?"`,
    },
    {
      kind: 'speech',
      character: suLianhuaName,
      pose: 'stern',
      text: `Su Lianhua looks down at him. "Did I speak unclearly?"`,
    },
    {
      kind: 'speech',
      character: renChao.name,
      pose: 'bowing',
      text: `Ren Chao bows until his eyes face the ground. "No, Senior."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'bowing',
              text: 'Su Lianhua turns back to you. "Would you allow me to accompany you as well? You can travel where these disciples cannot and face dangers they could scarcely survive. I would like the moths to share those experiences. I want to see whether they begin to understand the world for themselves. You would go about your own affairs, and I would care for the brood."',
            },
          ],
        },
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'thoughtful',
              text: '"I would like to accompany you as well, {forename}. Send word when you next set out. You can travel where these disciples cannot, and I want to see how the moths fare there."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'stern',
              text: `Su Lianhua's gaze moves to you. "The instruction includes you, {forename}. Send word here when you next leave on a suitable journey."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Will my cultivation disturb them on the road?"`,
          showCondition: 'realm > coreFormation',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'examining',
                      text: '"I can bring them back into my rings if they are in danger. Please continue with your own affairs. I want to see how they cope with what we encounter along the way."',
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: suLianhuaName,
                      pose: 'examining',
                      text: `"I will keep them within my rings when necessary. You will travel as you usually do."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          showCondition: 'realm < lifeFlourishing',
          text: `"As Senior commands."`,
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: `"Good."`,
            },
          ],
        },
        {
          text: `"I will send word. You can judge the journey yourself."`,
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              text: `"Naturally."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'pointing',
              text: `Su Lianhua nods to the four disciples. "You may leave." She turns back to the rings beside you.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: suLianhuaName,
              pose: 'pointing',
              text: `"You may leave."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'text',
              text: 'The four disciples bow to you and Su Lianhua before calling their flying swords. They keep low until they have cleared the grove, then climb above the canopy and separate over the forest.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'The four disciples bow and call their flying swords from their sheaths. Qiao Mingshu raises a hand to you as their swords climb above the canopy. They separate over the forest, each taking a different direction.',
            },
          ],
        },
      ],
    },
    {
      kind: 'setCharacter',
      character: suLianhuaName,
    },
    {
      kind: 'text',
      text: "Another moth emerges from the first ring. It follows the same circle around the branch and settles on the empty place along Su Lianhua's forearm. Su Lianhua catches it and pushes it back through the ring. The next moth follows the same path.",
    },
    { kind: 'progressRelationship', character: suLianhuaName },
    { kind: 'flag', flag: suLianhuaStory, value: '5', global: true },
    { kind: 'analytics', type: 'progression', eventName: 'suLianhuaStoryComplete' },
  ],
};

export const suLianhuaStoryTriggers: TriggeredEvent[] = [
  {
    event: suLianhuaDiscovery,
    name: 'suLianhuaDiscovery',
    trigger: `${suLianhuaStory} == 0`,
    screens: ['location'],
    locations: [heianForestName],
    triggerChance: 0.2,
  },
];
