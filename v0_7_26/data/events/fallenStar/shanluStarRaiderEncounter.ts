import { LocationEvent } from '../../../types/location';
import { starRaiders } from '../../characters/starRaiders/starRaiders';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { shardsV } from '../../items/technique/shard';

const shanluMinorStarRaided = 'shanluMinorStarRaided';

export const shanluStarRaiderEncounter: LocationEvent = {
  rarity: 'transcendent',
  pity: true,
  condition: `${shanluMinorStarRaided} == 0`,
  event: [
    {
      kind: 'text',
      text: 'A black splinter whistles over the crop heads and buries itself in the irrigation bank beside you. Blue light clouds inside it, and the fragment crumbles before you can reach it. Beyond the farthest rows, crystal scrapes against stone.',
    },
    { kind: 'flag', flag: shanluMinorStarRaided, value: '1', global: true },
    {
      kind: 'text',
      text: 'You follow the sound beyond the worked fields to a shallow crater choked with grass. Rain has rounded the rim, dried mud rings mark the bottom, and roots have spread through cracks in a handcart-sized mass of black crystal. One side of the casing has split outward. Fresh shards cover the crushed weeds beneath a narrow column of blue light.',
    },
    {
      kind: 'text',
      text: 'A white-faced creature drags itself through the fresh breach with one long arm hooked over the rim. Loose black shards barely hold its torso around a dim blue core. More shards slough from the creature, their light clouding over before they collapse into dust above the ground.',
    },
    {
      kind: 'text',
      text: 'The creature plants its hand against the crater rim and heaves itself upright. Half its shoulder comes apart under the strain, but it clears the crater in one bound. Its first blow drives your feet ankle-deep into the soft earth and knocks your guard aside. You wrench your arms back up as its shadow closes over you and the second fist comes down.',
    },
    {
      kind: 'speech',
      character: starRaiders[8].name,
      pose: 'shouting',
      text: `"Down!"`,
    },
    {
      kind: 'text',
      text: 'A hooked blade whistles over your shoulder and takes the creature through the elbow. Its severed arm has not struck the ground when five cultivators land around the crater. One drives a crystal wedge into the rim while the others uncoil formation-script chains and close in with short hammers raised.',
    },
    {
      kind: 'speech',
      character: starRaiders[8].name,
      text: `Huang Qiang keeps his blade between you and the creature. "Can you stand? Good. Stay behind us. This world's qi is already stripping it apart, but dying beasts still kill."`,
    },
    {
      kind: 'text',
      text: "A formation chain snaps around the creature's chest and yanks it off balance. A short hammer crushes its remaining arm against the crater rim, and the hooked blade splits its white face as it twists. Once severed, the pieces lose their light and crumble before they finish sliding into the crater.",
    },
    {
      kind: 'speech',
      character: starRaiders[9].name,
      pose: 'examining',
      text: `"The casing is small. It held one beast, and there is no open tear." Wu Jing kneels beside the fallen crystal and presses two fingers to its surface. "It is stable enough to dismantle."`,
    },
    {
      kind: 'speech',
      character: starRaiders[8].name,
      text: `"You heard her. Set the wedges first, then take the core. Anything still moving gets the hammer." Huang Qiang looks back at you. "You reached the casing first, so you have first-right share. Watch from outside the chains."`,
    },
    {
      kind: 'text',
      text: 'The raiders drive six wedges into the crystal and join them with a formation chain. At each hammer strike, the chain flashes and a clean plate breaks from the star. They pack every plate into a lined case before cutting deeper. Within half an hour, the blue column is gone and the handcart-sized mass has become a row of sealed boxes.',
    },
    {
      kind: 'text',
      text: 'Huang Qiang opens the smallest box and gives you a pale fruit wrapped in silver cloth, followed by a bundle of ten thin technique splinters. The fruit is cold through the wrapping, but its skin remains firm under your thumb.',
    },
    {
      kind: 'addItem',
      item: { name: starEssenceFruit.name },
      amount: '1',
    },
    {
      kind: 'dropItem',
      items: shardsV.map((shard) => ({ item: { name: shard.name }, amount: '1' })),
      count: '10',
    },
    {
      kind: 'speech',
      character: starRaiders[8].name,
      pose: 'offering',
      text: `"Here, take these. The haul is small by our standards, but all of it survived the crossing cleanly." Huang Qiang closes the box. "If another star lands, leave the centre alone and mark the sky above it. We follow the light."`,
    },
  ],
};
