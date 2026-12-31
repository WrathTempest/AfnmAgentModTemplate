import { MiscItem } from '../../../types/item';
import { UnlockTechniqueStep } from '../../../types/event';
import icon from '../../../assets/item/misc/sixPointedFormationScrollIcon.png';
import { formationSigils } from '../../techniques/none/formations/sigil/formationSigils';

const scrollName = 'Six-Pointed Formation Scroll';

export const sixPointedFormationScroll: MiscItem = {
  kind: 'misc',
  name: scrollName,
  description:
    'A broad silk practice scroll is divided into six panels around a flat jade reservoir. Lacquered mineral ink forms shallow channels leading from the reservoir to six school-specific terminal glyphs. A Shen Tian court catalogue mark survives on one roller, partly covered by a Nine Mountain Sect inventory seal.',
  icon,
  realm: 'qiCondensation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Study the techniques',
      event: [
        {
          kind: 'text',
          text: 'You unroll the scroll across the floor and pin its corners beneath four stones. Lacquered lines stand slightly above the silk, forming six sets of physical channels around a jade disc no wider than your thumb. Old scorch marks darken the cloth beside several abandoned routes.',
        },
        {
          kind: 'text',
          text: 'The court catalogue entry identifies the scroll as the final practice copy from a Shen Tian research project. Its formation scholars wanted one standard core to support sigils from all six schools without replacing the channels around it. Successive hands crowd the margins in brown, red, and faded black ink. A later Nine Mountain Sect inventory strip records the diagram set as complete when it entered the sect vault.',
        },
        {
          kind: 'text',
          text: 'The discarded arrangements show why the work took so long. A blood glyph split under the thin output prepared for a cloud formation. A blossom glyph clogged a weapon channel with green residue. One celestial test burned through the channel prepared for a cloud glyph, leaving a silver scar in the lacquer. Every school processed the returning flow through a different terminal node, and forcing one notation into another destroyed the circuit.',
        },
        {
          kind: 'text',
          text: 'In the finished layout, the jade reservoir stands in for a formation core. It feeds a pressure glyph, a split node, and a return channel shared by all six tests. Beyond that channel, each panel keeps the terminal glyph of its own school. A note beside the reservoir warns that every completed cycle will consume the conductive ink carrying it.',
        },
        {
          kind: 'text',
          text: 'You press qi into the jade disc. The first pulse crosses the shared channels and enters the blood glyph, where the red strokes tighten the returning flow to the rhythm in your wrist. At the blossom glyph, the same measured input slows and leaves the bitter scent of crushed stems on your fingers. The fist glyph sends it back in a single firm beat that runs from your knuckles to your shoulders.',
        },
        {
          kind: 'text',
          text: 'You turn the scroll and test the remaining panels. The cloud glyph spreads cool pressure across your next breath. The weapon glyph condenses the flow until the brass cap on the roller rings beneath your fingertip. Pale gold and silver light alternate through the celestial glyph before the final current returns to the jade disc.',
        },
        {
          kind: 'text',
          text: 'With the scroll turned back to its starting position, the finished method becomes clear. The court scholars standardized the source, pressure, split, and return path. Each school-specific glyph receives that stable output and reshapes it before the formation releases it. You work the sequence again, switching from one terminal node to the next while holding the flow through every shared channel steady.',
        },
        {
          kind: 'text',
          text: 'The completed cycles leave loose black flakes along the panels. You gather the spent ink on one fingertip and redraw the six terminal glyphs across the blank lower margin, then use the last charge in the jade reservoir to test them in order. Each produces the same response as its original. The jade cracks after the celestial glyph fades, and the scorched silk curls around six copies drawn by your own hand.',
        },
        { kind: 'removeItem', item: { name: scrollName }, amount: '1' },
        ...formationSigils.map<UnlockTechniqueStep>((action) => ({
          kind: 'unlockTechnique',
          technique: action.name,
        })),
      ],
    },
  ],
};
