import { Quest } from '../../types';
import { shiShuName } from '../characters/characterNames';
import { lingzhiScholar } from '../characters/lingzhiScholar';
import { stellarInfusion, stellarRefinement } from '../crafting/stellarActions';
import { stellarFlame } from '../items/flames/stellarFlame';
import { stellarFlameRecipe } from '../items/recipes/misc/stellarFlameRecipe';
import {
  shenHendaCityName,
  shenHendaLibraryName,
  shenTianCourtName,
} from '../locations/locationNames';
import {
  upperArchivesUnlocked,
  lingzhiScholarMetFlag,
  stellarFlameBookBorrowedMonth,
} from './questFlags';
import { pathOfSublimeCraftingComplete } from './pathOfSublimeCrafting';

export const flameOfTheStarsQuestProgress = 'flameOfTheStarsQuestProgress';

export const flameOfTheStars: Quest = {
  name: 'Flame of the Stars',
  description:
    'You have recovered a fragment of stellar fire from a fallen star. It was weakened substantially by the fall, but you can still feel the power it could have if nurtured back to roaring life.',
  category: 'side',
  steps: [
    {
      kind: 'speakToCharacter',
      character: shiShuName,
      hint: `Seek information on stellar fire refinement from ${shiShuName} in the ${shenHendaLibraryName}.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: 'You find Shi Shu in the quietest corner of the archives, surrounded by stacks of ancient scrolls. Her delicate fingers trace lines of text as she copies notes into a small bound journal. The soft scratching of her brush pauses as she senses your approach. She adjusts her glasses and looks up with a gentle smile.',
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'stern',
          text: `"Ah, welcome. You have a rather... unusual energy about you today." Her eyes narrow slightly as she studies you more carefully. "Something of the firmament? How curious."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I've found a fragment of stellar fire from a fallen star. I was hoping to learn how to refine it."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'startled',
          text: `Her eyes widen with genuine surprise. "A fragment of stellar fire? Truly?" She carefully places her brush aside and leans forward with newfound interest. "Such a rare find could indeed be refined into a powerful crafting flame, but the process is extraordinarily delicate and requires precise knowledge."`,
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'thoughtful',
          text: `She taps her fingers thoughtfully against her journal. "We have some basic texts on celestial flames here in the lower archives, but the specifics of stellar fire refinement..." She gestures upward. "Those would be in the Upper City Archives at the ${shenTianCourtName}."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Can you help me access those texts?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'weary',
          text: `"There is one particular book I know of - 'Celestial Fire: Cultivation and Refinement of Stellar Flames.'" She closes her journal and stands. "I can arrange for it to be brought down from the Upper City Archives, but it will take some time. The bureaucracy up there is..." She sighs softly. "Let's just say efficient isn't the word I'd use. You'll need to take the request to them if you want it processed at any point in the next half-century." She scrawls a note on a piece of parchment and hands it to you. "Take this to the archives in the ${shenTianCourtName}. They will know what to do."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: `Gain access to the Upper City Archives in the ${shenTianCourtName}.`,
      completionCondition: upperArchivesUnlocked,
    },
    {
      kind: 'event',
      hint: `Request the book from the Upper City Archives in the ${shenTianCourtName}.`,
      event: {
        location: shenTianCourtName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'You stand amid the imposing grandeur of the Upper City Archives, surrounded by towering shelves that stretch beyond normal vision. Cultivators move silently between the stacks, their movements purposeful and measured. The air itself feels charged with knowledge, as if the mere proximity to so much wisdom exerts a pressure of its own.',
          },
          {
            kind: 'text',
            text: 'You approach one of the large central desks where several scholarly-looking cultivators attend to various patrons. As you wait your turn, you notice Scholar Lingzhi among them, engaged in animated discussion with an elderly cultivator dressed in elaborate robes.',
          },
          {
            kind: 'text',
            text: 'Eventually, you find yourself before Scholar Lingzhi. He looks up from a jade slip he was examining, his eyes sharpening with interest as they take your measure.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${lingzhiScholarMetFlag} >= 1`,
                children: [
                  {
                    kind: 'speech',
                    character: lingzhiScholar.name,
                    pose: 'smiling',
                    text: `"Ah, welcome back." He sets aside the jade slip with practised care. "I didn't expect to see you again so soon. What brings you to the archives today?"`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: lingzhiScholar.name,
                    pose: 'smiling',
                    text: `"Ah, a fresh face among our hallowed shelves. How rare." He sets aside the jade slip with practised care. "Most who ascend to the Upper Archives are either noble scions with more connections than curiosity, or ancient scholars who've spent lifetimes earning the privilege. It's always nice to get something new."`,
                  },
                  {
                    kind: 'flag',
                    flag: lingzhiScholarMetFlag,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I have a written request from Archivist Shi Shu for a specific text."`,
                children: [
                  {
                    kind: 'speech',
                    character: lingzhiScholar.name,
                    pose: 'startled',
                    text: `"Shi Shu, is it? Interesting." He examines the parchment with evident curiosity, his eyebrows rising slightly as he reads. "She certainly maintains connections above her station. A prudent approach in our world of knowledge hierarchies."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            text: `"'Celestial Fire: Cultivation and Refinement of Stellar Flames.' Now that is a request I haven't seen in decades." He leans back, studying you with new interest. "Tell me, what does a cultivator of your..." He pauses, measuring his words, "...remarkable yet developing talents, want with such an esoteric text?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I've recovered a fragment of stellar fire that I hope to refine."`,
                children: [
                  {
                    kind: 'text',
                    text: 'His eyes widen momentarily, a crack in his composed scholarly demeanour. For a brief instant, something that might be excitement or perhaps concern flashes across his features before his expression settles back into careful neutrality.',
                  },
                  {
                    kind: 'speech',
                    character: lingzhiScholar.name,
                    pose: 'startled',
                    text: `"A fragment of stellar fire? Here I thought these were destined to become mere footnotes in history texts." He drums his fingers against the desk. "Fascinating. Truly fascinating. Such material is... uncommonly potent, even in diminished form."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'stern',
            text: `"I must warn you, stellar fire is not merely hot. It is <i>cosmic</i> in nature. The refinement process is dangerous, not because of risk to life and limb, though that exists too, but because of how it can change one's perception." His voice lowers. "The heavens are reflected in such flames. To work with them is to gaze, however briefly, upon the greater patterns of existence."`,
          },
          {
            kind: 'text',
            text: 'He rises from his seat with sudden decision, gesturing for you to follow him through the labyrinthine shelves. As you walk, he continues speaking, his voice pitched just for your ears.',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            text: `"The book you seek is kept in the Celestial Phenomena section. Not quite restricted, but certainly... monitored. Those who request such works are themselves of interest to certain parties within the Three Noble Houses."`,
          },
          {
            kind: 'text',
            text: 'You wind your way through the stacks, ascending several flights of spiral stairs until you reach a secluded section where the shelves seem to shimmer faintly in the ambient light. Scholar Lingzhi navigates the area with practised ease, eventually stopping before a modestly ornate cabinet.',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'offering',
            text: `"Here we are." He produces a small key from his robes and unlocks the cabinet, revealing a collection of slim volumes bound in unusual materials. His fingers hover over them before selecting one bound in silvery leather that seems to catch and reflect light in unusual ways.`,
          },
          {
            kind: 'text',
            text: 'He handles the book with reverence, placing it into a protective silk wrap before presenting it to you.',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'stern',
            text: `"This is the original text. <i>Not</i> a copy." His voice contains a hint of warning. "It returns in one month, unmarred and intact. Shi Shu has vouched for you, so I'm extending a courtesy rarely granted. Do not make me regret this exception."`,
          },
          {
            kind: 'flag',
            flag: stellarFlameBookBorrowedMonth,
            value: 'yearMonth',
            global: true,
          },
          {
            kind: 'text',
            text: 'You accept the wrapped book, feeling an unusual warmth emanating from within its bindings.',
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'stern',
            text: `"Oh, and one more thing." He leans closer, his scholarly demeanour giving way to genuine curiosity. "If you succeed in your refinement... I would be most interested in documenting the process. For archival purposes only, of course."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'll consider it. Thank you for your assistance."`,
                children: [
                  {
                    kind: 'speech',
                    character: lingzhiScholar.name,
                    pose: 'bowing',
                    text: `"Knowledge shared is knowledge preserved." He bows slightly. "Safe travels with that precious cargo. The universe has patterns beyond our normal perception. Stellar fire is but one window into that greater reality."`,
                  },
                  {
                    kind: 'text',
                    text: 'As you turn to leave, you notice him watching you with that same calculating interest he seems to apply to rare texts and artifacts. You get the distinct impression your name has just been added to some mental catalogue of curiosities worth tracking.',
                  },
                  {
                    kind: 'text',
                    text: 'You carefully tuck the ancient book into your storage pouch, feeling a subtle weight of responsibility that comes with possessing such rare knowledge.',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: shiShuName,
      hint: `Return to ${shiShuName} with the celestial fire book.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: 'You find Shi Shu in her usual corner of the archives, meticulously cataloguing a stack of scrolls. Her brush moves in quick, precise strokes across a ledger, but she pauses as you approach, sensing your presence before looking up.',
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'examining',
          text: `"You've returned." Her eyes immediately fix on the silk-wrapped bundle in your hands, a glimmer of scholarly excitement breaking through her composed demeanour. "And with success, I see. Lingzhi actually released it to you? How remarkable."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"He seemed quite interested in my stellar fire fragment."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShuName,
                  text: `"I imagine so. Lingzhi collects rare phenomena like some collect fine pottery." She gestures for you to sit across from her. "Be careful of his interest. It rarely comes without strings attached. But for now, let us examine what you've brought."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: "You carefully unwrap the book and place it on the table between you. The silvery binding seems almost alive in the library's gentle light, the strange celestial symbols on its cover shifting subtly as if responding to your qi.",
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'examining',
          text: `"Extraordinary." She leans forward, adjusting her glasses as she examines the tome without touching it. "The binding really is marbled beast hide. I can feel the resonance. These symbols are an ancient script predating the Three Noble Houses."`,
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'thoughtful',
          text: `"The script inside will be archaic, but the diagrams should be clear enough. The refinement process for stellar fire requires perfect balance and harmony. It's not just about power, but about maintaining the celestial nature of the flame."`,
        },
        {
          kind: 'text',
          text: 'She carefully opens the book, her movements reverent. As the pages part, tiny motes of light drift upward like dust caught in sunbeams, except these shimmer with cold starlight. You both watch in silent appreciation as they dance briefly before fading.',
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'stern',
          text: `"I would suggest you study this here, where I can assist with any translations or clarifications you might need. The knowledge contained within is both precious and dangerous. Not because it's forbidden, but because misunderstanding even small details could lead to disastrous results."`,
        },
        {
          kind: 'speech',
          character: shiShuName,
          text: `"Enjoy. You know where to find me once you are done." She gestures toward a nearby table, where a few other ancient texts are piled haphazardly. "I have some other research to finish up, but I will be here if you need me."`,
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Study the book on stellar flame refinement.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'You find a quiet corner in the archives and begin studying the ancient text on stellar flame refinement. The pages seem to shimmer with their own light as you turn them, tiny motes of radiance dancing between the lines of text.',
          },
          {
            kind: 'text',
            text: 'According to the book, stellar fire is unique among elemental flames for its cosmic nature. Though this may seem like a simple statement, it carries profound and complex implications. Not being of this world means that it burns things at a more fundamental level. Such destructive strength is not to be underestimated, and the book warns that many have lost their lives attempting to wield such a flame.',
          },
          {
            kind: 'text',
            text: 'The refinement process described is meticulous and intricate. It requires not raw power, but precise control and an understanding of cosmic balance. The cultivator must guide the fragmented stellar energy back into harmony, allowing it to naturally reform into a sustainable flame.',
          },
          {
            kind: 'text',
            text: '"The true power of stellar fire," reads one passage, "lies not in its heat or destructive capability, but in its perfect internal resonance. Too much one way or the other, and it will destabilize in moments. Do not be fooled by its cold appearance, it is a flame that burns at the very fabric of reality itself."',
          },
          {
            kind: 'text',
            text: 'Finally, you feel you have a grasp on the text. You close the book and take a deep breath, feeling the weight of the knowledge you have just absorbed. The fragment of stellar fire you recovered from the fallen star is still in your possession, and now you feel ready to attempt its refinement.',
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: shiShuName,
      hint: `Return to ${shiShuName} with your findings.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'smiling',
          text: `"You've finished studying the text? Excellent! Did you understand the core principle? From what I can tell, it's a rather complex process."`,
        },
        {
          kind: 'speech',
          character: shiShuName,
          text: `"I've prepared a meditation chamber here in the archives where you can attempt the refinement. The room is shielded against qi fluctuations and should provide the ideal environment. Though I must warn you, the text is clear on one thing: the stellar flame does not respond to mere technical skill. Its refinement demands a complete mastery of all four aspects of creation's harmony. Feel free to use the chamber whenever you feel ready."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: `The ancient text speaks of 'perfect internal resonance', a harmony that transcends technique. Master all four aspects of crafting harmony before attempting the refinement.`,
      completionCondition: `${pathOfSublimeCraftingComplete} >= 1`,
    },
    {
      kind: 'event',
      hint: 'Attempt to refine the stellar flame fragment.',
      completionCondition: `${flameOfTheStarsQuestProgress} >= 1`,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'The meditation chamber is small but serene, with formation arrays etched into the floor and ceiling. You sit cross-legged in the center and take out the fragment of stellar fire you recovered from the fallen star. Even in its weakened state, it pulses with a cold, distant light.',
          },
          {
            kind: 'text',
            text: 'Following the instructions from the ancient text, you begin circulating your qi in the precise pattern described, not to fuel the flame, but to guide it back to harmony. The fragment hovers before you, responding to your movements.',
          },

          {
            kind: 'crafting',
            recipe: stellarFlameRecipe.name,
            buffs: [
              {
                name: 'Stellar Refinement',
                icon: stellarFlame.icon,
                canStack: false,
                stats: {},
                effects: [],
                onRefine: [
                  {
                    kind: 'createBuff',
                    buff: {
                      name: 'Stellar Impurity',
                      icon: stellarRefinement.icon,
                      canStack: true,
                      stats: {
                        control: {
                          value: -0.1,
                          stat: 'control',
                          scaling: 'stacks',
                        },
                      },
                      effects: [],
                      onFusion: [
                        {
                          kind: 'addStack',
                          stacks: {
                            value: -1,
                            stat: undefined,
                          },
                        },
                      ],
                      onRefine: [],
                      stacks: 1,
                      displayLocation: 'perfectionRight',
                    },
                    stacks: {
                      value: 1,
                      stat: undefined,
                    },
                  },
                ],
                onFusion: [
                  {
                    kind: 'createBuff',
                    buff: {
                      name: 'Stellar Instability',
                      icon: stellarInfusion.icon,
                      canStack: true,
                      stats: {
                        intensity: {
                          value: -0.1,
                          stat: 'intensity',
                          scaling: 'stacks',
                        },
                      },
                      effects: [],
                      onFusion: [],
                      onRefine: [
                        {
                          kind: 'addStack',
                          stacks: {
                            value: -1,
                            stat: undefined,
                          },
                        },
                      ],
                      stacks: 1,
                      displayLocation: 'completionRight',
                    },
                    stacks: {
                      value: 1,
                      stat: undefined,
                    },
                  },
                ],
                stacks: 1,
                displayLocation: 'avatar',
              },
            ],
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 3,
            forceSublimeCrafting: true,
            failed: [
              {
                kind: 'text',
                text: "Hours pass as you carefully balance the energies within the stellar fragment. It's delicate work, requiring constant adjustments. At times, the fragment flares dangerously. At others, it dims nearly to extinction. Then, suddenly, a surge of energy erupts from the fragment, sending you flying back against the wall.",
              },
              {
                kind: 'text',
                text: "Grimacing, you pick yourself and begin to tidy up the chamber. The fragment is still intact, but the energies within are now chaotic and unstable. You'll need to try again later.",
              },
              {
                kind: 'exit',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: "Hours pass as you carefully balance the energies within the stellar fragment. It's delicate work, requiring constant adjustments. At times, the fragment flares dangerously. At others, it dims nearly to extinction. Then, finally, you stop. You are making no progress.",
              },
              {
                kind: 'text',
                text: "Grimacing, you begin to tidy up the chamber. Maybe a pause to gather your mind is what you need. You'll need to try again later.",
              },
              {
                kind: 'exit',
              },
            ],
            perfect: [
              {
                kind: 'text',
                text: "Hours pass as you carefully balance the energies within the stellar fragment. It's delicate work, requiring constant adjustments. The fragment responds to your technique, but something is missing. A deeper resonance, a harmony that goes beyond mere skill. The flame hovers tantalizingly close to completion, then slowly dims.",
              },
              {
                kind: 'text',
                text: "You release the energies carefully. The refinement demands something more than technical mastery. The ancient text's warning about 'perfect internal resonance' rings in your mind. You will need to push deeper into the heart of harmony before you can succeed.",
              },
              {
                kind: 'exit',
              },
            ],
            sublime: [
              {
                kind: 'text',
                text: "Hours pass as you carefully balance the energies within the stellar fragment. It's delicate work, requiring constant adjustments. At times, the fragment flares dangerously. At others, it dims nearly to extinction. But you move with perfect harmony, all four aspects of creation flowing through you as one. Slowly, gradually, it begins to stabilize.",
              },
              {
                kind: 'flag',
                flag: flameOfTheStarsQuestProgress,
                value: '1',
                global: true,
              },

              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'flameOfTheStarsCompleted',
              },
              {
                kind: 'text',
                text: 'The refinement is complete. Before you hovers a perfect stellar flame, its radiance both cold and brilliant. The cosmic fire pulses gently, tiny speckles like distant stars visible within its core. You sense its immense potential, a power that could fuel the crafting of extraordinary artifacts.',
              },
              {
                kind: 'text',
                text: "As your breathing returns to normal, you carefully secure the flame in a special containment formation you crafted following the ancient text's instructions. You feel a deep satisfaction at having successfully restored the celestial fire to its proper form.",
              },
              {
                kind: 'addItem',
                item: {
                  name: stellarFlame.name,
                },
                amount: '1',
              },
              {
                kind: 'text',
                text: 'Looking at the ancient book beside you, you remember your promise to return it to the Upper City Archives. You carefully rewrap it in its protective silk covering, feeling a strange reluctance to part with such a valuable source of knowledge.',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: shiShuName,
      hint: `Inform ${shiShuName} of your success.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: 'You find Shi Shu carefully dusting a shelf of scrolls. She turns as you approach, her eyes immediately drawn to the containment formation in your hands and the subtle glow emanating from within it.',
        },
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'smiling',
          text: `"You succeeded." It's not a question but a statement of fact, her voice tinged with genuine admiration. "To successfully refine stellar fire on your first attempt... remarkable. Most cultivators would have considerable difficulty just controlling the fragment, let alone restoring its harmony."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"The text was extremely helpful. I simply followed the instructions carefully."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShuName,
                  pose: 'smiling',
                  text: `She smiles knowingly. "Such modesty. The text provides guidance, yes, but the refinement itself requires extraordinary control and perception. Do not underestimate your achievement."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShuName,
          text: `"I trust you'll put this flame to good use. Such celestial fire can refine materials that ordinary flames could never touch." She gestures to the wrapped book. "And I see you're preparing to return the book. Scholar Lingzhi will be pleased with its timely return. He values punctuality almost as much as knowledge."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I should head to the Upper Archives now. Thank you for your help."`,
              children: [
                {
                  kind: 'speech',
                  character: shiShuName,
                  pose: 'bowing',
                  text: `"The pursuit of knowledge is its own reward. But do visit again sometime. I'd be fascinated to hear what you create with that stellar flame." She bows slightly, then returns to her work, though you notice her glancing back at the containment formation with scholarly curiosity.`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: lingzhiScholar.name,
      hint: `Return the book on stellar flame refinement to Scholar Lingzhi at the ${shenTianCourtName}.`,
      event: [
        {
          kind: 'location',
          location: shenHendaLibraryName,
        },
        {
          kind: 'text',
          text: 'You arrive at the Upper City Archives, the silk-wrapped tome held carefully in your hands. The grand hall seems quieter than before, with only a few cultivators moving silently among the towering shelves.',
        },
        {
          kind: 'text',
          text: 'You find Scholar Lingzhi at his desk, meticulously examining what appears to be a fragment of jade inscribed with tiny, indecipherable symbols. He looks up as you approach, and you notice a flicker of recognition in his eyes.',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `yearMonth - ${stellarFlameBookBorrowedMonth} <= 1`,
              children: [
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'smiling',
                  text: `"Ah, our celestial scholar returns." He carefully sets aside the jade fragment. "And just within the allotted time. I appreciate punctuality almost as much as I do rare knowledge."`,
                },
              ],
            },
            {
              condition: `yearMonth - ${stellarFlameBookBorrowedMonth} > 1 && yearMonth - ${stellarFlameBookBorrowedMonth} <= 3`,
              children: [
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'smiling',
                  text: `"Ah, our celestial scholar returns." He carefully sets aside the jade fragment. "A bit later than expected, but still within acceptable bounds. I hope your studies were fruitful."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'smiling',
                  text: `"Ah, our celestial scholar returns." He carefully sets aside the jade fragment, his expression showing a hint of disapproval. "Rather late, I must say. I was beginning to wonder if the book had been lost. But no matter, it's here now."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You present the wrapped book to him, and he accepts it with reverent hands, his movements practised and precise.',
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          text: `"I trust you found what you were seeking within these pages?" As he asks, his eyes study you carefully, clearly looking for signs of your success or failure."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I was able to refine the stellar flame successfully."`,
              children: [
                {
                  kind: 'text',
                  text: 'His eyebrows rise slightly, the only visible sign of his surprise.',
                },
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'thoughtful',
                  text: `"Fascinating. Most cultivators who attempt such refinement either fail outright or produce a flame so unstable it dissipates within days." He unwraps the book carefully, examining its binding for any signs of damage. Finding none, he nods with satisfaction.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          text: `"You remember, I believe, that I expressed interest in documenting your process? As an archivist, it's my duty to preserve rare knowledge for future generations." He carefully places the book aside and leans forward. "Would you be willing to share your insights? How did the flame behave during refinement? Were there any unexpected phenomena?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"The flame's resonance was different than described in the text. It seemed to respond to emotional states as much as to qi manipulation."`,
              children: [
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'thoughtful',
                  text: `"Emotional resonance with stellar fire? Extraordinary." He quickly retrieves a jade slip and begins making notes. "This suggests a more fundamental connection between consciousness and cosmic forces than previously documented. The implications are... significant."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You spend some time describing the refinement process in detail, while Scholar Lingzhi listens intently, occasionally interrupting with precise questions about specific aspects of the procedure.',
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          pose: 'smiling',
          text: `"Your observations are invaluable. The archives have few firsthand accounts of successful stellar fire refinement, and none so detailed." He finishes his notes and carefully stores the jade slip in his robes.`,
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          text: `"In the spirit of knowledge exchange, I believe I should offer something in return." He reaches beneath his desk and retrieves a small ornate box. "These are my personal notes on two advanced crafting techniques that complement celestial fire particularly well. They are not widely known, but I believe you have demonstrated the necessary skill and responsibility to make use of them."`,
        },
        {
          kind: 'text',
          text: 'He opens the box to reveal two jade slips nestled in velvet, each glowing with a faint blue light.',
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          pose: 'smiling',
          text: `"They are based on the works of one of Lu Bu Lin's own head crafters, Zong Lin of the Emerald Archive. Their focus is invoking stellar energy, then expending it in a controlled nova directed at particular impurities or materials. Quite the little masterpieces, if I do say so myself." He smiles slightly.`,
        },
        {
          kind: 'speech',
          character: lingzhiScholar.name,
          pose: 'offering',
          text: `"Consider these a gesture of appreciation from the archives. Knowledge begets knowledge, after all." He closes the box and presents it to you with both hands.`,
        },
        {
          kind: 'unlockCraftingTechnique',
          craftingTechnique: stellarInfusion.name,
        },
        {
          kind: 'unlockCraftingTechnique',
          craftingTechnique: stellarRefinement.name,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Thank you for your generosity. These will be invaluable."`,
              children: [
                {
                  kind: 'speech',
                  character: lingzhiScholar.name,
                  pose: 'smiling',
                  text: `"Use them well. And perhaps, when next you embark on some esoteric pursuit, consider sharing your findings with the archives again." He smiles slightly. "You've proven yourself an adept practitioner and valuable contributor to our knowledge. The Upper Archives will welcome your return."`,
                },
                {
                  kind: 'text',
                  text: 'You take your leave of the Upper City Archives, the box of jade slips securely stored alongside your newly refined stellar flame. You feel a sense of accomplishment not just from mastering the refinement process, but also from gaining recognition from a scholar as respected as Lingzhi.',
                },
                {
                  kind: 'text',
                  text: "As you descend from the Upper City, you can't help but wonder what wondrous artifacts you might create with your new flame and techniques. The possibilities seem as vast and brilliant as the night sky itself.",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rewards: [],
};
