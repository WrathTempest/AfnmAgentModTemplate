import type { MiscItem } from '../../../types/item';
import type { UnlockTechniqueStep } from '../../../types/event';
import { dropletTechniques } from '../../techniques/none/droplet/dropletTechniques';
import icon from '../../../assets/item/misc/dragonInTheDryWell.png';

const manualName = 'The Dragon in the Dry Well';

export const dropletHandlingManual: MiscItem = {
  kind: 'misc',
  name: manualName,
  icon,
  description:
    'A silver dragon coils beneath a cracked well on the cover of this blue silk book. Its stitched scales catch beneath your thumb, and a small pearl sits between its teeth. Inside, diagrams of its throat and folded body fill the pages beneath a Nine Mountain Sect inventory seal.',
  realm: 'coreFormation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Study the techniques',
      event: [
        {
          kind: 'text',
          text: 'You open the book at its inventory seal. A folded sheet has been sewn into the binding ahead of the silver diagrams, its lower edge stained brown. The handwriting shrinks as it approaches the bottom, fitting the last lines around the stain. You ease the fold flat and begin to read.',
        },
        {
          kind: 'text',
          text: '<i>I spent my last droplet bringing down the beast at the well. Its body broke the parapet as it fell. I lowered a rope past its body, and the people sheltering below caught it. I looped it beneath my arms, and they hauled me down. A woman bound my leg with the well rope. Above us, claws scraped over the stones. I had enough strength to kill the beasts prowling above us an hour earlier. By then I needed both hands to lift my leg.</i>',
        },
        {
          kind: 'text',
          text: '<i>I worked out the first exercise with my back against the well wall. Each time I reached for the qi gathering inside me, I scattered it. The woman kept her hand over my mouth when the beasts passed overhead. I let the gathering qi settle while I listened to their claws scrape the stone. A droplet finally held. The methods that follow brought us out of the well. Practise them while you have the time.</i>',
        },
        {
          kind: 'text',
          text: "You turn to <i>Dragon's Hibernation</i>. The dragon lies folded beneath the empty well, its tail tucked against its throat. You follow that inward turn with your qi, holding the small hollow at its centre open. Your first attempt collapses when you draw on it. You begin again, letting your breath complete its course before you reach inward. This time, the gathered qi presses against your awareness, dense enough to hold its shape. Beside the diagram, the author has underlined the warning that this recovery can carry a depleted cultivator only so far.",
        },
        {
          kind: 'text',
          text: "The next exercise, <i>Thunder in a Dewdrop</i>, encloses a pearl between the dragon's jaws. A silver practice seal fills the facing page, its surface hardening beneath your touch. You form the enclosing curve and drive a thin thread of qi against the book's practice seal. The impact leaves a bright ring inside the pearl. Repeated strikes crowd it with light until your fingers ache from holding the shape. When you feed a droplet through the opening at its base, the rings collapse together. The discharge kicks your hands apart and scorches a black spot through the practice seal.",
        },
        {
          kind: 'text',
          text: "Under <i>Seal the Deluge</i>, the dragon coils around a figure curled against a well wall. You spread the pearl's enclosure outward, overlapping its edges until a curved shell stands before you. You touch the practice seal on the facing page to wake it. A pulse of qi strikes the shell hard enough to send a tremor through your teeth. You brace the shell through a second blow, then a third. When it breaks, its fragments drive back into the seal, stripping the silver from the page in a single flash.",
        },
        {
          kind: 'text',
          text: 'You return to the opening exercises and work through them with the book closed. On the final exercise, the shell closes cleanly around you. As you release it, the silver remaining in the binding flakes onto your knees. You brush it aside and fold the stained account along its old crease, taking care where the paper has worn thin.',
        },
        { kind: 'removeItem', item: { name: manualName }, amount: '1' },
        ...dropletTechniques.map<UnlockTechniqueStep>((technique) => ({
          kind: 'unlockTechnique',
          technique: technique.name,
        })),
      ],
    },
  ],
};
