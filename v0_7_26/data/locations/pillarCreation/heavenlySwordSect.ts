import { eyeOfTheWinterGaleManual } from '../../manuals/worldManuals/eyeOfTheWinterGale';
import { twinLampResonanceManual } from '../../manuals/worldManuals/twinLampResonance';
import { stonepiercingRainManual } from '../../manuals/worldManuals/stonepiercingRain';
import { twofoldArmourPiercingArtManual } from '../../manuals/worldManuals/twofoldArmourPiercingArt';
import { siegebreakingThunderArtManual } from '../../manuals/worldManuals/siegebreakingThunderArt';
import { dawnToDuskRadiancePracticeManual } from '../../manuals/worldManuals/dawnToDuskRadiancePractice';
import { mistwalkingFormsManual } from '../../manuals/worldManuals/mistwalkingForms';
import { expandingHaloMeditationManual } from '../../manuals/worldManuals/expandingHaloMeditation';
import heavenlySwordSectSceneImage from '../../../assets/locations/isometric/heavenlySwordSect.jpg';
import { GameLocation, Rarity } from '../../../types';
import { heavenlySwordSectName, taiKongExpeditionName } from '../locationNames';

import bg from '../../../assets/locations/bg/heavenlySwordSect.png';
import icon from '../../../assets/locations/icon/heavenlySwordSect.png';
import { swordSectApproval } from '../../quests/questFlags';
import { yunHaotianName } from '../../characters/characterNames';
import { taiKongExchangeShop } from './taiKongExchange';
import { heavenlySwordPillarCreationQuests } from '../../quests/pillarCreationLocations/heavenlySwordRequests';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { marbledScale } from '../../items/material/scale';
import { shardsVMap } from '../../items/technique/shard';
import { artefactBlankMap } from '../../items/material/artefactBlank';
import { armourBlankMap } from '../../items/material/armourBlank';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { upgradeJadeV } from '../../items/upgradeJade';
import { tinglingPowderJadeElixirMap } from '../../items/elixir/tinglingPowderJade';
import { crystalsVMap } from '../../items/technique/crystal';
import { stableSpread } from '../../items/pillarShards/pc/channelling/heavenlySword/stableSpread';
import { wuYao } from '../../monsters/lifeFlourishing/wuYao';
import { flag } from '../../../util/flag';
import iconAsset from '../../../assets/locations/icon/MeditativeNullification.png';

export const heavenlySwordSect: GameLocation = {
  locationArt: heavenlySwordSectSceneImage,
  name: heavenlySwordSectName,
  battleArena: 'trainingSand',
  description:
    'The stunning sect grounds seated atop a sworld like mountain that pierces far above any of the other peaks amongst the Lu Yushan range. Home to experts utilizing Celestial and Cloud arts, they claim Progenitor Lu Bu Lin was once one of their disciples.',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'Sect',
  ambience: 'SectHall',
  size: 'large',
  unlocks: [],
  position: {
    x: -540,
    y: -6362,
  },
  buildings: [
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          {
            name: marbledBone.name,
            stacks: 5,
          },
          {
            name: marbledClaw.name,
            stacks: 4,
          },
          {
            name: marbledFur.name,
            stacks: 6,
          },
          {
            name: marbledHide.name,
            stacks: 3,
          },
          {
            name: marbledScale.name,
            stacks: 7,
          },
          {
            name: shardsVMap.cloud.name,
            stacks: 5,
          },
          {
            name: shardsVMap.celestial.name,
            stacks: 5,
          },
          {
            name: artefactBlankMap.pillarCreation.name,
            stacks: 2,
          },
          {
            name: armourBlankMap.pillarCreation.name,
            stacks: 1,
          },
          {
            name: clothingBlankMap.pillarCreation.name,
            stacks: 2,
          },
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          { name: eyeOfTheWinterGaleManual.name, stacks: 1, reputation: 'friendly' },
          { name: twinLampResonanceManual.name, stacks: 1, reputation: 'friendly' },
          { name: stonepiercingRainManual.name, stacks: 1, reputation: 'respected' },
          { name: twofoldArmourPiercingArtManual.name, stacks: 1, reputation: 'respected' },
          {
            name: crystalsVMap.cloud.name,
            stacks: 1,
            reputation: 'revered',
          },
          {
            name: crystalsVMap.celestial.name,
            stacks: 1,
            reputation: `revered`,
          },
          {
            name: tinglingPowderJadeElixirMap.pillarCreation.name,
            stacks: 3,
            reputation: `honoured`,
          },
          {
            name: upgradeJadeV.name,
            stacks: 1,
            reputation: `exalted`,
          },
          {
            name: stableSpread.name,
            stacks: 1,
            reputation: `exalted`,
          },
        ],
        lifeFlourishing: [
          { name: siegebreakingThunderArtManual.name, stacks: 1, reputation: 'honoured' },
          { name: dawnToDuskRadiancePracticeManual.name, stacks: 1, reputation: 'honoured' },
          { name: mistwalkingFormsManual.name, stacks: 1, reputation: 'revered' },
          { name: expandingHaloMeditationManual.name, stacks: 1, reputation: 'revered' },
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.5,
      refreshMonths: 1,
      condition: `${swordSectApproval} == 1`,
    
      position: { x: 0.5223254886815254, y: 0.6730861433284074 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          ...heavenlySwordPillarCreationQuests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.097902699739619, y: 0.8178176824444348 },
},
    {
      kind: 'healer',
    
      position: { x: 0.3673214147781777, y: 0.4882310092099174 },
},
    {
      kind: 'expedition',
      name: taiKongExpeditionName,
      teamCount: 3,
      realm: 'pillarCreation',
      condition: `${swordSectApproval} == 1`,
    
      position: { x: 0.5106039094522035, y: 0.433777558849432 },
},
    {
      ...taiKongExchangeShop,
      condition: `${swordSectApproval} == 1`,
      position: { x: 0.7029457809560589, y: 0.43185553714567193 },
    },
    {
      kind: 'library',
      title: `Heavenly Sword Archives`,
      categories: [
        {
          name: 'The History of the Heavenly Sword',
          condition: `1`,
          books: [
            {
              title: 'The Dominance of Lu Bu Lin',
              author: 'He Rongcheng',
              contents: `The legends surrounding Progenitor Lu Bu Lin are widespread throughout the land, but little does the world talk of where he began. Of who and what made him into the leader of an era. Progenitor Lu Bu Lin took tutelage under the Heavenly Sword and showed an impressive level of potential, albeit not as resounding as one would think.
              
              Progenitor Lu Bu Lin joined the sect in year 201 of the Jinshu calendar. The sect opened its doors for new disciples, one which the prospective cultivators must pass through a number of trials to be evaluated their worth. A standard procedure that generally evaluates our disciples extremely accurately, but in this case Progenitor Lu Bu Lin was an outlier. Throughout his trials, he showcased skill merely marginally above standard levels. His assessment resulted in earning a position as an inner sect disciple. Ironic, that a mighty ascender barely made the cut above our outer disciples.
              
              In his time within the Heavenly Sword and with access to far more resources than before, Progenitor Lu Bu Lin surprisingly also showcased nothing more than expected. Much like a sapling receiving nutrients after a drought, he experienced a period of rapid growth befitting the nurturing of our great sect, before eventually his rapid progression stalled like many others. Simultaneously attempting to further his understanding of his Cloud qi, and designing, amending, and fortifying his pillar brought his progress entirely to a halt. Like many others, utilizing his scant qither to form his pillar proved exceptionally difficult. That was until he returned from a fifty year journey searching for his lucky chance.
              
              Progenitor Lu Bu Lin did not detail much of what he did in his journey away from the sect, and being at the peak of Pillar Creation, it was his right to search for opportunities, so what we know is only what he, or those he interacted with, revealed. Much of his time was purportedly spent high in the sky, amongst the clouds and the heavens. While being unable to breakthrough from Pillar Creation, Progenitor Lu Bu Lin focused on deepening his understanding and control over Cloud qi by immersing himself amongst the natural state. He did indeed gain enlightenment, but not in the way we, or the world, expected.
              
              He began developing novel techniques on his own following that inspiration, and slowly began breaking away from the Cloud mould we taught. Had we known at the time, perhaps there would be no progenitor, as during that era it was highly taboo to cultivate a differing school of thought. His journey ended when he was captured and questioned by the Nine Mountain Sect. He was found to have disabled guards of their lucrative Yinying mine, and traversed deep within in search of something. After receiving word, we dispatched an elder to negotiate his release and smooth things over. There was no trace of stolen resources, and none of the disciples guarding the mine had suffered lasting injuries. The Heavenly Sword still had to pay reparations to the Nine Mountain Sect.
              
              Shortly after his release, Progenitor Lu Bu Lin amassed the reparation fee and compensated the sect for the loss, and immediately went into seclusion. At this point, we still knew little of what he had done during his journey, so many elders assumed he was hiding after dragging the sect's face through the mud. And yet, only two months later, Progenitor Lu Bu Lin emerged from seclusion, freshly broken through to Life Flourishing. He had broken through the bottleneck that stumped him for nearly 100 years. Directly being promoted to a high elder of the sect, he spent much more time observing the stars and heavens. With him being back within the sect, his newly created techniques were occasionally spotted finally, and the sect was made aware of his drift from the school of Cloud.
              
              However, being a Life Flourishing cultivator he now held more power than almost anyone in the sect, and while he was brought in for questioning, he explained he had not abandoned Cloud, but that it was nothing more than a necessary stepping stone for him. For the 100 years he spent struggling in seclusion, or journeying the world to deepen his bond, nothing he tried seemed to work. Each time he attempted resonance he explained he was drawn above, higher than any clouds, deep into the heavens. The Cloud arts he practised brought him closer to his true calling, which he dubbed 'Celestial' arts. From then on he was left to his devices, but was forbidden from tempting the disciples to his path. Nobody knew if this was a valid approach, or the crazy ramblings of a coincidental breakthrough after all.
              
              Over the following years, Progenitor Lu Bu Lin expanded his Celestial repertoire. Eventually he broke through to the legendary World Shaping realm, the first to do so since Progenitor Te Jinshu. From then on, Progenitor Lu Bu Lin no longer used his Cloud arts, and had fully realised the profundities of Celestial. He wholeheartedly replaced his cultivation techniques, and began expanding the scope of his research to also include the realms below him, of which he spread amongst his friends and close associates. With each new shocking advancement, the sect was finally forced to accept his path was a path to ascension like any other. Soon the sect's libraries were filled with accounts of his feats and copies of his manuals, and disciples were allowed to follow in his footsteps.
              
              Unfortunately, this continued push back against his methods was met with vile remarks from his family towards our Heavenly Sword. 'Short-sighted' was one of their milder remarks. Compared to our long history, the path he chose was one yet unproven, and we couldn't recommend allowing disciples follow on a potential dead end. And yet, through our tutelage, guidance, and most importantly, resources, Progenitor Lu Bu Lin grew into what the world knows him as. To claim that his family was the cause of his success is a stark snatching of credit at best, and a bold face lie to the world anywhere else. Progenitor Lu Bu Lin may not have ascended with our arts, but our grand Heavenly Sword is proud to have been the home that sourced a new facet of cultivation, and a grand ascender of our world.`,
            },
            {
              title: 'Heavenly Sword Founder - Xue Yunzhan',
              author: `Pei Wenjin`,
              contents: `Our grand founder Xue Yunzhan. He became a pillar of this world even during the rise and ascension of Progenitor Diao Gian, he was a man fiercely loyal and mind bogglingly powerful. In the time when the great sects were still young, this man rose up from a small village in the far north. He strove hard to cultivate, to lessen the burden of the old watchers of his region, hoping to one day protect his family and his people. Unfortunately, fate moved too quickly, and his village was overrun by beasts before he could mature.
              
              He was among a scant few survivors who banded together and managed to travel to the neighboring village. Unfortunately what they found was but more destruction. That year's beast wave was of an unprecedented scale, and many villages were wiped from the world. Each village after the next he traveled, picking up what little survivors remained, and brought them along with his meager strength. In those days he was mearly at the peak of Core Formation, and was thrust into the role of responsibility.
              
              Founder Xue Yunzhan traveled for months until they reached the Lu Yushan range. Throughout this time, his accumulations eventually pushed him into Pillar Creation, but even then, crossing the mountain range would prove too much for the weaker or crippled members of the migrating party, so Founder Xue Yunzhan made the decision to finally end the party's travels. Together with the remaining able bodied people, they slowly laid claim to the area. Perhaps fate was compensating our Founder, as the location he choose turned out to be one bereft of basically any spirit beasts throughout the year. After a few years of hard work a tiny settlement has taken form, a meagre wall for protection and the population flourishing. Founder Xue Yunzhan had stalled his cultivation for decades to ensure the safety and aid in any way he could, which turned out to be a boon for him.
              
              A group of workers broke ground in the city, their goal to create an irrigation network for the farms on the outskirts of the settlement. After digging to a man's depth the workers were forced to halt. From beneath the dirt, stiflingly dense qi was being emitted from just beneath the earth. Founder Xue Yunzhan rushed over, worried that there was danger involved, only to be struck dumb at the findings. That group of mundane workers had stumbled upon a natural qither source, mearly four meters beneath the earth! Had our Founder not gathered together the remnants of his village and their neighbors, this new settlement would never exist, and he himself would not gain such a world shattering treasure!
              
              By now the settlement was entirely self sufficient, so Founder Xue Yunzhan retreated into seclusion to break through to Life Flourishing. With a qither source in hand, the difficulties the rest of the world faced would be nothing to him. As it turns out though, human nature fluctuates with a huge gain exposed. A small subset of the population, crippled cultivators, defenders of their old villages, always took displeasure in being bossed around by a cultivator so much younger than them. As the settlement grew, it naturally garnered the interest of nearby cultivators. Seeing such a poorly, weak populace prevented many problems initially, and no major conflicts occurred. Those itinerant cultivators simply utilized the safety as a point of rest in these dangerous lands. However, with the addition of the qither source, that changed things. 
              
              Those greedy crippled cultivators ignored the benefits they enjoyed, the catering the settlement gave to them in thanks of their sacrifice, and directly sold the information to visting cultivators. With the greed stoked, a group of Pillar Creation visitors immediately surrounded our Founder's retreat and demanded he hand over the source. Right as those cultivators were going to attack, our Founder stepped out. He had successfully broken through! Without a word of acknowledgement, he stepped forward and directly executed one of the three cultivators before they could react! The remaining two were scared out of their mind, they themselves could not so easily kill someone of their strength like that, and immediately fled.
              
              With the immediate crisis resolved, Founder Xue Yunzhan called a gathering of all the cultivators within the city. The betrayal had settled the matter for him. No longer did he have aspirations to stay within this settlement. It contained none of his family, and he had long since fulfilled his duty to those he had saved. He declared that any who wished to follow could join him, and together they would establish a sect, a force for those in the Northern Expanse. He could not save everyone, nor protect every village. But perhaps if the sect grew large enough, many more people would be saved from facing the challenges he went through.
              
              As our humble sect slowly grew, the power it wielded grew in tandem. However, without proper cultivation methods, our progress would surely fall behind other leaders of the world. Founder Xue Yunzhan braved the dangers of the Lu Yushan range, steeling himself to cross over and make contact with those in the more powerful part of the world. On his journey through, he ended up saving a cultivator surrounded by three ${wuYao.name}. That cultivator invited Founder Xue Yunzhan back to his family, in order to offer thanks and to introduce him after hearing his goal. That noble house ended up being the great House Gian.
              
              Taking account of Founder Xue Yunzhan's Life Flourishing cultivation, eventually the House Gian agreed to part with some of their lower level cultivation methods, as the one he saved was one of their main bloodline descendants. Negotiations almost broke down a number of times, but Founder Xue Yunzhan's charisma and grace always brought the conversation back on track. With his goal so smoothly accomplished, he returned sooner than expected and began propogating the cultivation methods to our sect members. As time went on however, the shadier side of the noble houses was revealed. The cultivation methods they released were all incomplete, merely theoretical methods that only guaranteed progress to initial Core Formation.
              
              Founder Xue Yunzhan realized that it was no longer feasible to rely on others for his, or his sect's cultivation. His orders were clear: build observatories throughout the Northern Expanse and the Lu Yushan range. Through collective efforts, the Heavenly Sword began creating methods on their own to push past Core Formation. Founder Xue Yunzhan himself led a select group of his most loyal followers up the Lu Yushan range and staked a claim to its highest peak. Not only was this vantage point the single greatest for the advancement of their cultivation styles, such an awe inspiring location was visible from hundreds of thousands of miles away. The prestige of the Heavenly Sword was born.`,
            },
          ],
        },
        {
          name: `Heavenly Sword Domain`,
          condition: `1`,
          books: [
            {
              title: 'The Lu Yushan Range',
              author: 'Guo Mingyuan',
              contents: `The Lu Yushan Range is a endlessly vast mountain range acting as a natural border of the Northern Expanse and through the eras has been the dividing wall blocking off the world of the nomadic tribes, remote villages, and later, the Heavenly Sword from the land hungry expanse of the empires throughout the ages. The sky high towering peaks act as home to many fierce beasts that can challenge the strongest of mankind, and conquering the lands has always proven to be a limitless expense.
              
              Paired with the land being highly non-arable, populating the mountains was nearly impossible. Supplying troops to constantly guard points amongst the mountains would require extremely powerful cultivators to be present during all deliveries, while the payoff was contact with some of the poorest residents of this world. As such, nothing more than a simple pass was carved out, although traveling along it was still entirely up to each individual. A checkpoint was established in the hopes that nothing unsavory propogated amongst the empire, but the northern borders were vacant and empty, and had none of the advanced qi gathering formations that cities had, so cultivation stalled as well. The checkpoint eventually became a post many soldiers begged to avoid.
              
              Although none of the grand empires could tame the wilderness, this doesn't mean the mountain range was valueless. The Heavenly Sword was founded here for a reason after all. Not only are the resources sourced from the beasts highly sought after for creating artefacts, talisman, and tools for higher tiered cultivators, but the natural resources found untouched after thousands of years are plentiful. As for the reason the Heavenly Sword chose this place, nowhere else in this world can one so closely observe the skies and the heavens. Our observatories are littered through this world all to better understand the changing of weather, seasons, day, night, and stars. With the rise of Progenitor Lu Bu Lin we continued these observations from solely Cloud qi to also observe the heavens.
              
              Additionally, our founder Xue Yunzhan found that within the highest mountain peak lies a fractured 'space'. He took it upon himself to enter during the early years of the sect's construction, hoping to clear it of threats and ensure the sect's safety. The specifics aside, he returned only 2 years later, heavily injured, but carrying immensely rare materials. He ordered it to be heavily sealed until he could recover and decide what next to do with it. After news of this spread through the world, it became common knowledge that the Lu Yushan range hosts plentiful resources and incredibly rare opportunities, the only drawback is being strong enough to claim them.`,
            },
            {
              title: 'The Tai Kong',
              author: 'Zhao Wenxiu',
              contents: `Our Heavenly Sword founder, Xue Yunzhan, only spoke two words before retreating to tend his injuries. 'Tai Kong'. An unstable space resting inside our tallest peak was sealed upon his return. Upon emerging from his seclusion, Founder Xue Yunzhan explained what transpired within. He began by detailing the extreme spatial tearing rent upon his body upon entering. When he finally came to, he was deposited and stuck within what he described as a lifeless expanse. The silence and emptiness nearly drove him mad and it was only after realizing there were ruins surrounding him, albeit buried, that there may still be hope.
              
              Settling on a direction, he carefully proceeded and came across what once was an herb garden. Clearly manmade but untended for countless years, the herbs had become so overgrown that despite how rare they each were, he said it was like it was full of common weeds instead! Leaving was not yet guaranteed but even in that sort of scenario he admitted he couldn't suppress the greed he felt. He then explained the greatest roadblock one will face within. He had discovered that some sort of force was preventing the herbs from entering his spatial ring. Interacting with his equipment and personal belongings was still possible, but bringing along any of his findings became much harder. Forced by circumstance, he harvested the remaining herbs and left them to return later, perhaps after finding an exit.
              
              His journey continued where he trekked up a small hill and stumbled upon flaming creatures he had never seen before. He studied them from afar silently and determined that they barely moved, made noise, not even appearing to breath. He then admitted to letting his guard down and approached them to determine their state, but as soon as he stepped over the hill the beasts sprung to life! They turned towards him, rushing forward and fiercely attacking, surprising him and inflicted heavy injuries. He fought back and managed to defeat them, but was forced to spend months recovering before he dared move anywhere else.
              
              Days, weeks, and then months passed as he explored, battled, and discovered a world full of treasure and danger until he finally came across a novelty amongst his findings. What appeared before him was a vast array that was glowing with life. Circumnavigating it, he found he could not trace nor understand any of the logic behind the complex array lines. With fear of a trap on the mind, he made note of its location and pressed on. As the second year within was rolling over, he described having explored everywhere that wasn't blocked by turbulent spatial tears. Left with no choice but to gamble, he returned to that glowing array. With sacks of varying findings in hand, he activated the array and described a blinding flash of light and the form tearing spatial pull he experienced two years prior. After a short stint through space, our founder was dumped unceremoniously at the peak of the mountain he had entered from.
              
              His return was met with jubilance, our sect master survived! However, the spatial effects were just a fierce as before, and his years of combat and injuries flared leaving him writhing in pain and despondent. At his ragged state many panicked and worried for his safety, quickly transporting him into seclusion and sealing the area to prevent mishaps while he recovered. His exit, recovery, and tales from within sent the sect reeling from relief to shock at every revelation. The Heavenly Sword's elders quickly convened and discussed the implications this brought. The dangers, the rewards, who was eligible, all these details were difficult to determine through a single account.
              
              With the founder's experience he agreed with the elders and formed a small party to re-enter, share the experience of what was within, and collect more treasures. Their absence was far shorter and resulted in no injuries or causalities. What which would be a typically excellent result, however, their solemn expressions revealed that not everything went according to plan. The constant spatial shifts interfere with a party's entrance, and your landing location is largely random. While it seems you arrive in a safe location, and one typically amongst ruins, this revelation suggested the dangers will always be present. On the flip, this does mean that even the vast wealth secured by Founder Xue Yunzhan was not as limited as believed.
              
              This stoked the greed of the entire sect. With both the founder and the elders having returned alive, the danger level could not be so extreme that the most excellent disciples couldn't enter and reap gains of their own. But it was only a few short months of jubilation before a heavy atmosphere plagued the sect. A largely unregulated entrance into the region resulted in dozens of missing disciples. Many of which entered alone, disdaining to share the rewards they would 'soon' reap. As such, it was promptly declared a limited access zone within the sect.
              
              Under the new classification, only Core Disciples of the sect were permitted to enter the zone. Additionally, they must always collaborate and form teams before entering. A new finding was also announced around this time. Founder Xue Yunzhan and a team of elders had been tirelessly entering the region, partially in hopes of arriving where lost disciples were, and partially to research countermeasures to the limiting effects. While little luck was had in their rescue attempts, they did unravel some of the confounding array lines used to exit.
              
              While not perfect, this allowed the sect to create a device that would be linked to any who enter. Upon detecting the life of the wielder starting to rapidly fade it bursts and forces a miniature array to consume itself to save their life, extracting them from Tai Kong. The only downside was that the energy produced was only enough to pull the user out and hardly anything else. There are even reports that some user's clothes were left behind. With the recent decree mandating teamwork and this new spatial device, loss of life within dropped and became nearly non-existant. This in turn slowly loosened the team mandate, but after years of working together, it became standard to continue entering as a team.`,
            },
            {
              title: 'Mother Flame',
              author: 'Re--b-nm F--y---l-',
              contents: `The following contents are from a tightly bound book found within the Tai Kong region. The bindings are heavily damaged, but the contents survived thanks to them.
              
              "Two months. Only two more months before the annual ceremony giving thanks to the Mother Flame. This will be the half millenium ceremony and all of Tai Kong has been preparing to make this the most illustrious event anyone will experience in their lifetime. I've been honing my skills under countless masters, and I cannot miss this opportunity to join the temple. If my creations are acknowledged, I'll be granted an audience with the head priest. Perhaps I'll even be able to offer them up directly to the Mother Flame at the capital. The unmatchable honor this would bring is one thing, but she may even grace me with advice, or perhaps even a blessing!"
              
              "Just five more weeks. Many of the leaders of the peak sects have been leaving for extended periods of time recently, only returning looking exhausted and having to recover for a period. Some people are trying to say we should be worried. But with 500 years of history, many minor conflicts between sects have occurred. Be that as it may, nobody respects the Mother Flame more than them. They're probably just meeting to discuss how many disciples each will be allowed to take in, perhaps ordering of choosing, and what offerings they should prepare. It's clearly nonsense fearmongering amongst the lower class."
              
              "Two final weeks. We have received word that we won't be accepting outsiders for some time. Much of our race receives ample rewards and makes connections with those residing in Linghe through our unique abilities, so I wonder why... The top members of our race are highly sought after for their ability to improve a person's physique. It'd be more realistic to expect the people of Linghe to fight their way in after this decision. Sure, we can sell the creations we make and no one will claim to be better than us in that regard, but an excellent sword is only so much more useful than a great sword. I have had a few of these unique dealings myself, and while it does exhaust me, to expand a person's potential has a cute master-disciple kind of tone to it, and seeing the ecstatic look on the face of those I've helped is amazing, no? I've heard the leaders of the world can even transform a person from the inside out, while I'm only here barely able to temper a person's bones. I hope one day I'll be at that level."
              
              "It seems every day now the world is going through some intense changes. Just next week is the ceremony, but Tai Kong has been totally cut off from Linghe. They say it's temporary, but why are we so adamant about this just before this grand event. Sharing our greatness, culture, and respect for the Mother Flame, especially on an anniversary as major as this seems so obvious. People have begun worrying more and more, and sect leaders from even middling factions are being called to assist with something, but nobody knows what. Whatever it is, it is very urgent."
              
              "This... this isn't how it was supposed to be... Tomorrow... Tomorrow was supposed to be the grand ceremony... the world would rejoice, we'd pass another year as an apex race... How has it come to this...? Sect leaders, they- they began returning in the early early morning, but after the hours passed the ones who returned were the only to return. Those same sects began making call to actions, collecting the populace and explaining what is occurring. The world is... is crumbling. Starting from the extremities and working its way in, apparently this has been happening for years now. But for some reason the speed at which it occurs has accelerated to levels that can no longer be stopped. They... They are saying it won't be long before the world crumbles to nothing... that the blocking of access from Linghe was not intentional... but a result of this... Whats going to happen to us..?"`,
            },
          ],
        },
      ],
      condition: `${swordSectApproval} == 1`,
    
      position: { x: 0.2754707663174155, y: 0.5727771558222502 },
},
    {
      kind: 'altar',
      condition: `hardmode && ${flag(heavenlySwordSectName)} >= friendly`,
      buff: {
        name: 'Meditative Nullification',
        icon: iconAsset,
        canStack: true,
        stats: {},
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Full Nullification',
              icon: iconAsset,
              canStack: true,
              stats: undefined,
              stacks: 1,
              tooltip: 'Lose a stack to fully negate the next damage you would take.',
              damageInterceptorEffects: [
                {
                  damageModifier: {
                    kind: 'multiply',
                    value: 0,
                  },
                  effects: [
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                      },
                    },
                  ],
                },
              ],
            },
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          critmultiplier: { value: 15, stat: undefined },
        },
        craftingStats: {
          critmultiplier: { value: 15, stat: undefined },
        },
      },
    
      position: { x: 0.6821135958737713, y: 0.6748242353678744 },
},
  ],
  events: [
    {
      event: [
        {
          kind: 'speech',
          character: yunHaotianName,
          text: `"Hmm? It seems you have yet to acquire the manual. I'll gladly welcome you in once you recover it."`,
        },
        {
          kind: 'changeScreen',
          screen: `map`,
        },
      ],
      rarity: 'mundane',
      condition: `${swordSectApproval} != 1`,
      noCooldown: true,
      triggerChance: 1,
    },
  ],
  mapEvents: [],
  reputationName: heavenlySwordSectName,
};
