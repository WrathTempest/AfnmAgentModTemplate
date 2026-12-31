import { meridianSealingPalm } from '../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { unitedResolve } from '../battleArts/none/utility/unitedResolve';
import { goldenGuardian } from '../battleArts/fist/finisher/goldenGuardian';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
// Art prompt: 1male creature, solo nonhuman character, only one subject, ancient sentient ratascar cultivator, compact but naturally proportioned ratlike body, thick grey-brown fur, large pale horned skull mask with glowing red eye sockets, heavy pack and prayer bundles across the back, patient crouched idle stance, layered slate and brown travel cloth, talisman cords, clawed hands and feet, restrained shadow wisps
import firstElderImg from '../../assets/npc/firstElder.png';
import firstElderAngryPose from '../../assets/npc/firstElder-angry.png';
import firstElderLaughingPose from '../../assets/npc/firstElder-laughing.png';
import firstElderOfferingPose from '../../assets/npc/firstElder-offering.png';
import firstElderPointingPose from '../../assets/npc/firstElder-pointing.png';
import firstElderSadPose from '../../assets/npc/firstElder-sad.png';
import firstElderSeriousPose from '../../assets/npc/firstElder-serious.png';
import firstElderShoutingPose from '../../assets/npc/firstElder-shouting.png';
import firstElderSmilingPose from '../../assets/npc/firstElder-smiling.png';
import firstElderStartledPose from '../../assets/npc/firstElder-startled.png';
import firstElderSternPose from '../../assets/npc/firstElder-stern.png';
import firstElderThoughtfulPose from '../../assets/npc/firstElder-thoughtful.png';
import firstElderWearyPose from '../../assets/npc/firstElder-weary.png';
import portrait from '../../assets/npc/firstElderPortrait.png';
import { Character } from '../../types/character';
import { stabilizingCircuit } from '../crafting/dropletActions/stabilizingCircuit';
import { forgingElderGuidanceUnlocked } from '../flags/unlockFlags';
import { itemMap } from '../items/items';
import { firstMountainName } from '../locations/locationNames';
import {
  firstElderRealmbreakerAsked,
  firstElderOriginsStoryHeard,
  tidaoFengDefeated,
  tidaoFengFinalQuestAvailable,
} from '../quests/questFlags';
import { universalAmplification } from '../techniques/blood/4/universalAmplification';
import { serratedTransmutation } from '../techniques/blossom/4/serratedTransmutation';
import { blazingResurgance } from '../techniques/celestial/4/blazingResurgance';
import { tribulationBolt } from '../techniques/cloud/4/tribulationBolt';
import { pinpointDetonation } from '../techniques/fist/4/pinpointDetonation';
import { forgeDancingFatecleaver } from '../techniques/weapon/4/forgeDancingFatecleaver';
const dropletTechniquesTalkDone = 'dropletTechniquesTalkDone';

export const firstElderName = 'First Elder';
export const firstElder: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: unitedResolve,
    finisher: goldenGuardian,
    lifesaving: lastBreath,
  },
  gender: 'male',
  name: firstElderName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 1,
  },
  bio: 'The First Elder of the Nine Mountain Sect. Once he was a Ratascar, a rat-like spirit beast, but he broke through to sentience and has since risen through the ranks to power. He sits at the top of the Trials of Worthiness, ready to guide any disciple who can make their way through the trial to the methods of achieving the peak of the Body Forging Realm.',
  image: firstElderImg,
  poses: {
    angry: firstElderAngryPose,
    laughing: firstElderLaughingPose,
    offering: firstElderOfferingPose,
    pointing: firstElderPointingPose,
    sad: firstElderSadPose,
    serious: firstElderSeriousPose,
    shouting: firstElderShoutingPose,
    smiling: firstElderSmilingPose,
    startled: firstElderStartledPose,
    stern: firstElderSternPose,
    thoughtful: firstElderThoughtfulPose,
    weary: firstElderWearyPose,
  },
  portrait: portrait,
  imageScale: 0.75,

  condition: `${forgingElderGuidanceUnlocked} == 1 || realm >= qiCondensation`,

  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"So, you have returned. Come, sit and ask your questions." The First Elder says, gesturing to the cushion by his side.`,
            },
            {
              kind: 'label',
              label: 'options',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Where can I find Spirit Cores?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Spirit Cores can be found in the bodies of spirit beasts. The closer the beast is to breaking through to the next realm, the more likely it is to have a core. Therefore, look for beast in the <gold>Late</gold> stage of a realm."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'pointing',
                      text: `"Look in the Spirit Well, deep in Heian Forest. Take care. The beasts there are fierce. Judge what you can survive before you approach one."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Where can I find the Remembrance of the Fist and Blossom?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'pointing',
                      text: `"For that, seek out the spirits of the ancestors of the sect. Long long ago, many were laid to rest in the barrows of the Shou Plains, and their spirits linger there still. Their power is faded, it is true, but an echo of their mastery of those two styles still remains. Explore that ancient place and challenge yourself against them. If you can defeat them, they will impart their knowledge to you."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"How can I improve my Craft Skill?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"Make something you have not made before. Complete the recipe, then learn to perfect it. Each teaches you something. Repeating a result you already know will earn you no further Craft Skill."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"How can I improve my Battle Sense?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'pointing',
                      text: `"Seek beasts you have not yet defeated. Fighting the same foe again will earn you no further Battle Sense. Study what each new opponent does, then choose your techniques to counter it."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"In that case, go, and make the sect proud."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: 'realm > bodyForging',
          event: [
            {
              kind: 'speech',
              character: firstElderName,
              text: `"So, you have returned. Come, sit and ask your questions." The First Elder says, gesturing to the cushion by his side.`,
            },
            {
              kind: 'label',
              label: 'options',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"How can I learn more about Crafting?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'pointing',
                      text: `"If you wish to learn more of the crafting arts, seek out Elder Needle Fairy on Second Mountain. Though she is... eccentric, her skills are undeniable. Just watch yourself around her, her search for the key to her breakthrough can take her in dangerous directions."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Can you give me advice on combat?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"Work on your stances, master your skills, and prepare for the fight by stocking up on pills. Those are the pillars that hold up the temple of combat. Further more, ensure your Spiritual Roots are solid, and your qi is flowing smoothly. A blockage in your meridians can be the difference between life and death."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"In that case, go, and make the sect proud."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: 'realm > coreFormation',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `The First Elder meets your gaze and holds it a moment longer than usual. "You stand where I cannot follow." He bows his head, once, quietly. "What brings you back?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"So, you have returned. Come, sit and ask your questions." The First Elder says, gesturing to the cushion by his side.`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'label',
              label: 'options',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Can you give me advice on combat?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"Work on your stances, master your skills, and prepare for the fight by stocking up on pills. Those are the pillars that hold up the temple of combat. Further more, ensure your Spiritual Roots are solid, and your qi is flowing smoothly. A blockage in your meridians can be the difference between life and death."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"In that case, go, and make the sect proud."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: `qiDroplets > 4 && ${dropletTechniquesTalkDone} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: firstElderName,
              text: `"Welcome, disciple. Come, sit. I have much to talk to you about." The First Elder says, gesturing to the cushion by his side.`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"I have heard much praise of you and your cohort's exploits, achieving a progression that has not been seen in many years. I am pleased to see that the Nine Mountain Sect has such promising disciples. And what is more, I see that you have condensed your first Qi Droplets."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'serious',
              text: `"This is where your master would step in, and provide you with the techniques required to utilize these droplets to their fullest potential. Elder Feng, however, has always been remiss in her duties. In her absence, the responsibility falls to me."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'offering',
              text: `"Here, take a look to see which of the techniques suit you."`,
            },
            {
              kind: 'flag',
              flag: dropletTechniquesTalkDone,
              value: '1',
              global: true,
            },
            {
              kind: 'updateCharacterDefinition',
              character: firstElderName,
            },
            {
              kind: 'tradeWithCharacter',
              character: firstElderName,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"Return any time you like if you wish to peruse the techniques again."`,
            },
          ],
        },
        {
          condition: dropletTechniquesTalkDone,
          event: [
            {
              kind: 'speech',
              character: firstElderName,
              text: `"So, you have returned. Come, sit and ask your questions." The First Elder says, gesturing to the cushion by his side.`,
            },
            {
              kind: 'label',
              label: 'options',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Can you tell me more about Qi Droplets?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"They are one of the first tangible representations of the qi you have cultivated. Of a reality greater than our own, and yet so close to us. True, unadulterated power in its rawest form. By using them in techniques, you can manipulate the world to your whims. By using them on yourself, in your breakthrough to Core Formation, you make yourself into something <i>more</i>."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"What does Tidao Feng want from me?"`,
                  showCondition: `${tidaoFengDefeated} == 0 && ${tidaoFengFinalQuestAvailable} == 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"What she's always desired. Power. Before your own meteoric rise, she held the title of the most impressive disciple of the Nine Mountains in centuries. Disciple to Elder in a blink of my eye, it seemed. And yet, great talent means little in the face of the bottlenecks of rising beyond the mortal plane. Over the years, this simple reality has driven her to ever more desperate measures."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"The tribulation of the heavens that touched you was the latest in her attempts to form a source shard for her pillar. The resources she expended, the rituals she undertook... all to try and force the heavens to grant her the power she so desperately craves. And yet, it all simply ended up in you." A rumbling chuckle comes from deep within the Elder's throat.`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"The will of the heavens evidently has a sense of humour. Is there anything else you wish to know?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Could you tell me about your creator again?"`,
                  showCondition: `${firstElderOriginsStoryHeard} == 1`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"Of course. Sit, and I will tell you again about my creator and the world he made for us."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"Ah." The First Elder's eyes grow distant. "I wondered when this question would arise. You have always had too keen instincts to not ask, eventually."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"Now, I will begin by saying the term 'true being' is not widely used or known. A mere handful of those in the realm have even heard of its existence." He holds up a hand. "This is not some vast conspiracy, however. Merely a lack of interest in the truth."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"What it means is I am no native of this world. Not in the same way you or most of those you meet are. I was... created. Birthed not from a mother, but from a soul."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"My creator was powerful. Influential. The next ascender, he was often called. When I was created, he was in the eighth realm. From what I understand, I was formed in the image of those that lived within, a whole realm of creatures just like me." He smiles. "Oh, what I would have given to see it."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `"But no. Few are able to realm walk, and I certainly do not possess such talents. My world was this broken place, no matter how I would have wished it otherwise."`,
                    },
                    {
                      kind: 'choice',
                      choices: [{ text: `"What was your master like?"`, children: [] }],
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"Magnificent." His voice carries reverence tinged with profound sorrow. "Kind, wise, and endlessly patient. Creative with the arts, the paintbrush danced in his fingers like nothing I've ever seen."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'sad',
                      text: `"And he treated me, treated all of us who he created, with such compassion. We were never made to feel lesser, being born as an extension of the creatures he'd formed within. I am all that remains of those he made." The First Elder's expression darkens. "All those that are true, anyway."`,
                    },
                    {
                      kind: 'choice',
                      choices: [{ text: `"What do you mean?"`, children: [] }],
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'sad',
                      text: `"The day my world ended." His voice becomes barely a whisper, heavy with ancient grief. "I felt it building for days beforehand, the tension in the qi, the way reality itself seemed to hold its breath."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"My master was attempting the breakthrough from the eighth to... whatever lies beyond. Even now, I do not fully understand the realm he sought. A place reserved for only the progenitors."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'sad',
                      text: `"It was quick, I feel. One moment, a being of power and stability. A pillar that held up my world. The next? Nothing but shards remained."`,
                    },
                    {
                      kind: 'text',
                      text: 'A long silence stretches between you, as his eyes once again go distant.',
                    },
                    {
                      kind: 'choice',
                      choices: [
                        { text: `"How did you survive when your master perished?"`, children: [] },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"Truly, I do not know. Some of us, others formed by my master in a similar image, also perished on that day. Others gave up, unwilling to continue without him in our lives. The rest have died over the long years, taken by beast and failed breakthroughs alike. There is no one left but me."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      text: `He looks up, then raises a hand to stall the question on your lips. "The ratascar that infest the lands beyond the sect are nothing like what he created. Pale imitations, twisted mockeries of the perfection he once wrought. They have as much resemblance to me as you do to the monkeys that dance in the jungles."`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        { text: `"Is there any hope for restoring your kind?"`, children: [] },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'thoughtful',
                      text: `"Hope?" He considers the word carefully, as if weighing its substance. "No. I do not think there is any of that left for me. I am a relic of a bygone era, a whisper of what once was. No, my only purpose now is to guide those who live in this world as best I can."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"But thank you, disciple. For listening to the stories of an old man."`,
                    },
                    {
                      kind: 'choice',
                      choices: [{ text: `"Of course, elder."`, children: [] }],
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'serious',
                      text: `"If there is a way to avoid the fate my creator faced before reaching ascension, I do not know it. But I will continue to search, continue to explore, so I might one day help you find it. For I truly believe you have the capability to grow to the ninth and beyond."`,
                    },
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"Thank you for listening again. Is there anything else you wish to know?"`,
                    },
                    { kind: 'gotoLabel', label: 'options' },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: firstElderName,
                      pose: 'smiling',
                      text: `"In that case, go, and make the sect proud."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: firstElderRealmbreakerAsked,
          event: [
            {
              kind: 'speech',
              character: firstElderName,
              text: `"So, you have returned. Come, sit." The First Elder says, gesturing to the cushion by his side. "There is something different about you today. A weight in your bearing, questions in your eyes that speak of truths recently learned." He settles back, his gaze never leaving your face. "What weighs so heavily upon your mind, young disciple?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"The First Fang called you 'a true being.' What did he mean?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'thoughtful',
              text: `"Ah." The First Elder's eyes grow distant. "I wondered when this question would arise. You have always had too keen instincts to not ask, eventually."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              text: `"Now, I will begin by saying the term 'true being' is not widely used or known. A mere handful of those in the realm have even heard of its existence." He holds up a hand. "This is not some vast conspiracy, however. Merely a lack of interest in the truth."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'serious',
              text: `"What it means is I am no native of this world. Not in the same way you or most of those you meet are. I was... created. Birthed not from a mother, but from a soul."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"My creator was powerful. Influential. The next ascender, he was often called. When I was created, he was in the eighth realm. From what I understand, I was formed in the image of those that lived within, a whole realm of creatures just like me." He smiles. "Oh, what I would have given to see it."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              text: `"But no. Few are able to realm walk, and I certainly do not possess such talents. My world was this broken place, no matter how I would have wished it otherwise."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What was your master like?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'thoughtful',
              text: `"Magnificent." His voice carries reverence tinged with profound sorrow. "Kind, wise, and endlessly patient. Creative with the arts, the paintbrush danced in his fingers like nothing I've ever seen."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'sad',
              text: `"And he treated me, treated all of us who he created, with such compassion. We were never made to feel lesser, being born as an extension of the creatures he'd formed within. I am all that remains of those he made." The First Elder's expression darkens. "All those that are true, anyway."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What do you mean?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'sad',
              text: `"The day my world ended." His voice becomes barely a whisper, heavy with ancient grief. "I felt it building for days beforehand, the tension in the qi, the way reality itself seemed to hold its breath."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'serious',
              text: `"My master was attempting the breakthrough from the eighth to... whatever lies beyond. Even now, I do not fully understand the realm he sought. A place reserved for only the progenitors."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'sad',
              text: `"It was quick, I feel. One moment, a being of power and stability. A pillar that held up my world. The next? Nothing but shards remained."`,
            },
            {
              kind: 'text',
              text: 'A long silence stretches between you, as his eyes once again go distant.',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"How did you survive when your master perished?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'thoughtful',
              text: `"Truly, I do not know. Some of us, others formed by my master in a similar image, also perished on that day. Others gave up, unwilling to continue without him in our lives. The rest have died over the long years, taken by beast and failed breakthroughs alike. There is no one left but me."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              text: `He looks up, then raises a hand to stall the question on your lips. "The ratascar that infest the lands beyond the sect are nothing like what he created. Pale imitations, twisted mockeries of the perfection he once wrought. They have as much resemblance to me as you do to the monkeys that dance in the jungles."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Is there any hope for restoring your kind?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'thoughtful',
              text: `"Hope?" He considers the word carefully, as if weighing its substance. "No. I do not think there is any of that left for me. I am a relic of a bygone era, a whisper of what once was. No, my only purpose now is to guide those who live in this world as best I can."`,
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"But thank you, disciple. For listening to the stories of an old man."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Of course, elder."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'serious',
              text: `"If there is a way to avoid the fate my creator faced before reaching ascension, I do not know it. But I will continue to search, continue to explore, so I might one day help you find it. For I truly believe you have the capability to grow to the ninth and beyond."`,
            },
            {
              kind: 'flag',
              flag: firstElderOriginsStoryHeard,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: firstElderName,
              text: `"Now up with you and go." He says with a wave of his hand. "I think I would like to be alone for a while."`,
            },
            {
              kind: 'flag',
              flag: firstElderRealmbreakerAsked,
              value: '0',
              global: true,
            },
          ],
        },
      ],
      shopInteraction: [
        {
          condition: dropletTechniquesTalkDone,
          stock: {
            mundane: [],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [
              {
                ...itemMap[universalAmplification.name],
                stacks: 1,
              },
              {
                ...itemMap[serratedTransmutation.name],
                stacks: 1,
              },
              {
                ...itemMap[blazingResurgance.name],
                stacks: 1,
              },
              {
                ...itemMap[tribulationBolt.name],
                stacks: 1,
              },
              {
                ...itemMap[pinpointDetonation.name],
                stacks: 1,
              },
              {
                ...itemMap[forgeDancingFatecleaver.name],
                stacks: 1,
              },
              {
                ...itemMap[stabilizingCircuit.name],
                stacks: 1,
              },
            ],
            coreFormation: [],
            pillarCreation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 2,
          introSteps: [
            {
              kind: 'speech',
              character: firstElderName,
              text: `"Looking to learn some Droplet techniques? Here, see if anything specific strikes your fancy."`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: firstElderName,
              pose: 'smiling',
              text: `"Look after yourself, and keep bringing honour to the sect."`,
            },
          ],
        },
      ],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: firstMountainName,
        },
      ],
    },
  ],
};
