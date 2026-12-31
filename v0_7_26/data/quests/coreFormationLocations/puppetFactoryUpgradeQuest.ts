import { Quest } from '../../../types/quest';
import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import { eonGlass } from '../../items/material/eonGlass';
import { pillarRemnantDantian, pillarRemnantMeridians } from '../../items/material/pillarRemnants';
import { shiShuName } from '../../characters/characterNames';
import {
  clockworkForgeRuinsName,
  puppetFoundryName,
  shenHendaCityName,
  shenHendaLibraryName,
} from '../../locations/locationNames';

export const puppetFactoryUpgradeCompleted = 'puppetFactoryUpgradeCompleted';

export const puppetFactoryUpgrade: Quest = {
  name: 'Legacy of the Azurite Emperor',
  description:
    'The damaged workshop beneath the puppet factory represents advanced Azurite technology, if only it can be repaired.',
  category: 'side',
  steps: [
    {
      kind: 'speakToCharacter',
      character: shiShuName,
      hint: 'Consult Shi Shu about advanced Azurite puppet construction techniques.',
      event: [
        {
          kind: 'speech',
          character: shiShuName,
          pose: 'smiling',
          text: '"Ah, {forename}! What scholarly puzzle brings you to my domain today?"',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'I found some advanced Azurite machinery that needs restoration...',
              children: [
                {
                  kind: 'speech',
                  character: shiShuName,
                  pose: 'thoughtful',
                  text: `"Fascinating! The Empire's technological marvels still surface from time to time. Based on your description, it sounds like you've found something from their later period, just after Te Jinshu's ascension."`,
                },
                {
                  kind: 'speech',
                  character: shiShuName,
                  text: `"I have some restricted Imperial engineering manuals that might help. They detail the materials and techniques used in the Empire's most sophisticated constructs. Fair warning though, those records are old and make for some... challenging reading."`,
                },
                {
                  kind: 'speech',
                  character: shiShuName,
                  pose: 'smiling',
                  text: `"Just wait here a moment, and I'll fetch the relevant texts."`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Research Azurite puppet construction techniques in the Archives.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'The formation manuals are more advanced, or more archaic, than anything in your sect\'s archives. "Nine-Fold Matrix Harmonization" and "Core Manifestation in Inanimate Substrates" detail techniques in such exacting detail it feels almost like a lost art. Still, you see elements of familiar theory woven throughout, techniques that have been refined in the millennias since the fall of the Empire.',
          },
          {
            kind: 'text',
            text: `According to the manuals, the Heaven-Earth Bridge formations require orichalcum as the primary conductor. Three ingots minimum to create a stable meridian network capable of channelling qi without spiritual decay. From what you can tell, a long winded way of saying 'it won't melt under use.'`,
          },
          {
            kind: 'text',
            text: `The Temporal Anchor Arrays demand eon glass as their stabilizing core, crystalline fragments that have absorbed void essence across countless years. Two pieces would create the necessary Chrono-Lock formation, preventing the workshop\'s time-flow from destabilizing during core manifestation processes. Again, an archaic way of phrasing 'it will concentrate qi into the place you want it to.'`,
          },
          {
            kind: 'text',
            text: `Most critical however are the pillar remnants, fragments containing intact universal foundation patterns. The dantian aspect provides the spiritual architecture matrix, while the meridian aspect creates the energy flow pathways. Together, they form the core manifestation array that can inscribe artificial cultivation bases into metal constructs. Again, translating to 'these things make it build the correct item.'`,
          },
          {
            kind: 'text',
            text: `Much head-scratching, translating, and rereading later, and you think you understand the construction of the machinery. But there are still more unread manuals in the pile, so you turn to them. Instead of technical specifications, these are accounts of the Azurite puppets in action.`,
          },
          {
            kind: 'text',
            text: 'Account after account paint a picture of blood and violence. Beast waves, falling stars, spirit beasts, the northen tribes. Any place there was combat, the puppets were there to fight. But it is the use of the metallic weapons against other cultivators that draw your eyes.',
          },
          {
            kind: 'text',
            text: 'The "Cleansing of the Jade Peaks" was the most famous incident, it seems. An event where the puppets slaughtered a full sect of peak Pillar Creation cultivators, on the verge of a collective breakthrough. Unremarkable on its own, especially with the Azurite Empire\'s known proclivity for slaughtering anyone who threatened to enter Life Flourishing, even after the emperor left the world. But it was what happened after that made the incident reappear in so many of the treatises.',
          },
          {
            kind: 'text',
            text: 'Scholar accounts accompany the dry information of the massacre. "Core Manifestation Arrays exhibit soul fragment absorption properties during sixth-realm interventions. Units exposed to shattered cultivator essences develop enhanced spiritual awareness. Adaptability increased, reaction, effectiveness, and independence advanced. Additionally, no shards recorded as discovered after the incident."',
          },
          {
            kind: 'text',
            text: '"Possible solution to degradation? Production increased to aid with maintaining order. Soul-forged puppets proving essential to peacekeeping efforts. May the Azurite Empire reign supreme."',
          },
          {
            kind: 'text',
            text: "The remainder of the manuals move to discussing the downfall of the empire as the oppression finally grew too much to be ignored. Accounts of what happened to the 'soul-forged puppets' are conspicuously absent however, with only a bare few being noted as destroyed at great cost to their opponents.",
          },
          {
            kind: 'text',
            text: 'Still, you have what you came for. Guidance on how to resurrect these machines for your own use. It is time to go to put those learnings into practice.',
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Return to the workshop and apply your research to understand the restoration requirements.',
      event: {
        location: clockworkForgeRuinsName,
        steps: [
          { kind: 'location', location: puppetFoundryName },
          {
            kind: 'text',
            text: "With your newfound knowledge, the workshop's formation patterns become clear. The severed conduits are indeed meridian networks designed for orichalcum integration. The empty crystalline housings show where eon glass fragments would create temporal stabilization nodes for the Chrono-Lock formation.",
          },
          {
            kind: 'text',
            text: 'The central formation platform reveals its true nature, a core manifestation circle with mounting points for pillar remnants. The dantian fragment would sit at the center, providing the spiritual architecture matrix, while the meridian fragment would be integrated into the outer ring, creating the energy flow pathways needed for artificial soul inscription.',
          },
          {
            kind: 'text',
            text: "The flickering spirit array display now makes sense, it shows the workshop's formation hierarchy. Base Layer: Nine-Fold Resonance Matrix. Middle Layer: Heaven-Earth Bridge Formation. Top Layer: Core Manifestation Array. Once complete, this facility could create puppets with functional dantians, able to channel powers of your choosing with an unprecedented power.",
          },
          {
            kind: 'text',
            text: 'Now, you just need to gather the necessary materials and begin the restoration process.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: 'Gather 3 Orichalcum Ingots ({held} held)',
      item: orichalcumIngot.name,
      amount: 3,
    },
    {
      kind: 'collect',
      hint: 'Obtain 2 Eon Glass ({held} held)',
      item: eonGlass.name,
      amount: 2,
    },
    {
      kind: 'collect',
      hint: 'Acquire a Pillar Remnant (Dantian) ({held} held)',
      item: pillarRemnantDantian.name,
      amount: 1,
    },
    {
      kind: 'collect',
      hint: 'Secure a Pillar Remnant (Meridians) ({held} held)',
      item: pillarRemnantMeridians.name,
      amount: 1,
    },
    {
      kind: 'event',
      hint: 'Return to the Puppet Factory and restore the advanced workshop.',
      event: {
        location: clockworkForgeRuinsName,
        steps: [
          { kind: 'location', location: puppetFoundryName },
          {
            kind: 'text',
            text: 'The formation materials pulse with power in your spatial ring as you approach the damaged arrays, your eyes sweeping over forms that are almost familiar under the level of your scrutiny. Eagerness fills you as you imagine how magnificent they will become once restored.',
          },
          {
            kind: 'removeItem',
            item: { name: orichalcumIngot.name },
            amount: '3',
          },
          {
            kind: 'removeItem',
            item: { name: eonGlass.name },
            amount: '2',
          },
          {
            kind: 'removeItem',
            item: { name: pillarRemnantDantian.name },
            amount: '1',
          },
          {
            kind: 'removeItem',
            item: { name: pillarRemnantMeridians.name },
            amount: '1',
          },
          {
            kind: 'text',
            text: 'The first orichalcum ingot melts into its formation node with liquid grace, the metal flowing along predetermined channels to restore the celestial meridian network. You feel the resonance matrix awakening as qi pathways reconnect, each layer harmonizing with perfect precision.',
          },
          {
            kind: 'text',
            text: 'The eon glass fragments settle into their Chrono-Lock positions with bell-like tones that seem to echo directly into your mind. The temporal anchor formation stabilizes, settling the qi flowing through the awakening formation and calming it to cycle in controlled patterns.',
          },
          {
            kind: 'text',
            text: 'The pillar remnants are the final components. The dantian fragment slots into the central spiritual architecture matrix while the meridian fragment integrates with the outer energy flow pathways. You feel the core manifestation array activate, its power sufficient to inscribe functional cultivation bases into metal constructs.',
          },
          {
            kind: 'text',
            text: 'The workshop transforms as its true capabilities emerge. Hidden formation platforms rise from concealed compartments, revealing the complete Nine-Fold Matrix system. The puppet creation arrays reshape themselves into core manifestation circles, stunningly beautiful devices of gleaming metals and sparkling jades.',
          },
          {
            kind: 'text',
            text: 'Then, finally, it is ready. Humming with power and eager to build once more. All it needs is materials.',
          },
          {
            kind: 'flag',
            flag: puppetFactoryUpgradeCompleted,
            value: '1',
            global: true,
          },
          {
            kind: 'analytics',
            type: 'progression',
            eventName: 'puppetFactoryUpgradeCompleted',
          },
        ],
      },
    },
  ],
  rewards: [],
};
