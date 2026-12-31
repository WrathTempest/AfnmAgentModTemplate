import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/wound.png';
import chamberIcon from '../../../assets/screens/mine/vaults/woundChamber.png';
import { woundDrownedGoldwalker } from '../../monsters/mine/woundDrownedGoldwalker';
import { woundCoalescedShadow } from '../../monsters/mine/woundCoalescedShadow';
import { woundFissureHorror } from '../../monsters/mine/woundFissureHorror';
import { woundGoldenColossus } from '../../monsters/mine/woundGoldenColossus';
import { blackCovenant, blackCovenantBuff } from '../../techniques/none/shadow/6/blackCovenant';
import { worldDevouringShadow } from '../../techniques/none/shadow/6/worldDevouringShadow';
import { theWoundFound } from '../../quests/shadowsBeneath';
import { ruGongShardFound } from '../../quests/questFlags';
import { pulsingTower } from './pulsingTower';
import { shadowSickness } from '../shadowSickness';
import { woundChamberName } from '../../locations/sect/woundChamber';

export const woundVault: MineVault = {
  id: 'wound',
  name: 'The Wound',
  background,
  entryNode: 'drowned',
  entrances: {
    top: 'drowned',
    left: 'drowned',
    right: 'drowned',
    bottom: 'drowned',
  },
  entryPaths: {
    top: [{ x: 4, y: -0.5 }],
    left: [
      { x: 4, y: -0.5 },
      { x: -0.5, y: -0.5 },
    ],
    right: [
      { x: 4, y: -0.5 },
      { x: 8.5, y: -0.5 },
    ],
    bottom: [
      { x: 4, y: -0.5 },
      { x: 8.5, y: -0.5 },
      { x: 8.5, y: 8.5 },
    ],
  },
  spawn: {
    strata: [{ realm: 'lifeFlourishing', progress: 'Late' }],
    chance: 1,
    belowVault: pulsingTower.id,
  },
  nodes: [
    {
      id: 'drowned',
      x: 4,
      y: 0.7,
      chamber: {
        kind: 'event',
        name: 'The Cavern Mouth',
        icon: chamberIcon,
        description:
          'The tunnel opens above a vast cavern filled with shadow and the glow of milky jade.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'Once more you weave through the tunnels below the strange tower you encountered above, the black-rock giving way to milk-jade as the tunnel opens to a vast cavern. Unlike the rest of the mine, the cavern is lit by a soft, eerie glow, emanating from the great pillar that rises from its center to intersect with the ceiling far above. Veins of the jade spread out from that point like veins, piercing the caverns walls in all directions.',
          },
          {
            kind: 'text',
            text: 'But it is what is at the center that captures your attention. Shadow, thick and inky, flowing from a great fissure in the pillar, pooling at its base and spreading across the cavern floor. It writhes as if alive, shapes forming and reforming within it. Here and there towering figures loom, the golden bodies of goldwalkers, obsidian stalkers, and other creatures you only dimly recognise from the writings about the mine. The shadow wraps around each, seeping into joints and spilling from empty eyesockets.',
          },
          {
            kind: 'text',
            text: 'Then the shadow parts for a moment, and you catch a glimps of something that takes your breath away. A <shard>shard</shard>. A tear in reality that warps the air around it, its edges frayed and seemingly woven into the structure of the jade around it. Then, the shadow obscures it once more.',
          },
          {
            kind: 'text',
            text: 'Steeling yourself, you spring from the tunnel into the cavern. The shadow instantly curls around you with a raw hunger you can feel, and you are forced to call on your qi to keep it at bay. Step by step you make your way toward the pillar, senses alert for any movement. So it is no surprise when you see the shadow coalesce around one of the golden giants, sending it grinding into life.',
          },
          {
            kind: 'text',
            text: 'Its first step sends a wave of black smoke spilling to the ground like water, roiling as it surges out and breaks against your legs. The shadow clings when you pull away, and a cold pain follows into your meridians as you feel the corruption try to take hold. Above you, the goldwalker lifts a fist. It seems you will have to break this abomination if you wish to proceed.',
          },
          {
            kind: 'combat',
            enemies: [woundDrownedGoldwalker],
            playerBuffs: [{ ...shadowSickness, stacks: 9 }],
            victory: [
              {
                kind: 'text',
                text: 'With a grinding crack, the goldwalker crashes to the ground before you. You step back as its arm breaks away, black smoke pouring from the ruined shoulder. Even now the fingers scrape towards your legs, dragged along by the shadow still clinging to them. A sharp pulse of qi scatters the smoke, leaving the broken hand motionless at your feet. You hurry past before more of the corruption can reach it.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The shadow overwhelms you, forcing you to flee back to the safety of the tunnel. It seems the pillar will have to wait for another day.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'pool',
      x: 6.6,
      y: 3.2,
      chamber: {
        kind: 'event',
        name: 'The Rising Pool',
        icon: chamberIcon,
        description:
          'A mass of shadow draws itself upright, stretching long arms across your path.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'You pick your way between the golden bodies, keeping clear of the shadow leaking from their joints. Ahead of you, the smoke begins to churn. Two long arms thrust out of it, claws scraping against the jade as a creature hauls itself upright. Its body is little more than a ragged ring of darkness, with the glow of the pillar visible through its chest. The smoke around your legs rushes towards it, thickening its limbs as it rises above you.',
          },
          {
            kind: 'text',
            text: 'A sudden pain doubles you over. You can feel the corruption inside you straining towards the creature, dragging at the qi in your meridians. Thin wisps of black smoke seep through your skin and stream into its open chest. With each breath it grows larger. You force your qi against the pull and straighten, just as its claws lift from the stone and reach for you.',
          },
          {
            kind: 'combat',
            enemies: [woundCoalescedShadow],
            playerBuffs: [{ ...shadowSickness, stacks: 9 }],
            victory: [
              {
                kind: 'text',
                text: 'The creature breaks apart in a rush of black smoke, its claws gouging the stone as it falls. You stumble clear, gasping as the pressure on your meridians releases. The sickness still aches inside you, but you can breathe freely again. Through the thinning smoke, you catch sight of the pillar and force yourself onwards.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The creature catches you across the back and drags you against its open chest. Your vision blurs as the pull tears through your meridians, leaving you struggling to gather enough qi to resist. You release it in a desperate burst, forcing the claws apart just far enough to wrench free. Stumbling through the smoke, you retreat towards the tunnel.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'colossus',
      x: 3,
      y: 5.1,
      size: 1.6,
      chamber: {
        kind: 'event',
        name: 'The Golden Giant',
        icon: chamberIcon,
        description:
          'Shadow pours through the split body of an enormous goldwalker beneath the fissure.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'The ground trembles beneath your feet as an enormous goldwalker turns at the base of the pillar. A great split runs through its chest, wide enough for you to see the black smoke pouring through its body. More of it coils around the giant as it moves, forcing the broken plates apart. You watch a pair of clawed arms push through the gap and grip the golden ribs, wrenching them further apart.',
          },
          {
            kind: 'text',
            text: 'You send a strike into the gathering shadow, scattering it across the jade. The giant keeps coming. Fresh smoke pours from its chest and winds around the torn limbs, rebuilding them before your eyes. You can feel the corruption pressing against your qi as you retreat before it. Then its golden fists rise above you, and you brace yourself. You will have to break through the gold beneath the shadow.',
          },
          {
            kind: 'combat',
            enemies: [woundGoldenColossus],
            playerBuffs: [{ ...shadowSickness, stacks: 9 }],
            victory: [
              {
                kind: 'text',
                text: "The goldwalker collapses, and the press of the shadow eases for a moment. Wasting no time you rush forward. Then, the pillar is before you. Towering almost out of sight, a vast majesty that resonates with something inside you. A feeling of... care? Protection? Guidance? It's hard to say exactly, but you feel drawn to it nonetheless.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The shadow overwhelms you, forcing you to flee back to the safety of the tunnel. It seems the pillar will have to wait for another day.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'cleft',
      x: 1.3,
      y: 2.5,
      chamber: {
        kind: 'event',
        name: 'The Split Boulder',
        icon: chamberIcon,
        description: 'A broken golden arm strains against a boulder at the back of a narrow cleft.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'A heavy scraping sound draws you into a cleft beside the cavern mouth. There you find a goldwalker crushed beneath a split boulder, its head and shoulder buried in the rubble. One arm is still free. You keep your distance as it drags its fingers across the stone, then curls them into a fist and pounds against the rock pinning it down.',
          },
          {
            kind: 'text',
            text: 'Chips of stone sting your face as another blow lands. Despite the force, the golden fingers remain whole. Watching closely, you see the shadow thicken over the fist just before it strikes, then sink into the metal beneath. Dark cracks spread along the wrist. The coating is protecting the arm, but each blow drives more corruption into it. You glance down at the shadow clinging to your own skin. Could you make it do the same for you?',
          },
          {
            kind: 'text',
            text: 'Carefully, you draw qi around the shadow on your skin, gathering it into overlapping layers. You are still spreading the coating across your shoulders when a sharp crack echoes through the cleft. The boulder gives way beneath the next blow. You stumble back through the falling rubble as the goldwalker drags itself free, its golden fingers reaching for you. Holding the layers together, you raise your arms to meet it. You are about to find out whether this protection is worth its cost.',
          },
          {
            kind: 'combat',
            enemies: [woundDrownedGoldwalker],
            playerBuffs: [
              { ...shadowSickness, stacks: 9 },
              { ...blackCovenantBuff, stacks: 3 },
            ],
            victory: [
              {
                kind: 'text',
                text: 'The goldwalker crashes back into the rubble, its broken limbs scraping against the walls as it falls. You keep your distance until the golden fingers stop moving, then lower your arms. Even with the fight over, you have to keep your qi circulating against the sickness. The shadow inside you is as dangerous as the creature you have just destroyed.',
              },
              {
                kind: 'text',
                text: 'You draw a little of the surrounding shadow onto your palm and guide your qi through the pattern you held during the fight. The coating folds over itself, forming a fresh layer. Each layer can take a blow that would otherwise strike your flesh, forcing the shadow into your meridians in exchange. You have found a way to survive a killing strike, but using it recklessly could leave you dying from the corruption instead.',
              },
              { kind: 'unlockTechnique', technique: blackCovenant.name },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You struggle to keep the coating together as the goldwalker drives you back. Your fingers grow numb, and the qi you force through your meridians meets a sickening pressure that makes you gasp. Another fist crashes into the wall beside your head. You duck beneath its arm and scramble over the rubble, abandoning the fight before the giant can pin you against the stone. By the time you reach the cavern, your hands are shaking too badly to gather the shadow again.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'hollow',
      x: 7.2,
      y: 5.5,
      chamber: {
        kind: 'event',
        name: 'The Draining Hollow',
        icon: chamberIcon,
        description: 'Thick black smoke funnels through a narrow opening beneath a shelf of jade.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'Beyond the pool, you notice the smoke streaming beneath a shelf of jade. You follow it to the edge and look down. Another one of the shadow creatures is trapped between two fallen slabs, its claws digging into the stone as it struggles to pull itself free. The hollow in its chest widens, drawing in more of the surrounding smoke. You feel a sharp tug through your meridians as the shadow around your boots begins to drag you over the edge.',
          },
          {
            kind: 'text',
            text: 'You catch yourself against the jade and force your qi through the meridians it is pulling on. The smoke below shudders, and for an instant you feel it respond to you. Keeping your footing, you draw back with your palm. A thick coil rises from the hollow to follow your hand, but the creature pulls against you, sending a sharp pain through your chest. You struggle to hold the smoke as its claws tear free of the slabs. It drags itself onto the ledge beside you, reaching for the arm you have stretched towards it.',
          },
          {
            kind: 'combat',
            enemies: [woundCoalescedShadow],
            playerBuffs: [{ ...shadowSickness, stacks: 15 }],
            victory: [
              {
                kind: 'text',
                text: 'The creature staggers back across the jade, its torn body trailing smoke. As you press forward, the smoke clings to your skin and a fresh chill spreads into your meridians. You force qi through the invading corruption as you reach for the creature again. This time the shadow gathers around your hand despite its pull. You draw on more of your infected meridians, spreading the smoke into great, hooked jaws, then drive them forward. They close around the creature and tear through it, scattering black smoke across the ledge.',
              },
              {
                kind: 'text',
                text: 'You lower your hand, breathing hard as the smoke clears. The sickness still grips your meridians. Drawing on it gave you control of enough shadow to overwhelm the creature, but released none of the corruption from your body. You trace the flow of qi you used, fixing the pattern in your memory. The more deeply the sickness takes hold, the more powerful this attack could become. You will have to judge how much of that strength you can afford to carry.',
              },
              { kind: 'unlockTechnique', technique: worldDevouringShadow.name },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The creature tears the gathered shadow from your grasp, and pain shoots through the meridians you were using to hold it. You lose your footing as its claws close around your arm. Bracing a foot against the jade, you wrench free and scramble away from the edge. You retreat through the smoke, struggling to keep your qi moving against the sickness.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'heart',
      x: 4,
      y: 7.5,
      size: 1.8,
      chamber: {
        kind: 'event',
        name: 'The Wound',
        icon: chamberIcon,
        description: 'A shattered wall of jade and shimmering power',
        rarity: 'transcendent',
        condition: '1',
        completeFlag: ruGongShardFound,
        event: [
          { kind: 'location', location: woundChamberName },
          {
            kind: 'text',
            text: 'A deep groove splits the jade above you, its edges hidden beneath a mass of folded shadow. You approach across the broken stone, searching for a way up. The folds tighten. Six hooked limbs uncurl from the wall, and a long, eyeless head turns towards you. As its claws scrape free of the jade, the creature drops into your path with enough force to throw you from your feet.',
          },
          {
            kind: 'text',
            text: 'You roll clear of a descending claw and scramble upright. Smoke pours from beneath the creature, spreading over your legs as it draws its limbs together for another blow. Each movement packs the shadow more tightly around its body. Behind it, a pale glimmer shows through the groove. You brace yourself against the spreading sickness and meet its charge.',
          },
          {
            kind: 'combat',
            enemies: [woundFissureHorror],
            playerBuffs: [{ ...shadowSickness, stacks: 15 }],
            victory: [
              {
                kind: 'text',
                text: 'The last of its limbs tears apart beneath your attack. You stagger through the collapsing body as black smoke spills across the stone, reaching the foot of the pillar before it can close around you again.',
              },
              {
                kind: 'text',
                text: 'But then your eyes fall on the great fissure, and the <shard>shard</shard> nestled within it. A tear that almost seems to be in yourself as much as the jade before you. As you watch, qi pulses once more and a black globule tears itself free of the <shard>shards</shard> surface, before falling to join the rest of the shadow carpeting the cavern floor. This <i>must</i> be the source of the shadow. You are sure of it.',
              },
              {
                kind: 'text',
                text: 'Climbing up the smooth jade surface, you reach the shard and inspect it closer. Unlike the others you have seen, this one has strangely frayed edges, as if torn apart. Each edge meets the jade at a point shimmering with faint gold. Squinting closer you see it for what it is. Formation lines. Tiny, perfect, and shimmering with energy. This was no coincidence. The shard was deliberately embedded here. The question is why? And by whom?',
              },
              {
                kind: 'flag',
                flag: theWoundFound,
                value: '1',
                global: true,
              },
              {
                kind: 'flag',
                flag: ruGongShardFound,
                value: '1',
                global: true,
              },
              { kind: 'unlockLocation', location: woundChamberName },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'A hooked limb catches you across the body and hurls you onto the broken stone. You drag yourself behind a fallen slab as the next blow splits its edge, showering you with jade. Keeping the stone between you and the creature, you struggle back towards the cavern. The pale glimmer disappears behind its gathering bulk as you retreat.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  connections: [
    { src: 'drowned', dst: 'pool' },
    { src: 'drowned', dst: 'cleft' },
    { src: 'pool', dst: 'colossus' },
    { src: 'pool', dst: 'hollow' },
    { src: 'colossus', dst: 'heart' },
  ],
};
