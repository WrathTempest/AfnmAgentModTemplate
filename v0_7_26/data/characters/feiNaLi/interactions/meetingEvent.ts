import { EventStep } from '../../../../types/event';
import { tr } from '../../../../util/translation';
import { spiritCoreMap } from '../../../items/material/spiritCore';
import { feiNaLiMetMonth, feiNaLiName, feiNaLiUnlocked } from '../feiNaLiFlags';

// Only a Life Flourishing spirit core holds enough qi to rouse her cold core. The
// wake choice is gated on holding one; the player can step away and return with one.
const lifeFlourishingCore = { name: spiritCoreMap.lifeFlourishing.name };

/**
 * Discovery event, run from the gated Second Mountain building once
 * finalMasterpieceUncovered is set. The Second Elder's final masterpiece has sat
 * dormant in the workshop since her maker died. The player's living presence is what
 * finally wakes her: the cloth crosses into flesh, and the first thing she sees is
 * the player, who has to tell her what became of her maker. Sets feiNaLiUnlocked,
 * after which she wanders.
 */
export const feiNaLiMeetingEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'The passage past the loom opens into a smaller room, and the air here turns cool and still, heavy with cedar and old dye. Grey dust lies thick over the shelves of folded cloth and the long workbench, where a row of needles is laid out by size and a half-sewn robe is folded at one end. A single chair stands in the middle of the floor.',
  },
  {
    kind: 'text',
    text: 'In the chair sits a woman, life-sized, settled back against one arm of it. Up close you see she is made of something strange. Cloth, maybe? But also skin, as if it transmuted from a fine pale weave into flesh. Her hair is a fall of dark thread, and the knuckles of her folded hands are picked out in tiny stitches that run down and fade as they reach her wrist. A cloth has been bound across her eyes, and grey dust has gathered along her shoulders and in the folds of her dress.',
  },
  {
    kind: 'text',
    text: `You crouch by the chair. Under the surface of her chest a thread of light moves, slow and faint, with long dark gaps between the beats. Asleep, or dormant, you have no idea which. Then you place it. A cultivator's core, the same as the one in your own chest, but cold, with barely any qi left moving in it.`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `Press a spirit core to her chest and pour its qi into the cold core.`,
        condition: {
          kind: 'item',
          item: lifeFlourishingCore,
          amount: 1,
        },
        children: [
          {
            kind: 'removeItem',
            item: lifeFlourishingCore,
            amount: '1',
          },
          {
            kind: 'text',
            text: 'You press a spirit core to her chest and let its qi pour down into the cold core. The light seizes it, drinks it in, and flares full and bright as the spirit core crumbles, spent, in your hand. Then, the cloth begins to change. The pale weave of her skin deepens and turns soft, the stitches at her knuckles melt away, and the thread of her hair loosens into living hair. Her chest rises, her hands stir, and her head turns until the cloth bound over her eyes is facing you square on.',
          },
        ],
      },
      {
        text: `Step away from the chair.`,
        children: [
          {
            kind: 'text',
            text: "You step back from the chair and leave her cold and still. You'll need to bring a Life Flourishing spirit core when you return.",
          },
          {
            kind: 'exit',
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: `For a moment she only sits there, awake and still, her face held toward you. Her hands move over the arms of the chair and then over each other, fingertips pressing along her own knuckles and the line of her jaw, as if to check they are really there. Her breath evens out, and her face stays turned to you.`,
  },
  {
    kind: 'speech',
    character: feiNaLiName,
    nameOverride: tr('????'),
    text: `She reaches out until her fingers close around your hand, and with her other hand she presses the palm, slow, following the shape of it. "What are you?"`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"A person. The same as you."`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'worried',
            nameOverride: tr('????'),
            text: `"The same as me." Her grip tightens. "Good. I'd rather not be the only one of whatever I am."`,
          },
        ],
      },
      {
        text: `"A cultivator. I came down through the workshop and found you in the chair."`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'thoughtful',
            nameOverride: tr('????'),
            text: `"From outside, then." Her free hand reaches past the chair and feels only air. "So this room isn't the whole of it. How big is it out there? How far does it go?"`,
          },
        ],
      },
      {
        text: `"Someone who came looking for you."`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'thoughtful',
            nameOverride: tr('????'),
            text: `"Looking for me." Her thumb stops on your knuckles. "I've been awake about a minute, and someone's already come looking. That's either very good or very bad. Which is it?"`,
          },
        ],
      },
    ],
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Do you remember anything from before you woke?"`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'weary',
            nameOverride: tr('????'),
            text: `She goes still, her face tipping down. "One thing. It's been sitting there the whole time we've been talking, and I keep going back to it."`,
          },
        ],
      },
      {
        text: `"Where did you come from?"`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'worried',
            nameOverride: tr('????'),
            text: `"I don't know. There's a gap where that should be." Her face tips down. "There's one thing left in it, though. It's been there since I woke."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: feiNaLiName,
    pose: 'thoughtful',
    nameOverride: tr('????'),
    text: `"It's a voice. A woman's. She keeps calling me the same thing, over and over." Her thumb moves across your knuckles. "'My Fei Na Li.' That's all I remember. Everything past that started when you woke me."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Then it's your name. Hold onto it."`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'worried',
            text: `"Mine." She closes her hand tighter around yours. "I don't know who she was, but she left me a name, and that's worth something. Fei Na Li." She says it again, quietly, like she's trying it on. "Yes. I'll keep it."`,
          },
        ],
      },
      {
        text: `"Whose voice do you think it was?"`,
        children: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'thoughtful',
            text: `"No idea. She's not here, and the name is the only thing she left me." Her face lifts toward you. "Maybe I'll find out who she was, in time. For now I've got the name. Fei Na Li. That part I'm sure of."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: feiNaLiName,
    pose: 'weary',
    text: `She lets your hand go and gets her feet under her, one hand on the chair until the floor stops tilting. Her face turns toward the doorway and the cool air coming through it. "There's a lot of room out that way. I can feel it open up past the walls." She straightens. "I won't learn any of it sitting in this chair."`,
  },
  {
    kind: 'speech',
    character: feiNaLiName,
    pose: 'smiling',
    text: `She crosses to the doorway and stops there, one hand on the frame, her face turned back to you. "Come and find me, once I've found my feet out there. I will want to know more."`,
  },
  {
    kind: 'analytics',
    type: 'progression',
    eventName: 'feiNaLiMeeting',
  },
  {
    kind: 'flag',
    flag: feiNaLiUnlocked,
    value: '1',
    global: true,
  },
  {
    kind: 'flag',
    flag: feiNaLiMetMonth,
    value: 'month',
    global: true,
  },
  {
    kind: 'updateCharacterDefinition',
    character: feiNaLiName,
  },
  {
    kind: 'text',
    text: 'She steps out into the passage and climbs toward the daylight at the head of the workshop, surer on her feet with each step. By the time you reach the open air she is already on the road below, walking down off the mountain.',
  },
];
