import type { ChoiceStepChoice, EventStep } from '../../../types/event';
import type { MiscItem } from '../../../types/item';
import { resurrectionMark } from '../../techniques/blood/2/resurrectionMark';
import { seedCycle } from '../../techniques/blossom/2/seedCycle';
import { feilianStance } from '../../techniques/fist/2/feilianStance';
import { zephyrWard } from '../../techniques/cloud/2/zephyrWard';
import { reflectiveReforging } from '../../techniques/weapon/2/reflectiveReforging';
import { endlessDark } from '../../techniques/celestial/2/endlessDark';
import icon from '../../../assets/item/misc/sixSchoolsCompendiumIcon.png';

const bloodAccountRead = 'sixSchoolsCompendiumBloodAccountRead';
const blossomAccountRead = 'sixSchoolsCompendiumBlossomAccountRead';
const fistAccountRead = 'sixSchoolsCompendiumFistAccountRead';
const cloudAccountRead = 'sixSchoolsCompendiumCloudAccountRead';
const weaponAccountRead = 'sixSchoolsCompendiumWeaponAccountRead';
const celestialAccountRead = 'sixSchoolsCompendiumCelestialAccountRead';

const accountMenuLabel = 'sixSchoolsCompendiumAccountMenu';

interface AccountDefinition {
  title: string;
  readFlag: string;
  techniqueName: string;
  steps: EventStep[];
}

const createAccountChoice = ({
  title,
  readFlag,
  techniqueName,
  steps,
}: AccountDefinition): ChoiceStepChoice => ({
  text: title,
  children: [
    ...steps,
    { kind: 'unlockTechnique', technique: techniqueName },
    { kind: 'flag', flag: readFlag, value: '1', global: true },
    { kind: 'gotoLabel', label: accountMenuLabel },
  ],
});

const accountChoices: ChoiceStepChoice[] = [
  createAccountChoice({
    title: 'Blood Account: The Lamp Below Yinying',
    readFlag: bloodAccountRead,
    techniqueName: resurrectionMark.name,
    steps: [
      {
        kind: 'text',
        text: 'You turn to the Blood Account: The Lamp Below Yinying and begin reading.',
      },
      {
        kind: 'text',
        text: `<i>Source: Foreman Guo's shift ledger from the east gallery of Yinying Mine. The final entries bore Sui Lan's name in a different hand.</i>`,
      },
      {
        kind: 'text',
        text: "<i>Below the lifts of Yinying Mine, every crew lamp carried a red thread matched to a name on the shift board. A lamp that returned alone was hung above the lift, its thread tied to the missing miner's name, and the empty lamps accumulated in the stone alcove with each one marked for someone still below.</i>",
      },
      {
        kind: 'text',
        text: `<i>The east gallery collapsed at the end of a shift, driving dust through the lift doors and across the names on the board. Lamps emerged from the haze. Old Fen's lamp stayed below with the trapped crew and the day's tally. Black veins climbed a miner's throat, and the foreman sealed the gallery.</i>`,
      },
      {
        kind: 'text',
        text: "<i>Sui Lan, the mine physician, opened her palm on a jagged nail beside the seal, tied Old Fen's lamp to her wrist, and descended with a roll of clean cloth. Its light showed ore carts, smooth ancient walls, and handprints pressed into dust from the wrong side.</i>",
      },
      {
        kind: 'text',
        text: `<i>The lamp died beside the buried gallery, and something moving through the wall opened Sui Lan from shoulder to hip. She fell against the shift board, smearing the trapped miners' names with blood. Darkness closed around the lamp, so she pressed that blood beneath her ribs and held it there. The mark burned through her coat.</i>`,
      },
      {
        kind: 'text',
        text: `<i>Sui Lan woke with her cheek against the stone, the wound closed badly and her fingers still around the lamp. She followed its red thread to the trapped crew, bound the miner with the black veins away from the others, and led them through the old handprints toward a ventilation shaft. At dawn, the foreman hung the lamp above the lift with Sui Lan's name tied beside Old Fen's, and the mine kept both names lit.</i>`,
      },
      {
        kind: 'text',
        text: `You lower your eyes to the open page and follow Sui Lan's hands, opening your palm and carrying the pain beneath your ribs as you hold the mark there. The old wound in the story closes in your mind. Call for the same command, and the blood answers.`,
      },
    ],
  }),
  createAccountChoice({
    title: "Blossom Account: The Orchard at Jade's Edge",
    readFlag: blossomAccountRead,
    techniqueName: seedCycle.name,
    steps: [
      {
        kind: 'text',
        text: `You turn to the Blossom Account: The Orchard at Jade's Edge and begin reading.`,
      },
      {
        kind: 'text',
        text: `<i>Source: The village healer's record of Mei Ruo's testimony, copied into the collection by the Loremaster from the western orchard at the Jade Forest perimeter.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The Jade Bloom reached the orchard at the forest's edge, and the trees began to fruit with green crystal. Peaches split on the branches, irrigation water hardened around the stones, and a sweet metallic taste settled in every mouth that worked the soil. Mei Ruo kept the orchard while the rest of her family left.</i>`,
      },
      {
        kind: 'text',
        text: `<i>She found one clean seed in her father's work robe and planted it in the ash beside the blocked channel. Its root split the crystal, the stalk drove through the furrow, and a white flower opened above the ruined trees while green colour drained from the soil into its petals.</i>`,
      },
      {
        kind: 'text',
        text: '<i>By evening, the flower edges had turned black, so Mei Ruo steeped the fallen petals for villagers whose skin had begun to shine. She gathered the fragrance clinging to the cloth around the bowl and pressed it into the next furrow. The wind carried the rest away.</i>',
      },
      {
        kind: 'text',
        text: '<i>A new shoot rose from the poisoned stem and opened beside the first furrow, drawing jade from the ground as it withered. The villagers carried its petals from house to house while Mei Ruo followed the dying blooms, planting what they left behind across the orchard. Each flower collapsed over new ground.</i>',
      },
      {
        kind: 'text',
        text: `<i>By harvest, the orchard had become a line of blackened stems and clean earth, with new leaves pushing through the rows where the crystal had lain. Mei Ruo gave each household a seed and kept the tree nearest her father's grave for last.</i>`,
      },
      {
        kind: 'text',
        text: `You trace Mei Ruo's work from the seed beneath the ash to the flower in poisoned soil, gathering the last breath of the dying bloom and carrying it toward new ground. The cycle opens in your hands, ready to begin again.`,
      },
    ],
  }),
  createAccountChoice({
    title: 'Fist Account: The Burial at Shou Plains',
    readFlag: fistAccountRead,
    techniqueName: feilianStance.name,
    steps: [
      {
        kind: 'text',
        text: 'You turn to the Fist Account: The Burial at Shou Plains and begin reading.',
      },
      {
        kind: 'text',
        text: `<i>Source: The burial keeper's register from the southern barrows of Shou Plains, matched against the family's account of the interment.</i>`,
      },
      {
        kind: 'text',
        text: "<i>At dusk on the Shou Plains, a family carried an ancestor's ash jar toward the barrows, picking their way between white stones sunk into the grass and old offerings hardened by rain. Duan Kuo followed with a bell staff across his shoulders.</i>",
      },
      {
        kind: 'text',
        text: `<i>A spirit beast came over the nearest mound and knocked the ash jar from the bearer's hands, but Duan Kuo caught it against his chest and drove his heel into the ground between its jaws and the broken procession. The beast landed among the mourners, its claws tearing through the burial cloth.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The beast swiped at his head, and Duan Kuo turned with the blow, letting the claws drag him around the barrow stone. His shoulder struck the earth, but his fist found the beast's ribs and his feet carried him back into its path. The family continued along the burial road, gathering the spilled ash in their sleeves as they went.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The beast caught Duan Kuo across the waist and threw him against the sealed barrow, breaking the bell staff beneath him. He planted one hand on the stone, rolled under the strike that followed, and rose inside the creature's reach, each step turning its body toward the empty side of the hill.</i>`,
      },
      {
        kind: 'text',
        text: '<i>The family reached the barrow and set the ash beneath its stone lid, and the burial seal took hold beneath their hands. Duan Kuo carried the broken staff into the grass. The mourners found his footprints wound around the grave, pressed so deeply into the wet earth that the path remained through the rain.</i>',
      },
      {
        kind: 'text',
        text: `You set your feet beside the open book and follow Duan Kuo around the sealed barrow, letting the imagined strike carry your weight so you can turn with it and return through the opening it leaves. Your hands learn the path, and your thoughts catch up to the movement.`,
      },
    ],
  }),
  createAccountChoice({
    title: 'Cloud Account: The Last Crossing of Mountain View Pass',
    readFlag: cloudAccountRead,
    techniqueName: zephyrWard.name,
    steps: [
      {
        kind: 'text',
        text: 'You turn to the Cloud Account: The Last Crossing of Mountain View Pass and begin reading.',
      },
      {
        kind: 'text',
        text: '<i>Source: The winter road ledger written by the caravan master who received the medicine at the far switchback of Mountain View Pass.</i>',
      },
      {
        kind: 'text',
        text: "<i>Winter medicine left Jiao Rest Stop in a convoy bound for the villages beyond Mountain View Pass, where the road had narrowed to wet stone between the mountain wall and cloud-filled emptiness. Lin Yue walked beside the rear cart with one hand resting on the mule's harness.</i>",
      },
      {
        kind: 'text',
        text: '<i>Lin Yue drew the air against the slope, and rain struck the invisible wall and streamed down its face. The medicine chests stayed dry while the mules found level ground beneath their hooves, so the drivers moved by the sound of the storm beating on either side of them.</i>',
      },
      {
        kind: 'text',
        text: '<i>A section of road broke away beneath the medicine cart, and the wind tore through the ward, pulling the driver toward the drop. Lin Yue caught the harness, but the gale had split the ward from roof to ground.</i>',
      },
      {
        kind: 'text',
        text: '<i>Lin Yue released the broken wall, sending its wind past the cart and into the far cliff, where it curled back in a roar. She caught the returning current and laid it across the road, the new shelter settling low over the stones as the drivers dragged the medicine to safety.</i>',
      },
      {
        kind: 'text',
        text: '<i>The convoy reached the far switchback as the storm took the road behind it, and Lin Yue remained beneath the pass, feeding wind into the gap. The rain fell straight again. The villagers returned for the medicine and found a line of rope bells tied along the safe edge of the mountain.</i>',
      },
      {
        kind: 'text',
        text: `You raise one hand over the page and gather the air around you, letting the shelter split so the force rushes past your skin. You pull that moving current back into a wall, and the wind settles where Lin Yue placed it.`,
      },
    ],
  }),
  createAccountChoice({
    title: 'Weapon Account: The Guardian of the Clockwork Forge',
    readFlag: weaponAccountRead,
    techniqueName: reflectiveReforging.name,
    steps: [
      {
        kind: 'text',
        text: `You turn to the Weapon Account: The Guardian of the Clockwork Forge and begin reading.`,
      },
      {
        kind: 'text',
        text: `<i>Source: Qiu Dao's ledger from the salvage camp outside the north gate of Clockwork Forge. Its final entry records the night the camp was evacuated.</i>`,
      },
      {
        kind: 'text',
        text: `<i>Qiu Dao kept a brass tray beside his workbench for the tags and buckles of workers killed in the Northern Wastes. He repaired their armour for the next crew, but never melted anything stamped with a name.</i>`,
      },
      {
        kind: 'text',
        text: `<i>Raiders broke through the forge's north gate and crossed the salvage yard toward the camp stores. The ancient guardian came out after them and drove them back to the gate. A raider's hammer split the plates over its shoulder, so Qiu dragged a broken cart to the gate and stripped its iron frame for braces.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The forge's defenders followed the raiders through the gate to drive them back inside. The guardian blocked the narrow passage. The defenders struck it to get past, and it struck back. Their blows knocked away its face and hands. Qiu fitted broken tools and cart iron over the damaged frame, each new plate overlapping the last.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The raiders retreated into the forge, and its defenders chased them inside. The camp workers pulled the gate shut while the guardian held the entrance. Qiu bolted the dead workers' name tags to its chest and hung a lantern inside its frame so the camp could find the gate through the snow.</i>`,
      },
      {
        kind: 'text',
        text: `<i>The camp left before dawn. Qiu's final entry lists the names on the tags he had fixed to the guardian's chest.</i>`,
      },
      {
        kind: 'text',
        text: `You follow the repair across the guardian's shoulder, tracing the brace beneath each overlapping plate. You set your hands in the same order, learning where to meet the next blow and how to hold your ground beneath it.`,
      },
    ],
  }),
  createAccountChoice({
    title: 'Celestial Account: The False Dawn at Falling Star Observatory',
    readFlag: celestialAccountRead,
    techniqueName: endlessDark.name,
    steps: [
      {
        kind: 'text',
        text: 'You turn to the Celestial Account: The False Dawn at Falling Star Observatory and begin reading.',
      },
      {
        kind: 'text',
        text: `<i>Source: Wei Shulan's observation journal from the Falling Star Observatory, checked against the bells rung from the path below.</i>`,
      },
      {
        kind: 'text',
        text: '<i>A fallen star settled above the eastern ridge of the Falling Star Observatory, and the sundials cast different shadows beneath it. The bells rung from the path below sounded under a pale sky while the moon appeared beside the sun, leaving those still on the ascent to time their climb by guesswork.</i>',
      },
      {
        kind: 'text',
        text: `<i>Apprentice Wei Shulan found the error in the old instruments: the star dragged darkness across the land while the Firmasphere kept moving above it. The senior observers redrew their charts, and Shulan carried shallow bowls onto the highest roof, setting them beneath the moon.</i>`,
      },
      {
        kind: 'text',
        text: "<i>Each night, the bowls held a thin silver light, which Shulan poured into the observatory's upper formation. At dawn, the lamps beneath the dome burned with a colder flame, and the charts changed beneath the stored light's touch.</i>",
      },
      {
        kind: 'text',
        text: "<i>The fallen star opened above the ridge, and the observatory went dark, so Shulan sent the gathered moonlight upward. White light struck the star, turned gold, and spread across the fields as a false dawn. In that brief morning, every shadow pointed to the star's true course.</i>",
      },
      {
        kind: 'text',
        text: `<i>The star folded shut and the sun returned, leaving the bells below reset and the charts redrawn. The observatory kept the bowls on its highest roof, where Shulan's shadow continued to point toward the moon even at noon.</i>`,
      },
      {
        kind: 'text',
        text: `You trace the moonlight's path from the bowls to the sky with one finger. You hold the gathered night in your breath and turn it upward. A thin gold line catches at the edge of your sight, and you find the path from darkness into day.`,
      },
    ],
  }),
];

export const sixSchoolsCompendium: MiscItem = {
  kind: 'misc',
  name: 'Collection of Accounts of the Six Schools',
  description:
    'A collection of stitched field accounts rests inside a thick leather cover. The title page credits the Loremaster, who gathered records from mines, orchards, burial grounds, roads, forges, and observatories. Six coloured threads mark the bindings. Read the accounts to recover the practices preserved in them.',
  icon,
  realm: 'meridianOpening',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Read',
      event: [
        {
          kind: 'text',
          text: 'You draw the collection from your pack and set it across your knees. The thick leather cover is stiff from age, and six coloured threads have been sewn into its spine.',
        },
        {
          kind: 'text',
          text: 'You work the cord loose and open the cover. Six stitched account-books rest inside it, their pages yellowed at the edges and darkened where wet fingers have turned them.',
        },
        {
          kind: 'text',
          text: `<i>Preface. The court histories remember who ruled, who won, and who ascended. They have little space for the miner who went below for the empty lamps, the orchard keeper who planted in poisoned soil, or the road worker who held a mountain path open for strangers. I collected those lives from ledgers, witness marks, burial registers, repair books, and observatory journals. I have kept the names where the record gave them, and left the dead to speak through what their hands accomplished. If a practice survives in these pages, it survives because someone needed it.</i>`,
        },
        {
          kind: 'text',
          text: 'You read the contents, tracing each title with a fingertip. Six accounts are listed beneath the same six coloured threads. Each account can be read on its own.',
        },
        { kind: 'label', label: accountMenuLabel },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Read an account',
              children: [
                {
                  kind: 'choice',
                  choices: [...accountChoices, { text: 'Close the collection', children: [] }],
                },
              ],
            },
            { text: 'Close the collection', children: [] },
          ],
        },
      ],
    },
  ],
};
