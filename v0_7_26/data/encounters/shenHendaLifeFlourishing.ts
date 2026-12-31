import { LocationEvent } from '../../types/location';
import { genericGuard } from '../characters/genericGuard';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { lunarFeather } from '../items/material/lunarFeather';
import { tempestPlumeCore } from '../items/material/tempestPlumeCore';
import { shenHendaCityName } from '../locations/locationNames';

export const shenHendaWardPetition: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `The ward arch over the next crossing burns red as you approach. Clerks pull pedestrians behind painted screens, and six wardwrights kneel around an open control plate. None of them reaches for a weapon.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'bowing',
      text: `The senior clerk meets you outside the arch and bows with a black jade tally held across both palms. "Senior {forename}. This ward cannot distinguish your cultivation from an attack. May we correct it while you are here?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Examine the district control plate.`,
          children: [
            {
              kind: 'text',
              text: `The alarm channel is cut to measure any pressure above Pillar Creation as a single surge. You separate its upper strokes with the wardwright's jade knife, giving the formation room to measure what it senses.`,
            },
            { kind: 'pose', character: genericMaleCultivator.name, pose: 'examining' },
            {
              kind: 'text',
              text: `The wardwright replaces the control plate. Red light recedes from the arch, then returns in six narrow bands that pass over your skin one at a time. The crossing opens. Beyond the screens, handcarts begin moving again.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'examining',
              text: `The clerk studies the six readings on his tally. "It can distinguish you now." He gives the altered plate to a waiting courier. "Take this pattern to the district workshop. Replace the old alarm channels."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '2',
            },
          ],
        },
        {
          text: `Let the formation record your qi.`,
          children: [
            {
              kind: 'text',
              text: `You rest two fingers against the black jade tally. Its cold surface grows hot, and a line of gold works through the stone beneath your fingertips. A chip jumps from the tally's edge and rings against the cobbles at your feet. The ward arch answers with a low note you feel through the soles of your feet.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'examining',
              text: `The clerk lifts the tally from the control plate and shows you the chipped edge. "The jade will not hold your imprint past a year, Senior." He seals a rubbing of the gold line inside a courier tube and stamps it with the ward office seal.`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: `Wait for the wardwrights to lower the arch.`,
          children: [
            {
              kind: 'text',
              text: `The clerk raises the black tally. Wardwrights at both ends of the crossing pull their control pins in sequence. Red light breaks into square sections and goes dark above you. They remain kneeling until you pass beneath the arch.`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'empowered',
  condition: 'realm >= lifeFlourishing',
  cooldown: { key: 'shenHendaWardPetition', min: 24, max: 36 },
};

export const shenHendaOpenStreet: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Two noble processions face each other across a market street. Lin attendants hold a yellow canopy over an empty chair. Gian guards carry a cloud-carved palanquin. Both groups spot you. The canopy and palanquin turn toward you together, blocking the road from wall to wall.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `The two captains kneel at the same distance from your feet. One speaks over the other. "Senior {forename}, our houses ask the honour of escorting you through the lower city."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Accept the Lin escort.`,
          children: [
            {
              kind: 'text',
              text: `The Lin attendants set the chair beneath their yellow canopy and hold the silk curtain aside for you. Gian guards lower their palanquin and bow from the opposite wall. When you sit, the Lin procession lifts the chair and carries you through the market at walking pace.`,
            },
            {
              kind: 'speech',
              character: genericGuard.name,
              text: `At the end of the market, the Lin captain kneels beside the chair and opens a moon-white case. Cold light runs along the barbs of a feather inside. "The Lin offer this Lunar Feather for your cultivation, Senior."`,
            },
            {
              kind: 'addItem',
              item: lunarFeather,
              amount: '1',
            },
          ],
        },
        {
          text: `Accept the Gian escort.`,
          children: [
            {
              kind: 'text',
              text: `The Gian guards bring their palanquin to the ground. Clouds carved into its door curl around the silver handle. Lin attendants fold their canopy and bow from the opposite wall as you step inside. The Gian procession carries you between the market stalls at walking pace.`,
            },
            {
              kind: 'speech',
              character: genericGuard.name,
              text: `At the end of the market, the Gian captain opens the door and kneels beside it. He sets a silver case on the stones and lifts its lid. Lightning crawls over the feathers packed around the core inside. "House Gian offers this Tempest Plume Core for your cultivation, Senior."`,
            },
            {
              kind: 'addItem',
              item: tempestPlumeCore,
              amount: '1',
            },
          ],
        },
        {
          text: `"Put those away and open the street."`,
          children: [
            {
              kind: 'text',
              text: `The Lin attendants fold the canopy. Gian guards lower the palanquin and lift it onto its side. Both processions press against opposite walls, leaving a clear path between them. Merchants push their carts into the space behind you.`,
            },
            {
              kind: 'speech',
              character: genericGuard.name,
              pose: 'bowing',
              text: `Neither captain rises. "As Senior commands."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: `Walk between the two processions.`,
          children: [
            {
              kind: 'text',
              text: `You step toward the narrow gap between canopy and palanquin. Silk scrapes stone as both groups pull their offerings out of your path. The captains stay on their knees. Their attendants remain silent until the market noise closes around you again.`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'empowered',
  condition: 'realm >= lifeFlourishing',
  cooldown: { key: 'shenHendaOpenStreet', min: 24, max: 36 },
};

export const shenHendaDefenseTrial: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Warning gongs sound across the southern ward. Formation crews fill the rooftops, feeding qi into a blue barrier stretched between twelve stone towers. At street level, a guard captain holds up a red command flag and the barrier seals across your path.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `The captain plants the flagstaff and bows. "Senior {forename}. This formation is meant to hold a Life Flourishing attack long enough to empty the district. Will you test it?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Press one fingertip against the barrier.`,
          children: [
            {
              kind: 'text',
              text: `Cold resistance meets your fingertip. You add pressure. The nearest tower groans, roof tiles jump beneath the formation crews, and a white fracture races across the barrier toward all eleven remaining towers. You lift your hand. The fracture stops a finger's width from each anchor stone.`,
            },
            {
              kind: 'speech',
              character: genericGuard.name,
              text: `The captain walks to the mark left by your fingertip. It is the only clear patch in the blue barrier. "One contact reached every anchor." He snaps the red flag toward the rooftops. "Mark the load on each tower. We rebuild from those figures."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: `Decline the test.`,
          children: [
            {
              kind: 'speech',
              character: genericGuard.name,
              pose: 'bowing',
              text: `The captain bows again and cuts his flag downward. The barrier parts along the centre of the street. Formation crews hold their stations as you pass through.`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'empowered',
  condition: 'realm >= lifeFlourishing',
  cooldown: { key: 'shenHendaDefenseTrial', min: 24, max: 36 },
};
