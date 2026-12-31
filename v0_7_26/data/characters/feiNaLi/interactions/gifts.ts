import { GiftCharacterInteraction } from '../../../../types/character';
import { heartFiber } from '../../../items/treasure/heartFiber';
import { qiteraFiber } from '../../../items/material/qiteraFiber';
import { soulvine } from '../../../items/material/soulvine';
import { thirstingFibers } from '../../../items/material/thirstingFibers';
import { gravitysilk } from '../../../items/material/gravitySilk';
import { verdantSpringFlax } from '../../../items/material/verdantSpringFlax';
import { fleshweavingSprout } from '../../../items/material/fleshweavingSprout';
import { witheringFiber } from '../../../items/material/witheringFiber';
import { dualisticThreadCore } from '../../../items/material/dualisticThreadCore';
import { createGiftInteraction } from '../util/createGiftInteraction';

// While she is Core Formation she works in cheaper, coarser thread and silk, the kind
// she can afford to ruin while she learns the world. Heart Fibers, her lifelong staple,
// lead the set.
export const feiNaLiCfGifts: GiftCharacterInteraction[] = [
  createGiftInteraction(
    heartFiber.name,
    10,
    2,
    `"You hunt the stitches up on the mountain, so you'll turn up Heart Fibers. I still work with them, same as she did. Bring me a handful and I'll put them to use."`,
    `She rolls a fiber between her fingers, feeling the grain. "Wound a little fast, but I can still use them. Thank you, {forename}."`,
    `"Another time. I'm in no hurry."`,
  ),
  createGiftInteraction(
    qiteraFiber.name,
    8,
    2,
    `"The qi-condensation beasts shed a coarse fiber. Qitera. Rough and cheap, good for practice cloth I don't mind ruining. Grab me a bundle if you pass any."`,
    `She flattens a strand under her thumb. "Rough as ever. Just right for the work I'm still getting wrong. Thanks."`,
    `"No bother. It's not worth going out of your way for."`,
  ),
  createGiftInteraction(
    soulvine.name,
    5,
    2,
    `"Soulvine, if you come across it. The inner strands pull out into a thread that holds qi and won't fray. I want to see how fine I can spin it."`,
    `She strips a length and runs it through her fingers for snags. "Clean the whole way down. This'll spin well. My thanks."`,
    `"Leave it. It keeps fine where it grows."`,
  ),
  createGiftInteraction(
    thirstingFibers.name,
    5,
    2,
    `"Thirsting Fibers soak up dye and qi alike. I've an idea for a piece that lives on whatever it's steeped in, and I need them to test it. Could you find me some?"`,
    `She presses a few to her palm and feels them pull at the damp there. "Still thirsty. Good. Now I'll find out if the idea works. Thank you."`,
    `"Another day. The idea will keep."`,
  ),
  createGiftInteraction(
    gravitysilk.name,
    3,
    2,
    `"Gravitysilk is the hard one to get and the one I want most. It hangs heavier than it should, so a robe cut from it guards like armour without the weight on your shoulders. Even a little would do."`,
    `She lets a length pool in her hand, testing the strange drag of it. "There it is, heavier than thread has any right to be. I've wanted to work this a long while. Truly, thank you."`,
    `"I understand. It's no easy thing to find."`,
  ),
];

// At Pillar Creation she takes on larger, stranger work and wants finer stock: living
// flax, fibers that knit to skin or drink life, and the soulless thread cores that came
// close to what she is. She still asks for Heart Fibers in bulk to keep the work moving.
export const feiNaLiPcGifts: GiftCharacterInteraction[] = [
  createGiftInteraction(
    heartFiber.name,
    20,
    2,
    `"I'm taking on bigger pieces now, and I burn through Heart Fibers faster than I'd like. A real stock of them would keep me working for months. Bring me what you can spare."`,
    `She sinks both hands into the pile and sorts them by feel, quick and sure. "Enough for a whole season's work. You make this easy on me, {forename}."`,
    `"That's fine. I'll make what I have last."`,
  ),
  createGiftInteraction(
    verdantSpringFlax.name,
    5,
    2,
    `"Verdant Spring Flax combs out into a linen that stays cool against the skin in any heat. I want enough for a set of summer robes. Could you gather me some?"`,
    `She bends a stalk and feels it give. "Good long fibers in this. It'll comb out clean. My thanks."`,
    `"No matter. The warm months aren't gone yet."`,
  ),
  createGiftInteraction(
    fleshweavingSprout.name,
    4,
    2,
    `"Flesh-Weaving Sprout grows a fiber that knits into living skin and leaves no scar. I want to understand how. It's close to what I am, and I'd like to know it. Find me a few?"`,
    `She cups the sprouts and goes still, feeling them try to take to her palm. "They reach for me. I came off a table that did the same. Thank you. This will teach me something."`,
    `"Another time. I'm in no rush to open that one up."`,
  ),
  createGiftInteraction(
    witheringFiber.name,
    3,
    2,
    `"Withering Fiber is the reverse of most of my work. Thread that pulls the life out of what it touches instead of holding it in. I want to know it, if only to know what to guard against. Bring me a little."`,
    `She handles it carefully, feeling the dry drag of it. "Cold, and hungry with it. I'll keep this well clear of the rest of my stock. Worth understanding, though. Thank you."`,
    `"Just as well, perhaps. It's not a kind thing to carry."`,
  ),
  createGiftInteraction(
    dualisticThreadCore.name,
    2,
    2,
    `"A pair of Dualistic Thread Cores, if you can manage it. Two qi natures wound into one strand that never settles. They got close to a living thread and stopped short, the way the ones before me did. I'd give a lot to study two side by side."`,
    `She sets them a hand apart and holds her palm in the gap, feeling them push against each other. "Out of step, both of them, neither giving way. There's a year of work sitting here. Thank you, truly."`,
    `"I understand. They're hard to part with."`,
  ),
];
