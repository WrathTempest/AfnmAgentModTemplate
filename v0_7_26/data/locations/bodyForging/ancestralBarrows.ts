import { GameLocation } from '../../../types/location';
import { Buff } from '../../../types/buff';
import { TechniqueElement, techniqueElements, elementToName } from '../../../types/element';
import { CombatStatistic } from '../../../types/stat';
import { EventStep } from '../../../types/event';

import bg from '../../../assets/locations/bg/ancestralBarrows.png';
import icon from '../../../assets/locations/icon/ancestralBarrows.png';
import worldMapArt from '../../../assets/worldMap/appearances/ancestral-barrows/variant.png';
import bloodVowIcon from '../../../assets/item/talisman/vowOfBlood.png';
import blossomVowIcon from '../../../assets/item/talisman/vowOfBlossom.png';
import celestialVowIcon from '../../../assets/item/talisman/vowOfCelestial.png';
import cloudVowIcon from '../../../assets/item/talisman/vowOfCloud.png';
import fistVowIcon from '../../../assets/item/talisman/vowOfFist.png';
import weaponVowIcon from '../../../assets/item/talisman/vowOfWeapon.png';
import namelessVowIcon from '../../../assets/item/talisman/powerTalisman.png';
import { hungryGhoul } from '../../monsters/bodyForging/hungryGhoul';
import { restlessAncestor } from '../../monsters/bodyForging/restlessAncestor';
import { cryptOfTheFist } from './cryptOfTheFist';
import { cryptOfTheBlossom } from './cryptOfTheBlossom';
import { ancestralBarrowsName } from '../locationNames';
import { alphaPlus } from '../../../util/alphaBuff';
import { ancestralRemains } from '../../items/treasure/ancestralRemains';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { ancestralSarcophagus } from '../../items/mount/ancestralSarcophagus';
import { twisted } from '../../../util/twisted';

import { ancestralAltarFound, ancestralSarcophagusBound } from '../../flags/eventFlags';
import { tr, t } from '../../../util/translation';

// 9 years * 360 days/year
const vowDurationDays = 9 * 360;

const elementVowIconMap: Record<TechniqueElement, string> = {
  blood: bloodVowIcon,
  blossom: blossomVowIcon,
  celestial: celestialVowIcon,
  cloud: cloudVowIcon,
  fist: fistVowIcon,
  weapon: weaponVowIcon,
  none: namelessVowIcon,
};

const elementBoostStatMap: Record<TechniqueElement, CombatStatistic> = {
  blood: 'bloodBoost',
  blossom: 'blossomBoost',
  celestial: 'celestialBoost',
  cloud: 'cloudBoost',
  fist: 'fistBoost',
  weapon: 'weaponBoost',
  none: 'noneBoost',
};

const makeAncestralVowBuff = (element: TechniqueElement): Buff => {
  const stats: Partial<Record<CombatStatistic, { value: number; stat: undefined }>> = {};
  stats[elementBoostStatMap[element]] = { value: 25, stat: undefined };
  for (const e of techniqueElements) {
    if (e === element) continue;
    stats[`${e}Disabled` as CombatStatistic] = { value: 1, stat: undefined };
  }
  return {
    name: `Ancestral Vow of ${elementToName[element]}`,
    displayName: tr('Ancestral Vow of {elementToName_element_}', {
      elementToName_element_: t(elementToName[element], {}, 'element'),
    }),
    icon: elementVowIconMap[element],
    canStack: false,
    stats,
    stacks: 1,
    stacksAreDays: true,
    effectHint:
      'Can be changed by returning to the altar in the <num>12th</num> month of any year.',
  };
};

const bloodVowBuff = makeAncestralVowBuff('blood');
const blossomVowBuff = makeAncestralVowBuff('blossom');
const celestialVowBuff = makeAncestralVowBuff('celestial');
const cloudVowBuff = makeAncestralVowBuff('cloud');
const fistVowBuff = makeAncestralVowBuff('fist');
const weaponVowBuff = makeAncestralVowBuff('weapon');
const namelessVowBuff = makeAncestralVowBuff('none');

// Consume all vow buffs (clears any active vow before granting a new one)
const clearAllVowSteps: EventStep[] = [
  bloodVowBuff,
  blossomVowBuff,
  celestialVowBuff,
  cloudVowBuff,
  fistVowBuff,
  weaponVowBuff,
  namelessVowBuff,
].map((buff): EventStep => ({
  kind: 'consumeBuff',
  buff,
  amount: '9999',
}));

const swapVowSteps = (buff: Buff, element: TechniqueElement | 'none'): EventStep[] => {
  const isNameless = element === 'none';
  const elementName = isNameless ? '' : t(elementToName[element], {}, 'element');
  return [
    {
      kind: 'text',
      text: isNameless
        ? tr(
            'You will be only be able to use techniques that do not belong to a school for the next nine years. Are you sure you wish to take this vow?',
          )
        : tr(
            'You will be unable to use techniques other than <elem>{elementName}</elem> techniques for the next nine years. Are you sure you wish to take this vow?',
            { elementName },
          ),
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Do not take the vow',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Yes, take the vow',
          children: [],
        },
      ],
    },
    ...clearAllVowSteps,
    {
      kind: 'createBuff',
      buff,
      amount: String(vowDurationDays),
      persistBeyondEvent: true,
    },
    {
      kind: 'text',
      text: isNameless
        ? tr(
            'The altar qi settles around you, cool and deliberate. The vow is sealed. For the coming nine years no schools are open to you, as only those without a progenitor will come at your call.',
          )
        : tr(
            'The altar qi settles around you, cool and deliberate. The vow is sealed. For the coming nine years, only the <elem>{elementName}</elem> path is open to you.',
            { elementName },
          ),
    },
  ];
};

const releaseVowSteps: EventStep[] = [
  ...clearAllVowSteps,
  {
    kind: 'text',
    text: 'The motifs dim one by one. The binding releases. You feel the weight lift from your cultivation path.',
  },
];

const leaveSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'You lower your hands. The glow holds steady, patient.',
  },
];

// The full choice block, offered both on first discovery and each annual return.
// All 7 vow types are always available; the year-element text above highlights
// which one the altar currently favours.
const allVowChoiceBlock: EventStep = {
  kind: 'choice',
  choices: [
    {
      text: `Vow of ${elementToName['blood']}`,
      children: swapVowSteps(bloodVowBuff, 'blood'),
    },
    {
      text: `Vow of ${elementToName['blossom']}`,
      children: swapVowSteps(blossomVowBuff, 'blossom'),
    },
    {
      text: `Vow of ${elementToName['fist']}`,
      children: swapVowSteps(fistVowBuff, 'fist'),
    },
    {
      text: `Vow of ${elementToName['cloud']}`,
      children: swapVowSteps(cloudVowBuff, 'cloud'),
    },
    {
      text: `Vow of ${elementToName['weapon']}`,
      children: swapVowSteps(weaponVowBuff, 'weapon'),
    },
    {
      text: `Vow of ${elementToName['celestial']}`,
      children: swapVowSteps(celestialVowBuff, 'celestial'),
    },
    {
      text: 'Vow of the Nameless',
      children: swapVowSteps(namelessVowBuff, 'none'),
    },
    {
      text: 'Release the current vow',
      children: releaseVowSteps,
    },
    {
      text: 'Leave',
      children: leaveSteps,
    },
  ],
};

export const altarVowOfferSteps: EventStep[] = [
  {
    kind: 'text',
    text: 'You press your hand to the altar face. The formation responds, channels running bright through the carved lines, each motif brightening in sequence until all seven are active.',
  },
  {
    kind: 'text',
    text: 'You can sense clearly that this was intended to focus the qi of a cultivator to the exclusion of all else. Taking a vow here would bind your path, <name>restricting you to a single school</name> for its duration. Only those who are certain of their chosen path should take such a vow.',
  },
  allVowChoiceBlock,
];

export const ancestralBarrows: GameLocation = {
  name: ancestralBarrowsName,
  battleArena: 'barrowEarth',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  description:
    'Long before even the Nine Mountain Sect was established, these barrows stood in the depths of the Shou Plains. Who those buried within once were has been lost to time, but a faint echo of their once-mighty strength still remains, a source of great revelations to those with the bravery to face them.',
  image: bg,
  screenEffect: 'smoke',
  music: 'Crypt',
  ambience: 'Crypt',
  icon: icon,
  size: 'small',
  position: { x: 1520, y: 248 },
  unlocks: [
    {
      location: cryptOfTheFist,
      exploration: 1,
      distance: 1,
      event: [
        {
          kind: 'text',
          text: 'As you explore the shrouded corridors of the barrows, you come across a great door with the sigil of a fist carved above.',
        },
        {
          kind: 'unlockLocation',
          location: cryptOfTheFist.name,
        },
      ],
    },
    {
      location: cryptOfTheBlossom,
      exploration: 2,
      distance: 1,
      event: [
        {
          kind: 'text',
          text: 'As you explore the shrouded corridors of the barrows, you come across a great door with the sigil of a blossom carved above.',
        },
        {
          kind: 'unlockLocation',
          location: cryptOfTheBlossom.name,
        },
      ],
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: hungryGhoul,
      intro: [
        {
          kind: 'text',
          text: 'As you explore the constrained corridors of the barrows, a low growl sounds from beside you. That noise is the only warning you get before a figure leaps out of the darkness, its face split open and leaking corrupted qi.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: restlessAncestor,
      intro: [
        {
          kind: 'text',
          text: 'A shuffling sound accompanies a slowly moving radiance in the corridor ahead of you. The figure of a long-dead cultivator, kept animated by the echo of the power it once held. Twisted qi thrums from it, tainting the air. Such unlife is an affront to the heavens, and it falls to you to put it down.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'barrowsLampFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'A side niche off the main corridor holds a single small sarcophagus, sized for a child or a relic rather than a body. The air inside smells of cold stone and dry incense long burned out. A lamp formation has been worked into the ceiling above the lid, dust-choked and dark. Whatever it used to throw across the small grave has been out a long time.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the niche.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back into the corridor and continue on.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Re-light the lamp.',
              children: [
                {
                  kind: 'text',
                  text: 'You brush the dust from the grooves and trace the carving with your fingertips.',
                },
                // Layout: 5x4. s9 at (1,4) feeds north into a pre-placed
                // splitThree (F) at (1,2). F outputs in three directions at
                // 0.3x of input each:
                //   top    -> (1,1) post-top boost cell -> (1,0) = a3
                //   left   -> (0,2) -> off-grid (wasted output)
                //   right  -> (2,2) post-right boost cell -> (3,2) = a5
                //
                // Pool: V x1, P x1, D x1. Three amplifiers, three boost cells
                // ((1,3) pre-F, (1,1) post-top, (2,2) post-right). No turns
                // needed; each beam reaches its sink head-on.
                //
                // Thresholds: a3 = 3, a5 = 5. The a5 branch is the binding
                // constraint. The post-right boost stacks on top of F's 0.3x
                // partial, so V on post-right doubles whatever F.right
                // delivered after the pre-F amp.
                //
                // Two distinct valid strategies:
                //   1. UPSTREAM V: V at pre-F (1,3), P/D distributed downstream.
                //      F_input = 18. F.top = 5.4, F.right = 5.4. Both branches
                //      already over their thresholds; downstream amps are buffer.
                //      e.g. V (1,3) + P (1,1) + D (2,2):
                //           a3 = 5.4+2 = 7.4 ✓, a5 = 5.4+1 = 6.4 ✓.
                //   2. BOTTLENECK V: V on post-right (2,2), light pre-F, P on
                //      post-top.
                //      e.g. D (1,3) + P (1,1) + V (2,2):
                //           F_input = 10. F.top = 3, F.right = 3.
                //           a3 = 3+2 = 5 ✓, a5 = 3*2 = 6 ✓.
                //
                // Failure case: V wasted on post-top while D throttles post-right.
                //   P (1,3) + V (1,1) + D (2,2):
                //     F_input = 11. F.top = 3.3*2 = 6.6 ✓ (overkill on easy sink),
                //     F.right = 3.3+1 = 4.3 ✗ (a5 stays dark).
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'barrowsLamp',
                  displayName: 'Ancestor Lamp',
                  layout: `
                    .  a5 .  .  .
                    .  .  .  .  a5
                    .  F  .  .  .
                    .  .  .  .  .
                    .  s9 .  .  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'addOne', count: 2 },
                      { nodeId: 'turnRight', count: 3 },
                      { nodeId: 'turnLeft', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a5', minActivated: 2 }],
                  success: [
                    {
                      kind: 'text',
                      text: "Light catches in the grooves and runs the length of the carving, and the glyph above the small sarcophagus warms into a slow steady glow. With the lamp lit, the dust on the lid lifts in a thin spiral and you can see the seam down the centre of the sarcophagus has been worked open by long use. Inside, wrapped in the cloth the family laid them in, sit the ancestor's remains, kept whole through the dark by the lamp the formation once carried.",
                    },
                    {
                      kind: 'addItem',
                      item: { name: ancestralRemains.name },
                      amount: '8',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The glyph stays cold. You step back from the niche and let the dust settle again across the grooves.',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      rarity: 'transcendent',
      condition: `${ancestralSarcophagusBound} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: "The sickening qi of the barrows thickens as you go deeper, denser than anything in the outer passages. It pools around a chamber at the corridor's end, heavy enough to press like a material weight against your senses. Carefully, you peer inside. The chamber is wide and circular, dominated by a stone sarcophagus suspended at chest height by eight formation-inscribed chains. Ancient and intricate work, the chains are unlike anything else in these you've seen. Figures move around it, twisted, mishapen specimens of ghouls and restless undead, pressing themselves against the sarcophagus as if worshipping it.",
        },
        {
          kind: 'text',
          text: "If you want to investigate futher, you'll need to clear them out.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave them be for now',
              children: [
                {
                  kind: 'text',
                  text: 'You decide to leave the creatures be for now.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Engage the walking dead',
              children: [],
            },
          ],
        },
        {
          kind: 'combat',
          enemies: [
            twisted(alphaPlus(restlessAncestor)),
            twisted(alphaPlus(hungryGhoul)),
            twisted(alphaPlus(restlessAncestor)),
            twisted(alphaPlus(hungryGhoul)),
          ],
          victory: [
            {
              kind: 'text',
              text: 'With the last ghoul down, you press your hand to the sarcophagus and find, beneath the burial carvings, formation work cut into the stone. Movement arrays, stability channels, a qi binding point on the forward face. The craft is finer than anything else in these barrows, and ancient construction remarkable in the fact it is still functional after all this time.',
            },
            {
              kind: 'text',
              text: `A quick injection of qi, and it is yours. With a great clang, the chains fall away, crashing to the floor. The sarcophagus rises, shudders, then soars forward to circle you, an ominous presence but one weilded under your command. You turn to leave, but then something catches your eye. A glimmer, a sheen in the air where the sarcophagues once hung. You lean forward to look closer.`,
            },
            {
              kind: 'text',
              text: `Pain. Sharp, agonizing, stabbing through your mind like a spike. The thing. The <shard>shard</shard> of something else hurts to look at. A tear in reality. Small, nothing more than the size of a fingernail. But wrong. You look away, blinking away the tears forming at the edges of your eyes. Taking a deep breath, you go to look back, but your body freezes. Something is telling you not to look, not to get close. You can't make yourself do it.`,
            },
            {
              kind: 'text',
              text: 'Looking back at the sarcophagus, all thought of the... thing... is gone. This device is powerful, imposing, and more than strong enough to ride on. A mount sure to strike fear into even the most stalwart opponents.',
            },
            {
              kind: 'addItem',
              item: {
                name: ancestralSarcophagus.name,
              },
              amount: '1',
            },
            {
              kind: 'flag',
              flag: ancestralSarcophagusBound,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: 'With a smile, you stride out of the room, the sarcophagus close behind you. Whatever that thing was, you put it out of your mind.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'They drive you back. The sarcophagus remains suspended in the dark, its chains undisturbed.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'barrowsEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'The passage narrows to a crawl, forcing you to move slowly with your qi extended close to read what lies ahead. Moving at that pace, your attention catches on the left wall. The stonework is wrong. Everywhere else the builders laid blocks in horizontal courses. Here, four stones are set vertically, flush but distinct. Someone resealed this section after the original construction was finished. You press against the vertical stones and feel them shift on concealed pivots. The section swings inward, just wide enough to enter.',
        },
        {
          kind: 'text',
          text: 'Inside stand three sarcophagi around a central altar. Each lid carries a different carving. Bodily node configurations, hardening meridian junctions, tempering sequences for specific organ groups. Body-forging notation, older than anything the sect still uses. On the altar lie ancestral remains wrapped in preservation silk, shimmering with inscriptions that have kept it intact for millenia. Three shapes rise from the stone as you step fully inside.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Quickly reseal the chamber and leave',
              children: [
                {
                  kind: 'text',
                  text: 'You back out and shift the stone back into place. The draft stops. The passage looks like it always did.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Face the rising dead',
              children: [
                {
                  kind: 'combat',
                  enemies: [
                    alphaPlus(restlessAncestor),
                    alphaPlus(restlessAncestor),
                    alphaPlus(restlessAncestor),
                  ],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The three creatures fade. You collect their remains from the stone floor, and the effect comes before you have fully straightened. A surge of insight, of qi, floods your body. A heady sensation of power.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.5),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: ancestralRemains.name,
                      },
                      amount: '6',
                    },
                    {
                      kind: 'text',
                      text: 'You leave the chamber and seal it behind you.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The combined weight of them is too much. You retreat, the gap sealing behind you as you clear it.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    // First discovery of the ancestral altar chamber
    {
      rarity: 'transcendent',
      condition: `${ancestralAltarFound} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: 'Your qi catches a clean current threading through the corridor stones and follows it to a wider chamber. An altar stands at the centre, dark stone, squat and low, seven motifs cut into its face. Six have names: Blood, Blossom, Fist, Cloud, Weapon, Celestial. The seventh has been touched to smoothness, whatever it once said worn off it.',
        },
        {
          kind: 'flag',
          flag: ancestralAltarFound,
          value: '1',
          global: true,
        },
        ...altarVowOfferSteps,
      ],
    },
  ],

  worldMap: {
    generation: 'variant',
    bounds: {
      commands: [
        { mode: 'paint', width: 180, points: [{ x: 1507.0142944708944, y: 203.2468070279432 }, { x: 1509.123448857732, y: 200.08307544768692 }, { x: 1513.3417576314068, y: 196.91934386743068 }, { x: 1517.560066405082, y: 191.6464579003369 }, { x: 1520.7237979853383, y: 186.37357193324317 }, { x: 1522.8329523721757, y: 178.99153157931192 }, { x: 1524.942106759013, y: 172.66406841879942 }, { x: 1525.9966839524318, y: 166.3366052582869 }, { x: 1525.9966839524318, y: 161.06371929119314 }, { x: 1527.0512611458507, y: 155.7908333240994 }, { x: 1527.0512611458507, y: 149.4633701635869 }, { x: 1527.0512611458507, y: 145.24506138991188 }, { x: 1527.0512611458507, y: 139.97217542281814 }, { x: 1529.1604155326881, y: 135.75386664914313 }, { x: 1530.2149927261069, y: 130.48098068204936 }, { x: 1530.2149927261069, y: 126.26267190837437 }, { x: 1531.2695699195256, y: 122.04436313469937 }, { x: 1533.3787243063632, y: 116.77147716760561 }, { x: 1535.4878786932006, y: 112.5531683939306 }, { x: 1536.5424558866193, y: 109.38943681367435 }, { x: 1537.5970330800383, y: 105.17112803999935 }, { x: 1539.7061874668757, y: 99.8982420729056 }, { x: 1542.8699190471318, y: 95.6799332992306 }, { x: 1543.9244962405508, y: 92.51620171897434 }, { x: 1547.0882278208069, y: 88.29789294529934 }, { x: 1550.2519594010632, y: 83.02500697820558 }, { x: 1553.4156909813194, y: 75.64296662427432 }, { x: 1554.470268174738, y: 72.47923504401807 }, { x: 1555.524845368157, y: 69.31550346376181 }, { x: 1556.5794225615757, y: 65.09719469008682 }, { x: 1558.6885769484131, y: 61.93346310983056 }, { x: 1561.8523085286695, y: 56.66057714273681 }, { x: 1563.961462915507, y: 53.49684556248056 }, { x: 1565.0160401089256, y: 49.27853678880555 }, { x: 1568.179771689182, y: 45.06022801513055 }, { x: 1569.2343488826007, y: 40.84191924145554 }, { x: 1571.343503269438, y: 37.678187661199296 }, { x: 1573.4526576562757, y: 34.51445608094304 }, { x: 1576.6163892365319, y: 30.296147307268036 }, { x: 1579.7801208167882, y: 26.077838533593034 }, { x: 1582.9438523970446, y: 21.85952975991803 }, { x: 1586.1075839773007, y: 18.69579817966178 }, { x: 1591.3804699443945, y: 13.422912212568022 }, { x: 1597.707933104907, y: 8.150026245474269 }, { x: 1601.926241878582, y: 4.986294665218016 }, { x: 1605.0899734588381, y: 2.8771402783805136 }, { x: 1609.3082822325132, y: -1.34116849529449 }, { x: 1612.4720138127695, y: -4.504900075550743 }, { x: 1616.6903225864444, y: -8.723208849225745 }, { x: 1620.9086313601194, y: -11.886940429482 }, { x: 1625.1269401337945, y: -12.941517622900749 }, { x: 1629.3452489074696, y: -12.941517622900749 }, { x: 1634.6181348745633, y: -12.941517622900749 }, { x: 1639.891020841657, y: -12.941517622900749 }, { x: 1647.2730611955883, y: -12.941517622900749 }, { x: 1655.7096787429382, y: -12.941517622900749 }, { x: 1660.982564710032, y: -12.941517622900749 }, { x: 1664.1462962902883, y: -12.941517622900749 }, { x: 1668.3646050639634, y: -11.886940429482 }, { x: 1673.637491031057, y: -9.777786042644497 }, { x: 1678.9103769981507, y: -8.723208849225745 }, { x: 1686.292417352082, y: -6.6140544623882445 }, { x: 1693.6744577060133, y: -5.559477268969493 }, { x: 1700.0019208665258, y: -5.559477268969493 }, { x: 1705.2748068336196, y: -4.504900075550743 }, { x: 1709.4931156072946, y: -4.504900075550743 }, { x: 1712.6568471875507, y: -3.450322882131992 }, { x: 1716.8751559612258, y: -2.395745688713241 }, { x: 1722.1480419283196, y: -0.286591301875739 }, { x: 1727.4209278954133, y: 1.822563084961763 }, { x: 1730.5846594756695, y: 2.8771402783805136 }, { x: 1733.7483910559258, y: 6.040871858636766 }, { x: 1739.0212770230196, y: 11.313757825730521 }, { x: 1743.2395857966947, y: 14.477489405986773 }, { x: 1747.4578945703695, y: 17.641220986243027 }, { x: 1749.5670489572071, y: 20.804952566499278 }, { x: 1752.7307805374633, y: 22.91410695333678 }, { x: 1756.9490893111383, y: 28.186992920430534 }, { x: 1762.221975278232, y: 32.40530169410554 }, { x: 1768.5494384387446, y: 34.51445608094304 }, { x: 1774.876901599257, y: 36.623610467780544 }, { x: 1782.2589419531885, y: 38.73276485461805 }, { x: 1788.586405113701, y: 40.84191924145554 }, { x: 1797.0230226610508, y: 42.951073628293045 }, { x: 1807.5687945952384, y: 45.06022801513055 }, { x: 1817.0599893360072, y: 47.16938240196805 }, { x: 1823.3874524965197, y: 49.27853678880555 }, { x: 1829.7149156570322, y: 51.387691175643056 }, { x: 1836.0423788175447, y: 54.55142275589931 }, { x: 1844.4789963648948, y: 56.66057714273681 }, { x: 1852.9156139122447, y: 58.76973152957431 }, { x: 1859.2430770727572, y: 60.87888591641181 }, { x: 1862.4068086530135, y: 61.93346310983056 }, { x: 1866.6251174266883, y: 64.04261749666807 }, { x: 1870.8434262003634, y: 66.15177188350557 }, { x: 1876.1163121674572, y: 68.26092627034306 }, { x: 1882.4437753279697, y: 69.31550346376181 }, { x: 1886.6620841016447, y: 71.42465785059932 }, { x: 1889.825815681901, y: 72.47923504401807 }, { x: 1890.8803928753198, y: 75.64296662427432 }, { x: 1891.9349700687385, y: 79.86127539794933 }, { x: 1891.9349700687385, y: 84.07958417162433 }, { x: 1891.9349700687385, y: 89.35247013871809 }, { x: 1891.9349700687385, y: 94.62535610581185 }, { x: 1892.9895472621572, y: 100.95281926632435 }, { x: 1892.9895472621572, y: 105.17112803999935 }, { x: 1892.9895472621572, y: 108.3348596202556 }, { x: 1892.9895472621572, y: 112.5531683939306 }, { x: 1891.9349700687385, y: 115.71689997418686 }, { x: 1889.825815681901, y: 118.88063155444311 }, { x: 1887.7166612950634, y: 124.15351752153687 }, { x: 1887.7166612950634, y: 127.31724910179312 }, { x: 1886.6620841016447, y: 130.48098068204936 }, { x: 1886.6620841016447, y: 133.64471226230563 }, { x: 1885.607506908226, y: 136.80844384256187 }, { x: 1883.4983525213884, y: 142.08132980965564 }, { x: 1881.389198134551, y: 145.24506138991188 }, { x: 1878.2254665542946, y: 150.51794735700565 }, { x: 1872.952580587201, y: 154.73625613068063 }, { x: 1868.734271813526, y: 158.95456490435564 }, { x: 1863.4613858464322, y: 163.17287367803064 }, { x: 1860.2976542661759, y: 164.2274508714494 }, { x: 1857.1339226859197, y: 166.3366052582869 }, { x: 1852.9156139122447, y: 168.4457596451244 }, { x: 1848.6973051385696, y: 169.50033683854315 }, { x: 1844.4789963648948, y: 170.5549140319619 }, { x: 1840.2606875912197, y: 171.60949122538065 }, { x: 1836.0423788175447, y: 171.60949122538065 }, { x: 1831.8240700438696, y: 171.60949122538065 }, { x: 1827.6057612701948, y: 171.60949122538065 }, { x: 1823.3874524965197, y: 171.60949122538065 }, { x: 1820.2237209162633, y: 171.60949122538065 }, { x: 1816.0054121425885, y: 173.71864561221815 }, { x: 1812.8416805623322, y: 174.77322280563692 }, { x: 1809.6779489820758, y: 175.82779999905566 }, { x: 1805.459640208401, y: 175.82779999905566 }, { x: 1801.241331434726, y: 175.82779999905566 }, { x: 1795.9684454676321, y: 173.71864561221815 }, { x: 1787.5318279202822, y: 169.50033683854315 }, { x: 1781.2043647597695, y: 166.3366052582869 }, { x: 1771.713170019001, y: 162.1182964846119 }, { x: 1764.3311296650695, y: 158.95456490435564 }, { x: 1755.8945121177196, y: 156.84541051751813 }, { x: 1748.5124717637884, y: 153.6816789372619 }, { x: 1742.185008603276, y: 151.5725245504244 }, { x: 1735.8575454427632, y: 148.40879297016815 }, { x: 1728.475505088832, y: 146.29963858333065 }, { x: 1722.1480419283196, y: 144.19048419649314 }, { x: 1716.8751559612258, y: 143.13590700307438 }, { x: 1713.7114243809697, y: 142.08132980965564 }, { x: 1710.5476928007133, y: 142.08132980965564 }, { x: 1706.3293840270383, y: 142.08132980965564 }, { x: 1701.0564980599445, y: 142.08132980965564 }, { x: 1693.6744577060133, y: 142.08132980965564 }, { x: 1688.4015717389195, y: 143.13590700307438 }, { x: 1683.1286857718258, y: 145.24506138991188 }, { x: 1678.9103769981507, y: 147.35421577674938 }, { x: 1672.5829138376382, y: 149.4633701635869 }, { x: 1666.2554506771257, y: 151.5725245504244 }, { x: 1659.9279875166133, y: 154.73625613068063 }, { x: 1652.545947162682, y: 158.95456490435564 }, { x: 1646.2184840021696, y: 164.2274508714494 }, { x: 1644.109329615332, y: 168.4457596451244 }, { x: 1643.0547524219132, y: 172.66406841879942 }, { x: 1648.327638389007, y: 177.93695438589316 }, { x: 1656.7642559363571, y: 180.04610877273066 }, { x: 1668.3646050639634, y: 182.15526315956816 }, { x: 1678.9103769981507, y: 182.15526315956816 }, { x: 1689.4561489323382, y: 182.15526315956816 }, { x: 1696.8381892862697, y: 183.20984035298693 }, { x: 1702.1110752533632, y: 183.20984035298693 }, { x: 1706.3293840270383, y: 183.20984035298693 }, { x: 1710.5476928007133, y: 184.26441754640567 }, { x: 1715.820578767807, y: 184.26441754640567 }, { x: 1722.1480419283196, y: 184.26441754640567 }, { x: 1729.5300822822508, y: 184.26441754640567 }, { x: 1734.8029682493445, y: 184.26441754640567 }, { x: 1741.130431409857, y: 184.26441754640567 }, { x: 1745.348740183532, y: 184.26441754640567 }, { x: 1748.5124717637884, y: 185.31899473982443 }, { x: 1751.6762033440446, y: 186.37357193324317 }, { x: 1747.4578945703695, y: 188.48272632008067 }, { x: 1741.130431409857, y: 189.5373035134994 }, { x: 1734.8029682493445, y: 191.6464579003369 }, { x: 1729.5300822822508, y: 193.75561228717442 }, { x: 1724.257196315157, y: 194.81018948059318 }, { x: 1718.9843103480632, y: 195.86476667401192 }, { x: 1713.7114243809697, y: 197.97392106084942 }, { x: 1707.383961220457, y: 199.0284982542682 }, { x: 1702.1110752533632, y: 201.1376526411057 }, { x: 1697.8927664796884, y: 203.2468070279432 }, { x: 1692.6198805125946, y: 206.41053860819943 }, { x: 1687.3469945455008, y: 209.5742701884557 }, { x: 1683.1286857718258, y: 211.6834245752932 }, { x: 1678.9103769981507, y: 213.7925789621307 }, { x: 1674.6920682244759, y: 216.95631054238694 }, { x: 1669.419182257382, y: 220.1200421226432 }, { x: 1665.200873483707, y: 222.2291965094807 }, { x: 1659.9279875166133, y: 225.39292808973696 }, { x: 1655.7096787429382, y: 227.50208247657446 }, { x: 1651.4913699692634, y: 228.5566596699932 }, { x: 1647.2730611955883, y: 230.6658140568307 }, { x: 1643.0547524219132, y: 230.6658140568307 }, { x: 1637.7818664548195, y: 231.72039125024946 }, { x: 1632.5089804877257, y: 231.72039125024946 }, { x: 1626.1815173272132, y: 233.82954563708697 }, { x: 1621.9632085535382, y: 234.8841228305057 }, { x: 1617.7448997798633, y: 236.9932772173432 }, { x: 1613.5265910061883, y: 236.9932772173432 }, { x: 1609.3082822325132, y: 236.9932772173432 }, { x: 1601.926241878582, y: 236.9932772173432 }, { x: 1597.707933104907, y: 235.93870002392447 }, { x: 1591.3804699443945, y: 235.93870002392447 }, { x: 1586.1075839773007, y: 235.93870002392447 }, { x: 1581.8892752036256, y: 235.93870002392447 }, { x: 1575.5618120431132, y: 235.93870002392447 }, { x: 1571.343503269438, y: 236.9932772173432 }, { x: 1567.1251944957633, y: 236.9932772173432 }, { x: 1563.961462915507, y: 236.9932772173432 }, { x: 1559.7431541418318, y: 236.9932772173432 }, { x: 1556.5794225615757, y: 238.04785441076197 }, { x: 1550.2519594010632, y: 238.04785441076197 }, { x: 1546.0336506273882, y: 238.04785441076197 }, { x: 1541.815341853713, y: 238.04785441076197 }, { x: 1537.5970330800383, y: 236.9932772173432 }, { x: 1533.3787243063632, y: 236.9932772173432 }, { x: 1530.2149927261069, y: 236.9932772173432 }, { x: 1525.9966839524318, y: 235.93870002392447 }, { x: 1521.778375178757, y: 234.8841228305057 }, { x: 1517.560066405082, y: 233.82954563708697 }, { x: 1513.3417576314068, y: 233.82954563708697 }, { x: 1509.123448857732, y: 229.61123686341196 }, { x: 1507.0142944708944, y: 226.4475052831557 }, { x: 1504.905140084057, y: 223.28377370289945 }, { x: 1503.8505628906382, y: 220.1200421226432 }, { x: 1503.8505628906382, y: 215.9017333489682 }, { x: 1503.8505628906382, y: 211.6834245752932 }, { x: 1503.8505628906382, y: 207.4651158016182 }, { x: 1503.8505628906382, y: 202.19222983452443 }, { x: 1505.9597172774756, y: 197.97392106084942 }, { x: 1508.068871664313, y: 192.70103509375568 }, { x: 1509.123448857732, y: 186.37357193324317 }, { x: 1511.2326032445694, y: 181.10068596614943 }, { x: 1511.2326032445694, y: 173.71864561221815 }, { x: 1511.2326032445694, y: 167.39118245170565 }, { x: 1511.2326032445694, y: 162.1182964846119 }, { x: 1511.2326032445694, y: 156.84541051751813 }, { x: 1511.2326032445694, y: 152.62710174384313 }, { x: 1512.2871804379881, y: 147.35421577674938 }, { x: 1514.3963348248255, y: 142.08132980965564 }, { x: 1515.4509120182445, y: 135.75386664914313 }, { x: 1518.6146435985006, y: 128.37182629521186 }, { x: 1519.6692207919193, y: 120.98978594128062 }, { x: 1522.8329523721757, y: 114.66232278076811 }, { x: 1524.942106759013, y: 109.38943681367435 }, { x: 1528.1058383392694, y: 103.06197365316184 }, { x: 1531.2695699195256, y: 96.73451049264935 }, { x: 1535.4878786932006, y: 90.40704733213684 }, { x: 1539.7061874668757, y: 85.13416136504308 }, { x: 1544.9790734339695, y: 79.86127539794933 }, { x: 1548.1428050142256, y: 75.64296662427432 }, { x: 1550.2519594010632, y: 71.42465785059932 }, { x: 1553.4156909813194, y: 67.20634907692431 }, { x: 1557.6339997549944, y: 60.87888591641181 }, { x: 1560.7977313352508, y: 55.60599994931806 }, { x: 1563.961462915507, y: 50.333113982224305 }, { x: 1566.0706173023445, y: 46.1148052085493 }, { x: 1567.1251944957633, y: 41.896496434874294 }, { x: 1569.2343488826007, y: 37.678187661199296 }, { x: 1571.343503269438, y: 33.45987888752429 }, { x: 1572.398080462857, y: 29.241570113849285 }, { x: 1573.4526576562757, y: 25.023261340174283 }, { x: 1574.5072348496944, y: 21.85952975991803 }, { x: 1575.5618120431132, y: 18.69579817966178 }, { x: 1576.6163892365319, y: 15.532066599405525 }, { x: 1577.6709664299508, y: 11.313757825730521 }, { x: 1579.7801208167882, y: 4.986294665218016 }, { x: 1580.834698010207, y: 1.822563084961763 }, { x: 1583.9984295904633, y: -1.34116849529449 }, { x: 1588.216738364138, y: -3.450322882131992 }, { x: 1594.5442015246508, y: -4.504900075550743 }, { x: 1600.8716646851633, y: -4.504900075550743 }] },
        { mode: 'paint', width: 117, points: [{ x: 1582.338646413544, y: 287.1897134557785 }, { x: 1584.0759514362148, y: 290.66432350112 }, { x: 1586.681908970221, y: 293.27028103512623 }, { x: 1588.4192139928919, y: 295.8762385691324 }, { x: 1591.025171526898, y: 298.48219610313856 }, { x: 1592.7624765495686, y: 301.0881536371447 }, { x: 1593.6311290609042, y: 304.56276368248626 }, { x: 1595.3684340835748, y: 308.03737372782786 }, { x: 1596.2370865949104, y: 311.5119837731694 }, { x: 1597.1057391062457, y: 314.986593818511 }, { x: 1598.8430441289165, y: 319.32985637518794 }, { x: 1601.4490016629227, y: 324.5417714432003 }, { x: 1605.7922642195997, y: 328.88503399987724 }, { x: 1610.1355267762765, y: 333.2282965565542 }, { x: 1613.6101368216182, y: 336.70290660189573 }, { x: 1616.2160943556244, y: 339.30886413590196 }, { x: 1617.953399378295, y: 341.9148216699081 }, { x: 1620.5593569123012, y: 343.65212669257886 }, { x: 1624.0339669576429, y: 346.2580842265851 }, { x: 1626.639924491649, y: 347.12673673792045 }, { x: 1629.2458820256552, y: 348.86404176059125 }, { x: 1632.7204920709967, y: 348.86404176059125 }, { x: 1637.0637546276737, y: 348.86404176059125 }, { x: 1642.275669695686, y: 347.9953892492558 }, { x: 1647.4875847636984, y: 346.2580842265851 }, { x: 1654.4368048543815, y: 344.5207792039143 }, { x: 1661.3860249450647, y: 343.65212669257886 }, { x: 1669.2038975470832, y: 342.7834741812435 }, { x: 1677.890422660437, y: 340.1775166472373 }, { x: 1685.7082952624555, y: 336.70290660189573 }, { x: 1692.6575153531387, y: 329.7536865112126 }, { x: 1697.869430421151, y: 322.8044664205295 }, { x: 1702.212692977828, y: 318.4612038638525 }, { x: 1706.555955534505, y: 314.986593818511 }, { x: 1710.8992180911819, y: 311.5119837731694 }, { x: 1713.505175625188, y: 308.03737372782786 }, { x: 1716.9797856705297, y: 304.56276368248626 }, { x: 1718.7170906932004, y: 300.21950112580936 }, { x: 1722.191700738542, y: 298.48219610313856 }, { x: 1726.5349632952189, y: 296.74489108046777 }, { x: 1731.7468783632314, y: 294.1389335464616 }, { x: 1736.0901409199082, y: 291.53297601245544 }, { x: 1741.3020559879205, y: 288.92701847844927 }, { x: 1744.7766660332622, y: 285.4524084331077 }, { x: 1747.3826235672684, y: 283.7151034104369 }, { x: 1749.9885811012746, y: 281.97779838776614 }, { x: 1753.463191146616, y: 281.97779838776614 }, { x: 1758.6751062146284, y: 281.1091458764307 }, { x: 1763.0183687713054, y: 280.24049336509535 }, { x: 1767.3616313279824, y: 280.24049336509535 }, { x: 1770.836241373324, y: 280.24049336509535 }, { x: 1776.0481564413362, y: 280.24049336509535 }, { x: 1782.1287240206839, y: 281.1091458764307 }, { x: 1789.077944111367, y: 281.97779838776614 }, { x: 1796.0271642020502, y: 281.97779838776614 }, { x: 1800.3704267587273, y: 281.97779838776614 }, { x: 1801.2390792700626, y: 284.5837559217723 }, { x: 1800.3704267587273, y: 287.1897134557785 }, { x: 1799.5017742473917, y: 290.66432350112 }, { x: 1802.9763842927334, y: 289.79567098978464 }, { x: 1809.9256043834166, y: 286.32106094444305 }, { x: 1819.4807820081057, y: 282.8464508991015 }, { x: 1827.2986546101242, y: 280.24049336509535 }, { x: 1835.116527212143, y: 275.8972308084184 }, { x: 1841.1970947914906, y: 272.4226207630768 }, { x: 1846.409009859503, y: 268.94801071773526 }, { x: 1852.4895774388506, y: 265.47340067239367 }, { x: 1858.5701450181984, y: 262.8674431383875 }, { x: 1866.388017620217, y: 259.39283309304597 }, { x: 1872.4685851995646, y: 256.7868755590398 }, { x: 1878.5491527789125, y: 254.1809180250336 }, { x: 1884.62972035826, y: 252.4436130023628 }, { x: 1888.9729829149371, y: 250.70630797969204 }, { x: 1894.1848979829495, y: 248.96900295702125 }, { x: 1899.3968130509618, y: 247.23169793435048 }, { x: 1905.4773806303094, y: 245.49439291167968 }, { x: 1910.689295698322, y: 242.88843537767352 }, { x: 1916.7698632776696, y: 238.54517282099656 }, { x: 1921.1131258343466, y: 234.2019102643196 }, { x: 1924.5877358796881, y: 228.12134268497186 }, { x: 1927.1936934136943, y: 222.90942761695953 }, { x: 1929.7996509477005, y: 219.43481757161797 }, { x: 1932.4056084817066, y: 215.091555014941 }, { x: 1935.8802185270483, y: 210.74829245826405 }, { x: 1939.3548285723898, y: 204.66772487891632 }, { x: 1941.0921335950607, y: 196.8498522768978 }, { x: 1941.0921335950607, y: 187.2946746522085 }, { x: 1937.617523549719, y: 179.47680205018997 }, { x: 1933.274260993042, y: 175.133539493513 }, { x: 1932.4056084817066, y: 172.52758195950685 }, { x: 1934.1429135043775, y: 167.3156668914945 }, { x: 1936.7488710383836, y: 165.57836186882372 }, { x: 1940.2234810837251, y: 162.10375182348216 }, { x: 1944.5667436404021, y: 157.7604892668052 }, { x: 1947.1727011744083, y: 154.28587922146363 }, { x: 1949.7786587084145, y: 150.81126917612207 }, { x: 1952.3846162424206, y: 146.4680066194451 }, { x: 1954.9905737764268, y: 140.38743904009738 }, { x: 1958.4651838217683, y: 132.56956643807885 }, { x: 1961.0711413557747, y: 128.2263038814019 }, { x: 1963.6770988897808, y: 124.75169383606033 }, { x: 1965.4144039124515, y: 120.40843127938336 }, { x: 1966.283056423787, y: 116.9338212340418 }, { x: 1967.1517089351223, y: 111.72190616602946 }, { x: 1967.1517089351223, y: 105.64133858668173 }, { x: 1966.283056423787, y: 99.56077100733398 }, { x: 1964.5457514011161, y: 94.34885593932164 }, { x: 1962.8084463784453, y: 87.39963584863851 }, { x: 1961.93979386711, y: 80.45041575795538 }, { x: 1961.0711413557747, y: 72.63254315593686 }, { x: 1961.0711413557747, y: 66.55197557658913 }, { x: 1961.0711413557747, y: 59.602755485905995 }, { x: 1961.0711413557747, y: 54.39084041789365 }, { x: 1961.0711413557747, y: 49.1789253498813 }, { x: 1961.0711413557747, y: 43.09835777053356 }, { x: 1961.0711413557747, y: 38.755095213856606 }, { x: 1960.2024888444391, y: 35.28048516851504 }, { x: 1958.4651838217683, y: 32.67452763450887 }, { x: 1954.1219212650915, y: 30.937222611838088 }, { x: 1944.5667436404021, y: 28.33126507783191 }, { x: 1935.8802185270483, y: 26.59396005516113 }, { x: 1931.5369559703713, y: 23.988002521154957 }, { x: 1929.7996509477005, y: 21.382044987148785 }, { x: 1928.9309984363651, y: 18.776087453142612 }, { x: 1928.0623459250296, y: 15.301477407801046 }, { x: 1926.325040902359, y: 12.695519873794874 }, { x: 1921.1131258343466, y: 9.220909828453308 }, { x: 1913.2952532323282, y: 7.483604805782527 }, { x: 1903.7400756076388, y: 6.614952294447136 }, { x: 1896.7908555169556, y: 5.746299783111744 }, { x: 1894.1848979829495, y: 4.877647271776353 }, { x: 1888.1043304036018, y: 1.4030372264347886 }, { x: 1882.8924153355892, y: -1.2029203075713848 }, { x: 1878.5491527789125, y: -2.940225330242167 }, { x: 1874.2058902222354, y: -3.808877841577558 }, { x: 1869.8626276655584, y: -5.54618286424834 }, { x: 1866.388017620217, y: -8.152140398254513 }, { x: 1864.650712597546, y: -10.758097932260688 }, { x: 1863.7820600862108, y: -13.36405546626686 }, { x: 1862.9134075748755, y: -16.838665511608426 }, { x: 1861.1761025522046, y: -19.4446230456146 }, { x: 1856.8328399955276, y: -22.919233090956162 }, { x: 1851.6209249275153, y: -27.26249564763312 }, { x: 1843.8030523254968, y: -33.34306322698085 }, { x: 1833.379222189472, y: -38.554978294993205 }, { x: 1821.2180870307766, y: -45.50419838567633 }, { x: 1809.9256043834166, y: -51.58476596502407 }, { x: 1798.6331217360564, y: -55.92802852170102 }, { x: 1791.6839016453732, y: -58.533986055707196 }, { x: 1788.2092916000317, y: -58.533986055707196 }, { x: 1782.1287240206839, y: -58.533986055707196 }, { x: 1775.179503930001, y: -57.665333544371805 }, { x: 1766.4929788166469, y: -57.665333544371805 }, { x: 1761.2810637486346, y: -58.533986055707196 }, { x: 1757.806453703293, y: -61.13994358971337 }, { x: 1756.0691486806222, y: -64.61455363505493 }, { x: 1754.3318436579514, y: -68.0891636803965 }, { x: 1751.7258861239452, y: -71.56377372573806 }, { x: 1747.3826235672684, y: -75.03838377107962 }, { x: 1739.56475096525, y: -76.7756887937504 }, { x: 1729.140920829225, y: -78.5129938164212 }, { x: 1719.585743204536, y: -78.5129938164212 }, { x: 1711.7678706025174, y: -77.6443413050858 }, { x: 1706.555955534505, y: -76.7756887937504 }, { x: 1703.0813454891634, y: -76.7756887937504 }, { x: 1698.7380829324863, y: -76.7756887937504 }, { x: 1691.7888628418034, y: -76.7756887937504 }, { x: 1684.8396427511202, y: -78.5129938164212 }, { x: 1677.890422660437, y: -80.25029883909198 }, { x: 1670.0725500584185, y: -81.98760386176276 }, { x: 1662.2546774564, y: -82.85625637309815 }, { x: 1655.3054573657168, y: -83.72490888443355 }, { x: 1646.618932252363, y: -85.46221390710433 }, { x: 1637.932407139009, y: -85.46221390710433 }, { x: 1632.7204920709967, y: -85.46221390710433 }, { x: 1626.639924491649, y: -84.59356139576893 }, { x: 1620.5593569123012, y: -82.85625637309815 }, { x: 1614.4787893329535, y: -81.11895135042737 }, { x: 1607.5295692422703, y: -80.25029883909198 }, { x: 1600.5803491515871, y: -79.38164632775658 }, { x: 1593.6311290609042, y: -77.6443413050858 }, { x: 1586.681908970221, y: -77.6443413050858 }, { x: 1582.338646413544, y: -76.7756887937504 }, { x: 1577.1267313455317, y: -75.03838377107962 }, { x: 1573.6521213001902, y: -72.43242623707346 }, { x: 1568.4402062321778, y: -70.69512121440268 }, { x: 1562.35963865283, y: -68.9578161917319 }, { x: 1556.2790710734823, y: -68.0891636803965 }, { x: 1551.06715600547, y: -66.35185865772571 }, { x: 1548.4611984714638, y: -65.48320614639033 }, { x: 1547.5925459601283, y: -62.87724861238416 }, { x: 1544.1179359147868, y: -58.533986055707196 }, { x: 1540.6433258694453, y: -55.05937601036563 }, { x: 1536.3000633127683, y: -52.45341847635946 }, { x: 1531.088148244756, y: -48.978808431017896 }, { x: 1523.2702756427375, y: -46.37285089701172 }, { x: 1515.452403040719, y: -43.76689336300555 }, { x: 1509.3718354613711, y: -40.29228331766399 }, { x: 1505.8972254160296, y: -36.81767327232242 }, { x: 1504.1599203933588, y: -31.605758204310074 }, { x: 1502.422615370688, y: -27.26249564763312 }, { x: 1501.5539628593526, y: -23.787885602291553 }, { x: 1501.5539628593526, y: -20.31327555694999 }, { x: 1501.5539628593526, y: -15.101360488937642 }, { x: 1501.5539628593526, y: -9.020792909589904 }, { x: 1501.5539628593526, y: -4.6775303529129495 }, { x: 1502.422615370688, y: -0.3342677962359936 }, { x: 1502.422615370688, y: 3.140342249105571 }, { x: 1502.422615370688, y: 6.614952294447136 }, { x: 1501.5539628593526, y: 10.0895623397887 }, { x: 1499.8166578366818, y: 14.432824896465656 }, { x: 1498.0793528140111, y: 17.03878243047183 }, { x: 1495.473395280005, y: 21.382044987148785 }, { x: 1491.9987852346633, y: 25.72530754382574 }, { x: 1489.392827700657, y: 30.937222611838088 }, { x: 1486.786870166651, y: 35.28048516851504 }, { x: 1483.3122601213095, y: 39.623747725192 }, { x: 1481.5749550986386, y: 43.09835777053356 }, { x: 1479.837650075968, y: 45.70431530453973 }, { x: 1478.9689975646324, y: 49.1789253498813 }, { x: 1477.2316925419618, y: 51.78488288388748 }, { x: 1475.494387519291, y: 55.25949292922904 }, { x: 1473.7570824966201, y: 58.734102974570604 }, { x: 1472.0197774739493, y: 62.20871301991217 }, { x: 1470.2824724512786, y: 66.55197557658913 }, { x: 1468.5451674286078, y: 70.89523813326608 }, { x: 1466.807862405937, y: 75.23850068994304 }, { x: 1465.9392098946016, y: 80.45041575795538 }, { x: 1465.0705573832663, y: 83.92502580329695 }, { x: 1463.3332523605955, y: 89.13694087130929 }, { x: 1462.4645998492601, y: 93.48020342798624 }, { x: 1461.5959473379246, y: 98.6921184959986 }, { x: 1460.7272948265893, y: 105.64133858668173 }, { x: 1458.9899898039184, y: 110.85325365469407 }, { x: 1457.2526847812478, y: 115.19651621137102 }, { x: 1457.2526847812478, y: 117.8024737453772 }, { x: 1457.2526847812478, y: 121.27708379071876 }, { x: 1457.2526847812478, y: 124.75169383606033 }, { x: 1456.3840322699123, y: 129.0949563927373 }, { x: 1455.515379758577, y: 132.56956643807885 }, { x: 1453.778074735906, y: 135.17552397208502 }, { x: 1450.3034646905646, y: 137.78148150609118 }, { x: 1445.9602021338876, y: 141.25609155143275 }, { x: 1442.4855920885461, y: 143.86204908543894 }, { x: 1439.87963455454, y: 147.3366591307805 }, { x: 1438.142329531869, y: 150.81126917612207 }, { x: 1433.799066975192, y: 146.4680066194451 }, { x: 1430.3244569298506, y: 143.86204908543894 }, { x: 1426.8498468845091, y: 142.12474406276814 }, { x: 1424.2438893505027, y: 140.38743904009738 }, { x: 1421.6379318164966, y: 138.65013401742658 }, { x: 1418.163321771155, y: 134.30687146074962 }, { x: 1414.6887117258136, y: 129.9636089040727 }, { x: 1411.214101680472, y: 128.2263038814019 }, { x: 1408.6081441464657, y: 126.48899885873111 }, { x: 1406.0021866124596, y: 125.62034634739572 }, { x: 1403.3962290784534, y: 128.2263038814019 }, { x: 1402.527576567118, y: 132.56956643807885 }, { x: 1402.527576567118, y: 136.04417648342042 }, { x: 1404.264881589789, y: 139.51878652876198 }, { x: 1406.8708391237951, y: 142.12474406276814 }, { x: 1408.6081441464657, y: 145.5993541081097 }, { x: 1410.3454491691366, y: 149.07396415345127 }, { x: 1411.214101680472, y: 153.41722671012823 }, { x: 1413.820059214478, y: 159.49779428947596 }, { x: 1415.557364237149, y: 165.57836186882372 }, { x: 1417.2946692598198, y: 171.65892944817145 }, { x: 1419.900626793826, y: 177.73949702751918 }, { x: 1421.6379318164966, y: 183.82006460686694 }, { x: 1425.1125418618383, y: 189.03197967487927 }, { x: 1428.5871519071798, y: 195.9811997655624 }, { x: 1432.9304144638568, y: 204.66772487891632 }, { x: 1436.4050245091983, y: 210.74829245826405 }, { x: 1437.2736770205338, y: 215.9602075262764 }, { x: 1437.2736770205338, y: 220.30347008295334 }, { x: 1437.2736770205338, y: 222.90942761695953 }, { x: 1436.4050245091983, y: 227.25269017363647 }, { x: 1435.536371997863, y: 229.85864770764266 }, { x: 1432.0617619525215, y: 233.33325775298422 }, { x: 1430.3244569298506, y: 235.9392152869904 }, { x: 1428.5871519071798, y: 240.28247784366735 }, { x: 1432.0617619525215, y: 245.49439291167968 }, { x: 1436.4050245091983, y: 248.10035044568588 }, { x: 1442.4855920885461, y: 249.83765546835664 }, { x: 1445.9602021338876, y: 251.57496049102744 }, { x: 1448.5661596678938, y: 253.3122655136982 }, { x: 1450.3034646905646, y: 255.91822304770437 }, { x: 1453.778074735906, y: 258.52418058171054 }, { x: 1457.2526847812478, y: 259.39283309304597 }, { x: 1460.7272948265893, y: 261.1301381157167 }, { x: 1465.0705573832663, y: 261.99879062705213 }, { x: 1467.6765149172725, y: 262.8674431383875 }, { x: 1471.151124962614, y: 262.8674431383875 }, { x: 1475.494387519291, y: 262.8674431383875 }, { x: 1481.5749550986386, y: 262.8674431383875 }, { x: 1485.0495651439803, y: 262.8674431383875 }, { x: 1489.392827700657, y: 262.8674431383875 }] },
      ],
    },
    art: {
      image: worldMapArt,
      region: { x: 1084.5, y: -218.5, width: 1067, height: 1024 },
    },
  },
};
