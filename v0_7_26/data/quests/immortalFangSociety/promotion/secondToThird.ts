import { Quest } from '../../../../types';
import { alphaPlus } from '../../../../util/alphaBuff';
import { realmbreaker } from '../../../../util/realmbreaker';
import { immortalFangSecretary } from '../../../characters/immortalFangSecretary';
import { lenYueying } from '../../../characters/lenYueying';
import {
  immortalFangSocietyName,
  shenHendaCityName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { enhancedSoulHoarder } from '../../../monsters/qiCondensation/soulHoarder';
import { firstElderRealmbreakerAsked } from '../../questFlags';

const secondToThirdSoulHoarderBeaten = 'secondToThirdSoulHoarderBeaten';

export const secondToThird: Quest = {
  name: 'Ascension to the Void',
  description:
    'The First Fang has personally requested your presence. It seems the true nature of the threats facing the world is far worse than you imagined.',
  category: 'guild',
  guild: immortalFangSocietyName,
  steps: [
    {
      kind: 'event',
      hint: 'Meet with the First Fang in the Immortal Fang Society of Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: immortalFangSocietyName,
          },
          {
            kind: 'text',
            text: `The usual bustle of the halls has died to hushed conversations that stop when you approach. The secretary barely looks up from her ledger before pointing toward a corridor you've never seen used.`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            text: `"The First Fang is waiting." She says, placing the brush she was holding carefully onto the desk. "Do not keep him waiting."`,
          },
          {
            kind: 'text',
            text: `The chamber feels different from the rest of the Society. Weapons hang along the walls, some familiar, others strange, and each marked with a small plaque. The air carries a weight that makes your shoulders tense, and at a simple desk in the center sits a man reading reports. He doesn't look up immediately, but when he does, his eyes are tired.`,
          },
          {
            kind: 'text',
            text: 'He finishes reading a report before setting it aside, then gestures toward the door without looking up.',
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'stern',
            text: `"Close the door behind you."`,
          },
          {
            kind: 'text',
            text: "You do as instructed, then wait. He studies you for a long moment, as if weighing something important. When he finally speaks again, his voice carries an exhaustion you've never heard before.",
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"You've hunted realmbreakers without losing yourself. More than that, the firmament's mark means you can handle what I need to tell you."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'm ready to learn."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'stern',
                    text: `"Readiness is irrelevant. This burden will be yours whether you want it or not." He stands, moving to a wall covered in detailed maps marked with ominous red X's. "What I'm about to reveal is why the Society truly exists. Tell me, what do you know of soul shards?"`,
                  },
                ],
              },
              {
                text: `"Should I be concerned?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'stern',
                    text: `"Concern is the least of what you should feel." He stands, moving to a wall covered in detailed maps marked with ominous red X's. "But fear will not save this world. Understanding might." His finger traces a location on the map. "This knowledge has been earned through centuries of blood. Tell me, what do you know of soul shards?"`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"They're related to spirit beast spawning."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'smug',
                    text: `"Surface knowledge. Yes, they spawn beasts, but that barely scratches the truth."`,
                  },
                ],
              },
              {
                text: `"I don't know much about them."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'smiling',
                    text: `"Honest. That will serve you better than false confidence."`,
                  },
                ],
              },
              {
                text: `"They're fragments of broken souls."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'smiling',
                    text: `"Closer to the mark than most achieve. But even that understanding falls short of the complete horror."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"Soul shards are the crystallized remains of cultivators who attempted to break through beyond the Life Flourishing realm, and failed. When the soul fractures under that pressure, it doesn't simply vanish. It becomes something far worse."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'worried',
            text: `"Each shard acts as a wound in reality itself, continuously bleeding spirit beasts into our world. They feed on ambient qi, growing stronger, spawning ever more dangerous creatures. The Valley of Hungry Souls..." He pauses, his expression darkening. "Well, in the time of the celestial emperor it was considered to be safe."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"How many soul shards exist?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'weary',
                    text: `"That\'s the question that keeps me awake." His knuckles whiten as he grips the map's edge. "Every generation produces more cultivators. Every generation sees more attempts at dangerous breakthroughs. The number grows exponentially."`,
                  },
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    text: `"Some must fade with time, of course. There are many reported beast strains from the distant past that no longer seem to exist. But new ones emerge to take their place. And that happens faster and faster each year. The ever increasing scale of the beast waves is proof of that."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Why don't we destroy them?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'pointing',
                    text: `"Destroy a crystallized soul fragment? We've tried. The shards resist every technique we've developed. Approaching them requires fighting through the endless waves of beasts they spawn, and most cultivators cannot even perceive their existence if they manage such a feat. No, as far as we are aware, they are impervious to all harm."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"But putting the shards aside, it is the realmbreakers we hunt. They represent the final stage of the destruction brought by these wounds in reality. Spirit beasts that have absorbed enough qi to break through cultivation realms themselves, growing beyond their origins as a stagnant and static monster. Something that should never exist, if the world is to survive."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I've met a realmbreaker that isn't mad. The First Elder of my sect."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'worried',
                    text: `"The First Elder is no realmbreaker." He says with a rueful smile. "He's far older, a true being. If he was anything else, we would have hunted him by now. But, if you want more details, go ask him yourself."`,
                  },
                  {
                    kind: 'flag',
                    flag: firstElderRealmbreakerAsked,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'stern',
            text: `"But for now, you have a task to do. Simple in description, complex in execution. Travel to the Valley of Hungry Souls. Find the source shards. Study them. Understand what we face." His gaze intensifies. "And hunt the Soul Hoarder that has been spotted there."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Why me specifically?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    text: `"Because you carry the firmament's touch without being consumed by it. Many who hunt as we do gain this sight over time, but just as many die in the process. That marking allows you to perceive soul fragments in ways others cannot. Most cultivators see only the beasts they spawn, you can witness the source itself." He moves closer, his presence overwhelming. "More importantly, Mist Walkers who understand the true enemy become our most effective Void Strikers."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'll head there immediately."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'stern',
                    text: `"Eagerness without understanding leads to death. But I see the resolve in your eyes. Good." He nods approvingly.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'stern',
            text: `"Return with proof of the Soul Hoarder's destruction. If you survive what you witness there, we'll discuss your promotion to Void Striker." His expression grows grave. "And remember our first tenet above all else."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Investigate the soul hoarder in the Valley of Hungry Souls.',
      event: {
        location: valleyOfHungrySoulsName,
        steps: [
          {
            kind: 'text',
            text: 'The Valley of Hungry Souls is a scarred landscape of twisted stone and murky pools that catch the light strangely. The qi here makes you uncomfortable, too thick, too heavy, with something underneath it that sets your teeth on edge. Crystalline formations rise from the ground ahead, sharp and irregular.',
          },
          {
            kind: 'text',
            text: 'The whispers get louder as you near the closest formation. Embedded in the stone floats a <shard>shard</shard> that makes your eyes water to look at directly. The longer you stare, the more your head pounds, as if your mind is rejecting what it sees.',
          },
          {
            kind: 'text',
            text: 'Qi flows toward the <shard>shard</shard> in visible streams. Moments later, hungry ghosts tear themselves free from its surface, immediately scattering to hunt. The process repeats every few heartbeats, birthing new horrors into the world.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Touch the soul shard to understand it better.',
                children: [
                  {
                    kind: 'text',
                    text: 'The moment your finger makes contact with the <shard>shard</shard>, agony lances through your mind. Visions, fragmented and nonsensical, flash before your eyes. Someone screaming. The sensation of something fundamental tearing apart. An overwhelming hunger that can never be satisfied.',
                  },
                  {
                    kind: 'text',
                    text: 'You jerk your hand back, stomach churning. The <shard>shard</shard> pulses once, and for a terrifying moment you feel something reaching for you through the contact. Something that wants. Something that hungers. Your qi feels drained, as if the thing tried to feed.',
                  },
                ],
              },
              {
                text: 'Study the shard from a safe distance.',
                children: [
                  {
                    kind: 'text',
                    text: "Even from several paces away, you can feel the <shard>shard's</shard> presence like a weight pressing against your mind. The air around it shimmers strangely, as if heated, though the temperature remains unchanged. Staring too long makes your eyes water and your thoughts scatter.",
                  },
                  {
                    kind: 'text',
                    text: 'The ground around it is barren, no grass, no weeds, nothing grows within twenty feet of the thing. The very stone beneath it looks somehow... worn, as if slowly being dissolved by its presence.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'A bone-chilling roar echoes across the valley. The <shard>soul shards</shard> pulse brighter in response, their surfaces rippling like disturbed water. Something large moves between the twisted formations, a hulking shadow that seems to absorb the light around it. The soul hoarder. It seems you have found your target.',
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Hunt the Soul Hoarder in the Valley of Hungry Souls.',
      completionCondition: secondToThirdSoulHoarderBeaten,
      event: {
        location: valleyOfHungrySoulsName,
        steps: [
          {
            kind: 'text',
            text: 'The creature emerges from behind a cluster of <shard>soul shards</shard>. What you see defies easy description, part beast, part something else entirely. Multiple eyes dot its massive frame, each one reflecting strange, impossible colors that hurt to look at directly.',
          },
          {
            kind: 'text',
            text: "This is no ordinary spirit beast. Its hide ripples with patterns that seem to shift when you're not looking directly at them, and the air around it distorts like heat waves. When it moves, reality seems to bend slightly around its presence.",
          },
          {
            kind: 'text',
            text: 'It turns, its many eyes locking onto you with unsettling intensity. You lower yourself into a defensive stance, body coiled with barely contained energy. This is it.',
          },
          {
            kind: 'combat',
            enemies: realmbreaker(alphaPlus(enhancedSoulHoarder)),
            numEnemies: 1,
            victory: [
              {
                kind: 'flag',
                flag: secondToThirdSoulHoarderBeaten,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'The Soul Hoarder crashes to the ground, its many eyes going dark one by one. You watch it fall, when suddenly something catches your attention. The air around the <shard>shards</shard> shimmers, and for a moment, you glimpse something impossible.',
              },
              {
                kind: 'text',
                text: 'Images form in the distorted space. Not visions of the present, but echoes of something long past. You see creatures, but not as the mindless beasts they are now. These beings possess intelligence, culture, purpose. They build things. They communicate. They <i>think</i>. And they are undeniably soul hoarders. A whole civilisation of them.',
              },
              {
                kind: 'text',
                text: 'Then the image shifts. A figure of impossible magnitude reaches toward something beyond sight. The reaching becomes grasping, the grasping becomes desperation. And then... fracture. The intelligent beings you witnessed moments before collapse into themselves, their forms twisting, their minds scattering like leaves in a storm.',
              },
              {
                kind: 'text',
                text: "The vision fades. You blink, and you're back in the valley, surrounded by hungry ghosts and twisted remnants. And nothing remains of the vision, but sorrow.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The creature's overwhelming power forces you to retreat. Pain lances through your body as you stumble away from the twisted beast.",
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Report your findings to the First Fang in Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: immortalFangSocietyName,
          },
          {
            kind: 'text',
            text: 'The First Fang looks up as you enter, his sharp eyes immediately noting something in your expression. The weight of what you witnessed in the valley presses against your mind like a physical burden.',
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'smiling',
            text: `"You completed the hunt." It's not a question, the proof is written in the exhaustion that clings to your frame. "But something else troubles you. Speak."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The Soul Hoarder is dead, but I witnessed something else."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'worried',
                    text: `"The shards showed you something." His expression grows grave. "They sometimes do, for those attuned enough to the firmament. Tell me what you saw."`,
                  },
                ],
              },
              {
                text: `"I saw a vision near the soul shards after the battle."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'weary',
                    text: `"Ah. The echoes of the past." He leans forward, suddenly intent. "Few witness these memories. Fewer still return coherent enough to speak of them. What did the shards reveal?"`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Soul hoarders were once intelligent. They had a civilization."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'sad',
                    text: `"You saw them as they were." His voice carries a weight of old sorrow. "Not the mindless devourers they've become, but thinking beings with culture, with purpose. The vision cuts deep, doesn't it?"`,
                  },
                  {
                    kind: 'text',
                    text: 'He moves to the window, staring out at the city beyond. For a long moment, silence stretches between you.',
                  },
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'sad',
                    text: `"I've witnessed similar echoes. Each one a vast and complex society. Building structures that defied comprehension, developing philosophies we can barely glimpse. And then..." He trails off, his knuckles white against the window frame. "It always ends the same."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What caused their civilization to collapse?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'shrugging',
                    text: `"Who can say? Ambition that exceeded wisdom, maybe. A reach for something beyond their grasp, possibly." He shrugs, his expression inscrutable.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Does this happen to all intelligent species that push too far?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'weary',
                    text: `"We don't know." His honesty is stark, unsettling. "The soul hoarders are merely one of hundreds. Thousands. We know that those that came before the calamity remain sane, like your First Elder. But after... we have seen no evidence that there is any way to recover that which was lost."`,
                  },
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'worried',
                    text: `"What terrifies me is that we might be next. Every generation of cultivators pushes harder, reaches higher. How many failed Life Flourishing breakthroughs does it take before we follow the same path?"`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Is there nothing we can learn from their fate to prevent it?"`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    text: `"Learning requires understanding, and understanding requires wisdom we may not possess." He turns from the window, his gaze intense. "But we try. Every realmbreaker we hunt, every shard we study, it all serves the same purpose. To buy time for someone smarter than us to find answers."`,
                  },
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'shrugging',
                    text: `"The alternative is to stop seeking advancement entirely. To stagnate as a species until some external threat destroys us anyway. A slow death versus a quick one. Neither option appeals to me."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"There has to be a way to destroy the shards."`,
                children: [
                  {
                    kind: 'speech',
                    character: lenYueying.name,
                    pose: 'stern',
                    text: `"Perhaps. But hope without pragmatism leads to desperate measures. And desperate measures create more soul shards." His expression softens slightly. "We fight the battles we can win while searching for the war-ending strategy."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'smiling',
            text: `"Your hunt demonstrates you can face these corrupted creatures without losing yourself to them. More importantly, you've witnessed what we truly fight against and still stand here, sane and whole." He extends a hand. "Welcome to the rank of Void Striker."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'stern',
            text: `"As a Void Striker, you'll hunt the worst realmbreakers and investigate corrupted sites. We're not here for glory or recognition. We buy time, nothing more, nothing less. Time for others to find real solutions."`,
          },
          {
            kind: 'advanceGuildRank',
            guild: immortalFangSocietyName,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"The secretary will brief you on Void Striker protocols and equipment access. And remember..." His expression grows intense. "Some knowledge cannot be unlearned. Use it wisely."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
