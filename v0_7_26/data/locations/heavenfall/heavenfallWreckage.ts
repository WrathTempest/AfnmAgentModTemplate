import worldMapArt2 from './../../../assets/worldMap/appearances/heavenfall-wreckage/variant.png';
import type { GameLocation } from '../../../types/location';
import campImage from '../../../assets/locations/isometric/heavenfallWreckage.jpg';
import bg from '../../../assets/locations/bg/heavenfallWreckage.png';
import campIcon from '../../../assets/locations/icon/heavenfallWreckage.png';
import { fruitsIV } from '../../items/fruit/fruits';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { shardsIV } from '../../items/technique/shard';
import { shenHendaTransportSeal } from '../../items/transportSeals/shenHendaTransportSeal';
import { heavenfallWreckageName, hangingPavilionsName, innerHallsName } from '../locationNames';
import { fallenCourt } from './fallenCourt';
import { heavenfallWreckageEntered } from '../../events/heavenfallWreckageEnter';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import trialDeviceIcon from '../../../assets/item/artefact/formationCoreIV.png';
import { hangingPavilionsUnlocked, fallenRoadDiscipleChallengeHeard } from '../../quests/questFlags';

export const heavenfallWreckage: GameLocation = {
  name: heavenfallWreckageName,
  battleArena: 'desertRuins',
  description:
    'Canvas tents stand at the foot of the fallen city. Treasure hunters lay jade fittings and ancient weapons across their market stalls, while a healer dresses wounds beneath a cream tent. Beyond the camp, a broken avenue climbs into the ruins still hanging above the Wastes.',
  image: bg,
  locationArt: campImage,
  icon: campIcon,
  realm: 'coreFormation',
  realmProgress: 'Early',
  screenEffect: 'dust',
  music: 'Reststop',
  ambience: 'Market',
  size: 'small',
  position: { x: -2519, y: -3481 },
  unlocks: [{ location: fallenCourt, condition: heavenfallWreckageEntered, distance: 1 }],
  buildings: [
    {
      kind: 'attunementExtractor',
      position: { x: 0.62, y: 0.58 },
    },
    {
      kind: 'relicAppraiser',
      position: { x: 0.21482811438618, y: 0.78147465437788 },
    },
    {
      kind: 'custom',
      name: 'Trial Resonator',
      icon: trialDeviceIcon,
      condition: '1',
      position: { x: 0.5029512913064905, y: 0.38698924731182793 },
      eventSteps: [
        {
          kind: 'text',
          text: 'A low ringing draws you towards the wreckage at the centre of the camp. Part of a hall has come down here, its roof buried in the sand beside it. Through a split in the wall, you see a bronze ring hanging above a stone basin. The ring turns slowly in the air, passing through the broken beam that has fallen across it.',
        },
        {
          kind: 'text',
          text: 'You squeeze through the gap and brush sand from the basin. Condensed qi elixir has dried in its carved channels. As you lean over it, the Fallen Court comes into view through the ring. You can make out stairs and doorways, close enough to touch, though the court lies far uphill. The image breaks apart as the ring turns, leaving you looking at the wall behind it.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Fill the basin with three Core Formation Condensed Qi Elixirs.',
              condition: {
                kind: 'item',
                item: { name: condensedQiElixirMap.coreFormation.name },
                amount: 3,
              },
              children: [
                {
                  kind: 'spawnMapEvent',
                  location: fallenCourt.name,
                  cost: { item: condensedQiElixirMap.coreFormation.name, amount: 3 },
                  success: [
                    {
                      kind: 'text',
                      text: 'The elixir spreads through the channels and sinks into the stone. Above you, the ring stops turning. The ringing swells, drowning out the voices from camp, and the Fallen Court fills the opening again. A sealed doorway shudders open, shedding dust from its lintel. You catch sight of the stairs leading up to it before the ring begins to turn again. You leave the empty bottles beside the basin and head outside to find those stairs.',
                    },
                  ],
                  unavailable: [
                    {
                      kind: 'text',
                      text: 'As you bring the first bottle over the basin, qi presses against your hand. Loose grains of sand lift from the rim and hang in the air beneath your fingers. You draw back and put the bottles away.',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Fill the basin with three Pillar Creation Condensed Qi Elixirs.',
              showCondition: hangingPavilionsUnlocked,
              condition: {
                kind: 'item',
                item: { name: condensedQiElixirMap.pillarCreation.name },
                amount: 3,
              },
              children: [
                {
                  kind: 'spawnMapEvent',
                  location: hangingPavilionsName,
                  cost: { item: condensedQiElixirMap.pillarCreation.name, amount: 3 },
                  success: [
                    {
                      kind: 'text',
                      text: 'The stronger elixir fills the channels with light. Through the ring, the Fallen Court drops out of view and you find yourself looking between the higher pavilions. Prismatic qi gathers around a sealed chamber, drawing its walls clear of the surrounding wreckage. You watch until you can place it among the bridges, then collect the empty bottles and leave the basin.',
                    },
                  ],
                  unavailable: [
                    {
                      kind: 'text',
                      text: 'Qi pushes against the bottle as you lower it towards the basin. You draw it back before pouring. Through the ring, several chambers shine among the Hanging Pavilions. You put the elixir away and turn towards the path uphill.',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Fill the basin with three Life Flourishing Condensed Qi Elixirs.',
              showCondition: fallenRoadDiscipleChallengeHeard,
              condition: {
                kind: 'item',
                item: { name: condensedQiElixirMap.lifeFlourishing.name },
                amount: 3,
              },
              children: [
                {
                  kind: 'spawnMapEvent',
                  location: innerHallsName,
                  cost: { item: condensedQiElixirMap.lifeFlourishing.name, amount: 3 },
                  success: [
                    {
                      kind: 'text',
                      text: 'The basin grows warm beneath your hands. Through the ring, you see the empty platform, then the galleries beyond it. One of the bronze reservoirs fills with light. As its outlet opens, a chamber takes shape across the broken stone, clear enough for you to recognise its entrance before the ring turns away.',
                    },
                  ],
                  unavailable: [
                    {
                      kind: 'text',
                      text: 'Light fills the ring before you can pour. Several chambers are already visible beyond the central platform. You draw the bottles back from the pressure above the basin and put them away.',
                    },
                  ],
                },
              ],
            },
            { text: 'Return to the camp.', children: [{ kind: 'exit' }] },
          ],
        },
      ],
    },
    {
      kind: 'market',
      position: { x: 0.32842405999014374, y: 0.680783410138249 },
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [
          { name: healingPillMap.coreFormation.name, stacks: 5 },
          { name: regenPillMap.coreFormation.name, stacks: 5 },
          { name: recuperationPillMap.coreFormation.name, stacks: 2 },
          ...fruitsIV.map((item) => ({ name: item.name, stacks: 3 })),
          ...shardsIV.map((item) => ({ name: item.name, stacks: 5 })),
          { name: shenHendaTransportSeal.name, stacks: 1, valueModifier: 6 },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 2,
      refreshMonths: 1,
    },
    {
      kind: 'healer',
      position: { x: 0.7448209219622, y: 0.73147465437788 },
    },
  ],
  worldMap: {
    generation: 'variant',
    art: {
      image: worldMapArt2,
      region: { x: -3005, y: -4178, width: 1153, height: 1206 },
    },
  },
};
