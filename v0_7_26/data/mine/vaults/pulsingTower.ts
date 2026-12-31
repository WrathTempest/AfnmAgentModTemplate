import type { MineVault } from '../../../types/mineConfig';
import background from '../../../assets/screens/mine/vaults/pulsingTower.png';
import chamberIcon from '../../../assets/screens/mine/vaults/pulsingTowerChamber.png';
import { creatorEcho } from '../../characters/creatorEcho';
import { creatorEchoV } from '../../monsters/mine/creatorEcho';
import { yinyingPillarWall } from '../../monsters/mine/yinyingPillarWall';
import { lowerJadeGuardian } from '../../monsters/mine/lowerJadeGuardian';
import { risingJadeCurrent } from '../../monsters/mine/risingJadeCurrent';
import { upperJadeGuardian } from '../../monsters/mine/upperJadeGuardian';
import { originFragment } from '../../items/pillarShards/pc/sources/originFragment';
import { sixfoldResonanceStance } from '../../techniques/origin/sixfoldResonanceStance';
import { minePillarCompleted, minePillarDiscovered } from '../../quests/shadowsBeneath';
import { yinyingQitherCliff, yinyingQitherVein } from '../../locations/sect/yinyingMine';
import { yinyingPillarInterior } from '../../locations/sect/yinyingPillarInterior';

export const pulsingTower: MineVault = {
  id: 'pulsingTower',
  name: 'Pulsing Tower',
  background,
  entryNode: 'threshold',
  entrances: { top: 'threshold', left: 'threshold', right: 'threshold', bottom: 'threshold' },
  entryPaths: {
    top: [
      { x: 4, y: 8.5 },
      { x: 8.5, y: 8.5 },
      { x: 8.5, y: -0.5 },
    ],
    left: [
      { x: 4, y: 8.5 },
      { x: -0.5, y: 8.5 },
    ],
    right: [
      { x: 4, y: 8.5 },
      { x: 8.5, y: 8.5 },
    ],
    bottom: [{ x: 4, y: 8.5 }],
  },
  spawn: { strata: [{ realm: 'pillarCreation', progress: 'Late' }], chance: 1 },
  nodes: [
    {
      id: 'threshold',
      x: 4,
      y: 7.5,
      chamber: {
        kind: 'event',
        name: 'Pulsing Tower',
        icon: chamberIcon,
        description:
          'A wall of milky jade rises through the cavern, lighting the rock with each pulse.',
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'flag',
            flag: minePillarDiscovered,
            value: '1',
            global: true,
          },
          {
            kind: 'text',
            text: 'As you venture deeper into the darkest depths of the Yinying Mine, your surroundings gradually change. The rough-hewn tunnels give way to something different. The stone walls becoming smoother, more polished, with faint patterns etched into their surface that seem to shift when viewed from the corner of your eye.',
          },
          { kind: 'location', location: yinyingQitherVein.name },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'realm < pillarCreation',
                children: [
                  {
                    kind: 'text',
                    text: "Then, you see it. A structure that shouldn't exist this deep in the earth, a towering wall of what appears to be milky jade, stretching endlessly upward into darkness and outward beyond the reach of your light. It seems to pulse with a faint, rhythmic glow that feels strangely familiar to your cultivator's senses. A glow that resonates with you deeply.",
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: "Then, you see it. A structure that shouldn't exist this deep in the earth, a towering wall of what appears to be milky jade, stretching endlessly upward into darkness and outward beyond the reach of your light. It seems to pulse with a faint, rhythmic glow that feels strangely familiar to your cultivator's senses. A glow that resonates with you deeply. Qither.",
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Touch the wall',
                children: [
                  { kind: 'location', location: yinyingQitherCliff.name },
                  {
                    kind: 'text',
                    text: 'You reach out to touch the surface, and your fingers sink slightly into it as if meeting resistance from something that is neither solid nor liquid. A tremor passes through the structure, and the glow intensifies, pulsing in time with your heartbeat. It feels... strange, like no formation or relic you have ever encountered. As if it is from an older time. A more fundamental place.',
                  },
                ],
              },
              {
                text: 'Examine the wall more carefully',
                children: [
                  { kind: 'location', location: yinyingQitherCliff.name },
                  {
                    kind: 'text',
                    text: 'You study the surface more carefully, noticing that what appeared to be decorative patterns are actually intricate formations seemingly carved impossibly deep into the material. They seem to flow and shift, not with any movement, but as if the very reality around them is in flux.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The longer you stand before this anomaly, the stronger the resonance grows within you. Something beyond calls to you, a siren song your soul sings out to be united with. The barrier seems to respond in kind, pulses of light tracing paths through its surface, as if taunting you to break its shimmering surface.',
          },
          {
            kind: 'text',
            text: 'You reach out and strike with all your might. <i>Boom</i>! A crack appears, but then an instant later it vanishes as if it never was. Pulses of light shimmer across the surface, dancing almost in glee at your failed attempt to break through. You narrow your eyes. If you wish to enter, you will need to strike with precision and power beyond what any normal obstacle would require.',
          },
          {
            kind: 'combat',
            enemies: [yinyingPillarWall],
            victory: [
              {
                kind: 'text',
                text: "Your final strike lands in perfect synchronization with the barrier's pulse. For a moment, nothing happens. Then a sound like shattering glass that makes no noise fills your mind as the surface before you develops a crack, then another, spreading outward in a spiderweb pattern.",
              },
              {
                kind: 'text',
                text: 'The fissures spread, and a section of the wall simply... dissolves, revealing a passage beyond. The edges of the opening ripple like water before stabilizing, creating an archway that seems to invite you inward.',
              },
              {
                kind: 'location',
                location: yinyingPillarInterior.name,
              },
              {
                kind: 'text',
                text: 'You step through the opening and into a space that defies comprehension. You stand upon what appears to be a spiralling path that climbs upward through an impossibly vast interior. The sky around you is the colour of the same milky jade material, but here it pulses with brighter, more defined patterns. As if you are inside a world of that strange substance.',
              },
              {
                kind: 'text',
                text: "Looking up, you can see no ceiling, only darkness. Looking down reveals the same endless abyss. You get the distinct impression that you aren't where you were before, but somewhere alien and ancient. The path beneath your feet is the only solid thing in this place, winding upward into the void, a climb into something <i>beyond</i>.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Your attacks land against the wall, but they aren't synchronized properly with its pulses. Each strike you land seems to be absorbed, the energy dispersing throughout the structure before sealing itself closed again. The barrier flares with light, pushing back against your attempts. You'll need to be stronger, or perhaps approach this differently, to break through.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'script',
      x: 2,
      y: 6,
      chamber: {
        kind: 'event',
        name: 'Suspended Path',
        icon: chamberIcon,
        description: 'A jade guardian rises across the path suspended in the void.',
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'location',
            location: yinyingPillarInterior.name,
          },
          {
            kind: 'text',
            text: 'As you begin to ascend the path, you notice script twisting into brief life in the empty air around you. Not in any language you recognize, yet somehow you can almost grasp their meaning. Impressions of creation, protection, and a desperate struggle against something vast and hungry that lies beyond the world.',
          },
          {
            kind: 'text',
            text: 'You pause to examine the script more carefully. As you focus, the characters seem to shift, briefly resolving into something almost readable before flowing back into incomprehensibility.',
          },
          {
            kind: 'text',
            text: 'A fragment comes clear for just a moment: "...the pillar stands between the firmament and creation, a bulwark against the void\'s hunger..." before dissolving again into the unknowable script.',
          },
          {
            kind: 'text',
            text: 'Try as you might, you cannot decipher any of the rest. Every further attempt you make to force clarity only results in the script dissolving into a haze of shadow and light.',
          },
          {
            kind: 'text',
            text: 'The script scatters as something rises through the path ahead. Jade flows upwards in thick, twisting sheets, hardening around a core bright enough to shine through them. You feel its first footfall through your teeth. A broad figure stands across the ascent, its shoulders lost among the drifting characters.',
          },
          {
            kind: 'text',
            text: 'You strike its crossed forearms, and a spray of jade tears back across your guard. The figure advances through the scattered light, drawing one immense arm behind it. You gather your qi as its shadow falls over you.',
          },
          {
            kind: 'combat',
            enemies: [lowerJadeGuardian],
            victory: [
              {
                kind: 'text',
                text: 'Your blow tears through the bright core. The guardian folds inwards, dragging its shattered limbs into a shrinking point of light. You brace as the path shudders beneath you. Beyond the fading glare, the ascent continues into darkness, with a pale branch curling away towards a pool suspended over the abyss.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The great arm strikes through your guard and sends you tumbling down the path. You drive your hands against the jade, dragging yourself to a halt at its edge. Far above, the guardian draws its arm back across the ascent.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'current',
      x: 2.7,
      y: 4.4,
      chamber: {
        kind: 'event',
        name: 'Converging Currents',
        icon: chamberIcon,
        description: 'Currents of light converge upon a crystalline mass blocking the ascent.',
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'location',
            location: yinyingPillarInterior.name,
          },
          {
            kind: 'text',
            text: 'Light rises from the abyss in great, winding currents. You watch them cross beneath the path, then plunge into a mass of jade suspended directly ahead. With each surge, another translucent layer closes around its centre. The pull drags at your robes and draws the qi towards the surface of your skin.',
          },
          {
            kind: 'text',
            text: 'A crack opens through the gathered layers. You throw yourself flat as a torrent of light tears across the path, bright enough to blot out the void. Through the widening fissure you glimpse its core. Then the currents surge upwards again, closing the layers around it. You rise with your power gathered for the next opening.',
          },
          {
            kind: 'combat',
            enemies: [risingJadeCurrent],
            victory: [
              {
                kind: 'text',
                text: 'Your strike reaches the core. Light erupts through the layers, splitting them into vast, translucent sheets that tumble away into the abyss. You shield your face until the glare fades. The path beyond rises steeply, carrying you towards a towering shape that moves against the darkness.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The torrent breaks through your guard. You strike the path hard enough to drive the breath from your lungs and roll beneath the next surge. You crawl back along the jade while light streams overhead.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'upper',
      x: 5.5,
      y: 3.5,
      size: 1.3,
      chamber: {
        kind: 'event',
        name: 'Towering Jade Figure',
        icon: chamberIcon,
        description: 'A towering jade guardian stands between you and the summit.',
        rarity: 'transcendent',
        condition: '1',
        event: [
          {
            kind: 'location',
            location: yinyingPillarInterior.name,
          },
          {
            kind: 'text',
            text: 'A figure towers over the path, its head haloed by the pale light above. Plates of jade overlap across its chest and arms, each thicker than your forearm. Deep within them a core pulses, sending cracks racing across the surface. You feel every pulse against the pillar within your own soul.',
          },
          {
            kind: 'text',
            text: 'The guardian lifts its arms. Through the splitting plates you glimpse a second, thinner shape, its movements pulling against the weight of the shell. Jade breaks loose and falls past you into the void. You plant your feet as the great figure brings its weight forward.',
          },
          {
            kind: 'combat',
            enemies: [upperJadeGuardian],
            victory: [
              {
                kind: 'text',
                text: 'Your final technique strikes through the exposed core. For an instant the broken limbs hang around you, blazing with light. Then the core shatters, and the pieces drop away into the dark. Above you, images begin to stir in the empty air.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'A jagged arm sweeps you from your stance. You crash against the sloping path and slide towards its edge, forcing qi through your limbs until you can stop yourself. The guardian stands over the ascent, its bright core beating through the broken jade.',
              },
              { kind: 'exit' },
            ],
          },
        ],
      },
    },
    {
      id: 'memory',
      x: 1.7,
      y: 2.4,
      chamber: {
        kind: 'event',
        name: 'Shifting Images',
        icon: chamberIcon,
        description: 'Shifting images show through the milky surface of the pillar.',
        rarity: 'incandescent',
        condition: '1',
        event: [
          {
            kind: 'location',
            location: yinyingPillarInterior.name,
          },
          {
            kind: 'text',
            text: 'As you climb higher, the path narrows. The air, if it can be called that in this strange space, grows... heavier with each breath. More <i>real</i>. Images begin to form in the air around you, impressions of meaning that force their way directly into your mind without passing through your eyes.',
          },
          {
            kind: 'text',
            text: 'You see a figure, indistinct but radiating incomprehensible power, reaching upward as if to grasp the heavens. Around this figure swirl patterns that remind you of the techniques used by different schools, celestial, cloud, fist, weapon, blood, blossom, yet they seem more complete here, more unified.',
          },
          {
            kind: 'text',
            text: 'Then you see the figure hunched over, gently cradling something in its hands. A bubble, within which an entire world spins. Flashes of light and shadow strike out in vicious arcs, tearing across the figure and the world it holds.',
          },
          {
            kind: 'text',
            text: 'Then, the figure is gone, and the world floats alone and vulnerable. The blows come again and again, each one striking the world and sending ripples through the fabric of reality.',
          },
          {
            kind: 'text',
            text: 'Smaller visions move within the milky surface of the pillar beside the path. Two figures stand before a fissure in one. Further along, the light fractures into a dozen tiny vistas. Above both, a bright speck drifts through twisting bands of colour. You step closer to examine them.',
          },
          { kind: 'label', label: 'towerVisions' },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Examine the men beside the fissure',
                children: [
                  {
                    kind: 'text',
                    text: 'You move closer to the two figures in the jade. Their form is hazy, indistinct. Warped as if a faded picture. The larger one reaches out, his hand pressing against the surface of the crystal. Then with a wrench he pulls a piece free, pushing it into himself.',
                  },
                  {
                    kind: 'text',
                    text: 'The other, black haired and with a shadowed face, steps up to push against the wound. You feel strength flow from him, infusing the surface with... something. It feels almost... warm. Caring. But also cold. Determined. The embrace of the blade.',
                  },
                  {
                    kind: 'text',
                    text: 'The eyes in that dark face grow brighter. More piercing. It is almost as if they are looking straight through the surface and into you. For a moment, your blood runs cold. Then a pulse ripples through the jade and the figures are gone.',
                  },
                  { kind: 'gotoLabel', label: 'towerVisions' },
                ],
              },
              {
                text: 'Study the vistas',
                children: [
                  {
                    kind: 'text',
                    text: 'You focus on the stunning display of myriad places. The view of each is strangely distorted, stretched at the sides but crushed in the middle. Each one shows a completely different place, moving and shifting as if your eyes were in a dozen places at once.',
                  },
                  {
                    kind: 'text',
                    text: 'The first is familiar, surrounded by the shifting shadow of the mine. The second similar but different, a greenish-hue illuminating rock covered by spores and jade fog. The third is surrounded by golden light, a myriad of shimmering formations crisscrossing the view and drowning out all else. The fourth is surrounded by another formation, great arcs of twinkling orbs ringing it in a dazzling display of power.',
                  },
                  {
                    kind: 'text',
                    text: 'The fifth seems to be far above the ground, even mountains nothing more than pinpricks to its view. The sixth deep below water, a skeleton as big as a city wrapping it, its bones marbled with a stone that exudes an azure glow. The seventh is surrounded by a lake of fire, a great flame flickering around it like a living being.',
                  },
                  {
                    kind: 'text',
                    text: 'Each view you look at seems unique. Each one shifts before your gaze, showing new and wonderous sights. It is only with great difficulty you finally pull yourself away.',
                  },
                  { kind: 'gotoLabel', label: 'towerVisions' },
                ],
              },
              {
                text: 'Watch the drifting light',
                children: [
                  {
                    kind: 'text',
                    text: 'You tilt your head to follow the bright speck across the jade. On closer inspection it seems to be a teardrop, or a bubble being pulled by something within. At the center of the view is another, seemingly stationary. As you watch the larger orb crashes into the smaller again and again, each impact making it brighter and the smaller one dimmer. Then, finally, the smaller orb shatters with a burst of light.',
                  },
                  {
                    kind: 'text',
                    text: 'Each tiny fragment of the orb spirals out, smashing against other drifting lights within the deep expanse. Some of those impacted begin to move, stretching out to a teardrop before crashing against others. The display is beautiful, mesmerising, an infinite and eternal dance. You have no idea how much time passes before you are finally able to pull yourself away.',
                  },
                  { kind: 'gotoLabel', label: 'towerVisions' },
                ],
              },
              { text: 'Continue ascending', children: [] },
            ],
          },
          {
            kind: 'text',
            text: "Then... the images vanish, and you are suddenly standing on a narrow ledge, the path having disappeared into nothingness. Below you, the void yawns, and above, the darkness seems to pulse with a life of its own. The only way forward is a narrow bridge that leads to a circular platform at the very apex of this place. Here the energy in the air is so dense it's visible, swirling motes of light that flow like water around a central point.",
          },
        ],
      },
    },
    {
      id: 'echo',
      x: 4,
      y: 1,
      size: 1.8,
      chamber: {
        kind: 'event',
        name: 'Circular Platform',
        icon: chamberIcon,
        description: 'A shadowy figure waits at the apex of the impossible space within the tower.',
        rarity: 'transcendent',
        condition: '1',
        completeFlag: minePillarCompleted,
        event: [
          {
            kind: 'location',
            location: yinyingPillarInterior.name,
          },
          {
            kind: 'text',
            text: 'You cross the narrow bridge to the platform. Motes of light stream past you, circling its centre.',
          },
          {
            kind: 'text',
            text: `At that center floats a shadowy figure. Not the absence of light, but a presence that seems to deny reality itself. Slowly, the shadow turns toward you, though it has no eyes or face to speak of. Just an indistinct blur where it should have features. A pressure builds in your mind, not hostile but evaluating. Then, a voice that isn't a voice at all resonates directly within your thoughts.`,
          },
          {
            kind: 'speech',
            character: creatorEcho.name,
            pose: 'stern',
            text: '"The seventh arrives. You who carry a spark of the origin. Show your worth."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Who are you?',
                children: [
                  {
                    kind: 'text',
                    text: 'The shadow ripples, something like amusement or perhaps sorrow emanating from it.',
                  },
                  {
                    kind: 'speech',
                    character: creatorEcho.name,
                    text: '"I am an echo of an echo. Memory of a memory. What remains when all else is scattered. I guarded. I failed. I wait." It\'s voice grows stronger. "I judge."',
                  },
                  {
                    kind: 'speech',
                    character: creatorEcho.name,
                    pose: 'stern',
                    text: '"You are the seventh. You are also the last. Show that you have the strength to do what must be done."',
                  },
                ],
              },
              {
                text: 'Ready yourself for battle',
                children: [
                  {
                    kind: 'text',
                    text: "You sense the shadow's intent and immediately gather your power. The shadow seems to approve, power thrumming into life around it.",
                  },
                  {
                    kind: 'speech',
                    character: creatorEcho.name,
                    text: '"Good. Instinct remains. Show your worth, fragment."',
                  },
                ],
              },
            ],
          },
          {
            kind: 'combat',
            enemies: [creatorEchoV],
            victory: [
              {
                kind: 'text',
                text: "Your final technique strikes true, passing through the shadow's form. For a moment, it stands unchanged. Then, like smoke in a breeze, it begins to disperse. Yet there is no sense of defeat from it, only... satisfaction.",
              },
              {
                kind: 'speech',
                character: creatorEcho.name,
                text: '"Worthy." The voice-that-is-not-a-voice resonates one final time. "Like the six that came before. You must not fail, the world cannot await an eighth. Be strong, final Ascender."',
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${minePillarCompleted} == 0`,
                    children: [
                      {
                        kind: 'text',
                        text: "The shadow dissolves completely, and in its place two objects hover in the air. A crystal that pulses with pure qither, and what appears to be a jade slip inscribed with a technique unlike any you've seen before.",
                      },
                      {
                        kind: 'addItem',
                        item: {
                          name: originFragment.name,
                        },
                        amount: '1',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'unlockTechnique',
                technique: sixfoldResonanceStance.name,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'pillarOfAscensionComplete',
              },
              {
                kind: 'flag',
                flag: minePillarCompleted,
                value: '1',
                global: true,
              },
              { kind: 'location', location: yinyingQitherCliff.name },
              {
                kind: 'text',
                text: 'The platform beneath you shimmers, and suddenly you find yourself staring at the milky jade wall once more.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The shadow's attacks overwhelm you, driving you to your knees. You expect a final blow, but it never comes. Instead, the shadow retreats, resuming its amorphous form.",
              },
              {
                kind: 'speech',
                character: creatorEcho.name,
                pose: 'stern',
                text: '"Not yet ready. You cannot do what must be done. Go, train yourself, improve yourself. Return when you can fulfil your purpose."',
              },
              { kind: 'location', location: yinyingQitherCliff.name },
              {
                kind: 'text',
                text: 'The platform beneath you shimmers, and suddenly you find yourself staring at the milky jade wall once more.',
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
    { src: 'threshold', dst: 'script' },
    { src: 'script', dst: 'current' },
    { src: 'current', dst: 'upper' },
    { src: 'upper', dst: 'memory' },
    { src: 'memory', dst: 'echo' },
  ],
};
