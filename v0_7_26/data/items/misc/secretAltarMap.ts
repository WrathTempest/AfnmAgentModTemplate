import { MiscItem } from '../../../types/item';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import { bronzeBellAltar } from '../../locations/coreFormation/bronzeBellAltar';
import { layeredRampartAltar } from '../../locations/coreFormation/layeredRampartAltar';
import { stillwaterAltar } from '../../locations/coreFormation/stillwaterAltar';
import mapIcon from '../../../assets/item/misc/secretAltarSurveyIcon.png';

export const secretAltarMap: MiscItem = {
  kind: 'misc',
  name: 'Sealed Altar Survey',
  icon: mapIcon,
  description:
    'A roll of waxed linen is braced by three removable bronze ribs, each cut with a different set of teeth. A black-ink route leaves Mountainview Pass, crosses the river valley, and ends at a walled sanctuary beneath the western peaks. Three stitched blue paths continue from the sanctuary toward a waterfall court, a spring above the terraces, and bell towers overlooking the gorge. A faded Nine Mountain Sect seal surrounds three empty panels and a single compression glyph.',
  realm: 'coreFormation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Trace the hidden routes',
      condition: `${secretAltarMapStudied} == 0`,
      event: [
        {
          kind: 'text',
          text: 'You unroll the survey across a boundary stone at Mountainview Pass and align its eastern edge with the road and river below. The ink leaves the maintained road where it turns north, runs west across the river valley, and climbs through several ridges toward the distant peaks. Half-buried stones capped with bronze mark the first leg.',
        },
        {
          kind: 'text',
          text: 'You follow the bronze-capped markers west across the valley. At the first river bend, you cross a narrow stone bridge with half its parapet lying in the shallows. The markers continue through cedar slopes to a ridge above a walled compound and its flooded terraces. You spread the survey on the ground. Its three blue-stitched paths begin at the compound below, several ridges west of Mountainview Pass.',
        },
        {
          kind: 'location',
          location: layeredRampartAltar.name,
        },
        {
          kind: 'text',
          text: "You take the western path beside a blue-white waterfall. A narrow stair slick with lichen cuts into the gorge wall. Beneath the lowest step, you press the survey's first bronze rib into a matching socket, and a section of the retaining wall grinds inward. The opening leads into a stone court divided by descending ramparts, where silver channels carry water around a sealed altar door. You pull the rib free and take a charcoal rubbing of the glyph cut into the door's lintel.",
        },
        {
          kind: 'unlockLocation',
          location: layeredRampartAltar.name,
        },
        {
          kind: 'location',
          location: stillwaterAltar.name,
        },
        {
          kind: 'text',
          text: "You follow the northern path uphill beside the compound's irrigation channels. Beyond broken sluice gates and flooded paddies, three clear streams meet around a pale spring. You pull reeds from a copper-lined socket and fit the second bronze rib into it. A sluice opens beneath the island, lowering the water until a paved route appears across the flooded court. At the sealed door on the far bank, you retrieve the rib and take a second rubbing.",
        },
        {
          kind: 'unlockLocation',
          location: stillwaterAltar.name,
        },
        {
          kind: 'location',
          location: bronzeBellAltar.name,
        },
        {
          kind: 'text',
          text: 'You take the final path up the wooded rise north of the sanctuary. Low cloud beads on the cedar needles, and bronze posts lead you to three bell towers above the gorge. At the centre of their circular court, you fit the last rib into a socket where three channels meet. Stone catches withdraw from a door in the cliff, and the rising wind sounds the bells one after another. You recover the rib and take the final rubbing.',
        },
        {
          kind: 'unlockLocation',
          location: bronzeBellAltar.name,
        },
        {
          kind: 'text',
          text: 'You spread the survey across the paving and fold its three marked margins over the central seal. The rubbings join into an inscription naming the walled compound as a Nine Mountain Sect compression sanctuary. A second line records the duties assigned here: clearing the headwater channels, tending the terraces, and sounding the bells when qi pressure rose through the formation. No lamps burn in the compound below, though water continues through its channels. The door before you presses the same dense qi against your skin as the other two.',
        },
        { kind: 'flag', flag: secretAltarMapStudied, value: '1', global: true },
        { kind: 'removeItem', item: { name: 'Sealed Altar Survey' }, amount: '1' },
      ],
    },
  ],
};
