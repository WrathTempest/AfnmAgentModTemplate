import type { Background } from '../types/background';
import type { PhysicalStatistic } from '../types/stat';

// These backgrounds describe purchased stats; they never grant additional bonuses.
export interface StatBirthBackground extends Pick<Background, 'name' | 'description'> {
  strengths: readonly PhysicalStatistic[];
  wide?: 'focus' | 'steady' | 'sixfold';
}

export const statBirthBackgrounds: readonly StatBirthBackground[] = [
  {
    strengths: ['eyes'],
    wide: 'focus',
    name: 'Open-Eyed Birth',
    description:
      'You were a healthy child whose eyes followed faces long before your hands could reach them. Your body and channels grew steadily, taking well to food, medicine, and your first breathing exercises, while that early clarity of sight remained your most noticeable gift.',
  },
  {
    strengths: ['meridians'],
    wide: 'focus',
    name: 'Supple Channels',
    description:
      'Your meridians formed with supple walls that carried Qi smoothly as your body grew. Ordinary meals and occasional medicines sustained an even development, giving those unusually responsive channels a capable body to work through.',
  },
  {
    strengths: ['dantian'],
    wide: 'focus',
    name: 'Settled Abundance',
    description:
      'You were born with a broad dantian, and the rest of your constitution grew steadily around it. The warmth of your first breathing exercises settled comfortably beneath your navel, supported by a body that took readily to the varied demands of early cultivation.',
  },
  {
    strengths: ['muscles'],
    wide: 'focus',
    name: 'Steady Vigour',
    description:
      'Your strong grip drew attention from infancy, though the rest of your growth was just as steady. Food, medicine, and early Qi practice each found a receptive constitution, leaving your strength supported by more than the thick cords of your muscles.',
  },
  {
    strengths: ['digestion'],
    wide: 'focus',
    name: 'Mild Medicine',
    description:
      'Bitter remedies brought you through the usual childhood fevers with remarkably little discomfort. You grew evenly in their wake, developing a capable body and workable channels, while your easy tolerance for alchemy remained the clearest mark of your birth constitution.',
  },
  {
    strengths: ['flesh'],
    wide: 'focus',
    name: 'Sturdy Foundation',
    description:
      'You were a sturdy infant, and childhood scrapes healed beneath skin that was slow to bruise. The rest of your constitution developed steadily alongside that hardiness, giving you several useful aptitudes within a body particularly suited to bearing rough treatment.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles', 'digestion', 'flesh'],
    wide: 'steady',
    name: 'Untroubled Growth',
    description:
      'A healthy appetite and a steady pulse marked your early years. Your eyes, limbs, and channels matured at a similar pace, and the first medicines and breathing exercises strengthened a constitution that had developed well in every part.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles', 'digestion', 'flesh'],
    wide: 'sixfold',
    name: 'Sixfold Constitution',
    description:
      'Your birth was easy, and your growth remained unusually even through childhood. Clear sight, strong limbs, hardy flesh, and a ready response to both Qi and medicine gave you a foundation with few weak points, built from many sound parts growing together.',
  },
  {
    strengths: [],
    name: 'Quiet Birth',
    description:
      'You were born with a steady pulse and ordinary channels, and your first years passed with the usual fevers and growing pains. Your constitution has developed evenly, leaving the shape of your cultivation largely to the work ahead.',
  },
  {
    strengths: ['eyes'],
    name: 'Clear Pupils',
    description:
      'Fine threads of Qi gathered in your eyes before you were born. As a child, you could pick a loose hair from a sleeve in poor light, and the same clarity now helps you notice the small openings that others overlook.',
  },
  {
    strengths: ['meridians'],
    name: 'Silken Channels',
    description:
      'Your meridians formed with unusually smooth inner walls. Qi passes through them with little turbulence, giving you a steady hand when directing it beyond your body, even while your reserves remain modest.',
  },
  {
    strengths: ['dantian'],
    name: 'Deep Dantian',
    description:
      'Your dantian grew broad while you were still in the womb. The first breathing exercises left a warm pressure beneath your navel that lingered long after you stopped, and you have always been able to gather more Qi than you can readily put to use.',
  },
  {
    strengths: ['muscles'],
    name: 'Knotted Sinews',
    description:
      'You were born with tight cords of muscle along your arms and back. Even your first grip was difficult to loosen, and as you grew, ordinary movements carried enough force to split wooden toys and tear the ties of your clothing.',
  },
  {
    strengths: ['digestion'],
    name: 'Bitter Constitution',
    description:
      'The bitter medicines of your infancy settled easily in your stomach. Your body learned to draw their useful properties from the dregs, leaving you unusually receptive to alchemical remedies and better able to bear the residue they leave behind.',
  },
  {
    strengths: ['flesh'],
    name: 'Thick Blood',
    description:
      'Your blood clotted quickly from your earliest scrapes, and bruises spread slowly beneath your skin. You grew into a hardy body that can bear punishment, though that resilience has always come more readily than strength or fine control.',
  },
  {
    strengths: ['eyes', 'meridians'],
    name: 'Threaded Sight',
    description:
      'A fine network of meridians formed around your eyes before birth. You grew up watching faint currents of Qi pass through your fingers, learning to guide each strand by the small changes in its colour and movement.',
  },
  {
    strengths: ['eyes', 'dantian'],
    name: 'Bright Well',
    description:
      'The Qi that gathered in your broad dantian also seeped into your eyes. During your first breathing exercises, you could see the faint haze collecting around you and follow it inward, making the work of gathering Qi unusually clear.',
  },
  {
    strengths: ['eyes', 'muscles'],
    name: 'Hawk Tendons',
    description:
      'Your eyes and sinews matured early, and your hands could follow the smallest movement. As a child, you caught beetles between finger and thumb with a grip strong enough to crack their shells, learning quickly how much force a small body could exert.',
  },
  {
    strengths: ['eyes', 'digestion'],
    name: 'Medicine Eyes',
    description:
      'The medicines given to you as an infant left a faint amber ring around each pupil. Their residue settled gently in your body, while your sharpened sight let you distinguish specks of sediment in remedies that looked clear to everyone else.',
  },
  {
    strengths: ['eyes', 'flesh'],
    name: 'Clear Blood',
    description:
      'You were born with clear eyes and a strong, regular pulse. Childhood falls left shallow bruises, and you could see each thorn or splinter clearly enough to pull it from your skin before it worked its way deeper.',
  },
  {
    strengths: ['meridians', 'dantian'],
    name: 'Broad Circuit',
    description:
      'Your dantian and meridians grew together, giving stored Qi ample room to circulate. When you first learned to breathe it inward, the pressure spread smoothly through your limbs instead of collecting painfully beneath your navel.',
  },
  {
    strengths: ['meridians', 'muscles'],
    name: 'Channelled Sinews',
    description:
      'Your meridians run closely along the thickest cords of your muscles. Even the small amounts of Qi you gathered as a child passed readily into movement, and you learned to direct that force with a steadiness unusual for your age.',
  },
  {
    strengths: ['meridians', 'digestion'],
    name: 'Washed Channels',
    description:
      'A lingering infant fever kept you on bitter draughts for weeks. Their Qi passed gradually through your developing meridians, leaving smooth channels and a body accustomed to separating the medicine from the residue that accompanied it.',
  },
  {
    strengths: ['meridians', 'flesh'],
    name: 'Rooted Channels',
    description:
      'Your meridians formed deep within dense, resilient flesh. Small surges of Qi spread through your body without leaving the mottled bruises that troubled other beginners, allowing you to practise fine control with fewer interruptions.',
  },
  {
    strengths: ['dantian', 'muscles'],
    name: 'Full Belly',
    description:
      'You were born with a broad dantian and an appetite that grew with it. Meals fed thickening muscles while the Qi you breathed gathered beneath your navel, leaving you with both the reserves and the strength for sustained exertion.',
  },
  {
    strengths: ['dantian', 'digestion'],
    name: 'Medicine Reservoir',
    description:
      'The first elixirs you swallowed settled as warmth beneath your navel. Your dantian retained much of their Qi while your body tolerated the bitter remnants, making even a small dose of medicine last well beyond the meal that followed it.',
  },
  {
    strengths: ['dantian', 'flesh'],
    name: 'Sheltered Well',
    description:
      'Your broad dantian developed inside a sturdy body, giving its growing reserves room to settle. As a child, the pressure of gathered Qi felt like a comfortable weight beneath your ribs, and ordinary knocks did little to disturb it.',
  },
  {
    strengths: ['muscles', 'digestion'],
    name: 'Hungry Sinews',
    description:
      'You emptied bowls almost as soon as you could hold them. Food and medicinal broth fed dense muscle, while your body bore the stronger ingredients well, leaving you quick to recover your strength after a long day of exertion.',
  },
  {
    strengths: ['muscles', 'flesh'],
    name: 'Heavy Birth',
    description:
      'You were a heavy infant with a grip that left pale marks on the fingers offered to you. Your muscles and flesh continued to thicken together, giving you a body built to deliver a hard blow and withstand one in return.',
  },
  {
    strengths: ['digestion', 'flesh'],
    name: 'Bitter Blood',
    description:
      'An illness in your first winter brought weeks of foul medicine and stained swaddling cloths. You grew hardy as the fever passed, retaining a body that bears both physical injury and the lingering harshness of alchemical remedies well.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian'],
    name: 'Luminous Circuit',
    description:
      'Qi gathered beneath your navel and traced fine channels toward your eyes before birth. Your first breathing exercises were visible to you as faint currents, giving you an early grasp of how to gather a reserve and guide it through your body.',
  },
  {
    strengths: ['eyes', 'meridians', 'muscles'],
    name: 'Sure Hands',
    description:
      'Your fingers were strong and unusually precise from early childhood. You could follow a loose thread with your eyes, pinch it cleanly, and draw Qi along it as you learned, bringing perception, control, and force together in the same small movement.',
  },
  {
    strengths: ['eyes', 'meridians', 'digestion'],
    name: 'Amber Channels',
    description:
      'A bitter tonic taken during your infancy left thin amber traces around your eyes. The medicine passed easily through your meridians, and you grew able to see its faint currents while your body made unusually good use of each dose.',
  },
  {
    strengths: ['eyes', 'meridians', 'flesh'],
    name: 'Guarded Sight',
    description:
      'Your eyes followed movement early, and your skin was slow to bruise. When you began to circulate Qi, you could trace its passage through your hands and keep it steady beneath the same tough flesh that had sheltered you through childhood falls.',
  },
  {
    strengths: ['eyes', 'dantian', 'muscles'],
    name: 'Dawn Vigour',
    description:
      'You woke hungry and restless as a child, with bright eyes and warm skin. Your keen sight helped you judge difficult movements, your dantian gathered Qi to build your reserves, and your growing muscles gave you the strength to repeat them.',
  },
  {
    strengths: ['eyes', 'dantian', 'digestion'],
    name: 'Amber Well',
    description:
      'The medicines of your infancy left warmth in your belly and a faint golden tint in your eyes. Your body retained their useful Qi with little discomfort, and your developing sight soon let you notice the haze that gathered around a fresh dose.',
  },
  {
    strengths: ['eyes', 'dantian', 'flesh'],
    name: 'Watchful Constitution',
    description:
      'You were a sturdy child who slept lightly and watched everything within reach. A broad dantian held the Qi you gathered, while clear sight and hardy flesh helped you keep your footing through the rough games that filled your earliest years.',
  },
  {
    strengths: ['eyes', 'muscles', 'digestion'],
    name: 'Keen Appetite',
    description:
      'You could spot a seed husk in your porridge and crush the harder grains between your fingers. The same appetite that fed your growing muscles made good use of medicinal foods, leaving you with sharp sight, strong hands, and a tolerant stomach.',
  },
  {
    strengths: ['eyes', 'muscles', 'flesh'],
    name: 'Hawk Frame',
    description:
      'You grew quickly into a sturdy child with keen eyes and heavy hands. Scrambling over stones and roots came easily: you could see where to place your feet, pull your weight upward, and bear the scrapes when a foothold broke.',
  },
  {
    strengths: ['eyes', 'digestion', 'flesh'],
    name: 'Clear Recovery',
    description:
      'A fever clouded your eyes during infancy, and bitter medicine stained your lips for weeks. As you recovered, your sight cleared and your body grew hardy, retaining an unusual tolerance for the remedies that had carried you through the illness.',
  },
  {
    strengths: ['meridians', 'dantian', 'muscles'],
    name: 'Driving Current',
    description:
      'Your meridians formed broad paths between your dantian and the muscles of your limbs. The Qi you gathered could pass readily into force, and your first attempts at circulation left your hands trembling with strength rather than strain.',
  },
  {
    strengths: ['meridians', 'dantian', 'digestion'],
    name: 'Refining Constitution',
    description:
      'Medicinal broth settled comfortably in your stomach from infancy. Its Qi gathered in your dantian and moved smoothly through your channels, giving you a constitution well suited to drawing useful strength from alchemy and directing it where it was needed.',
  },
  {
    strengths: ['meridians', 'dantian', 'flesh'],
    name: 'Walled Reservoir',
    description:
      'Your dantian and channels developed within unusually dense flesh. Qi gathered readily and circulated evenly, while your sturdy body bore the pressure, leaving you well suited to maintaining a reserve through the knocks and strains of early practice.',
  },
  {
    strengths: ['meridians', 'muscles', 'digestion'],
    name: 'Tempered Sinews',
    description:
      'The bitter tonics of your childhood fed strong muscles and settled cleanly into your channels. You learned to direct their Qi through your hands with little waste, while your body grew accustomed to the residue left by repeated doses.',
  },
  {
    strengths: ['meridians', 'muscles', 'flesh'],
    name: 'Bound Frame',
    description:
      'Dense muscles and tough flesh grew around a well-formed network of meridians. When you first pushed Qi through your limbs, your body held the strain and your hands remained steady, allowing you to put force exactly where you intended.',
  },
  {
    strengths: ['meridians', 'digestion', 'flesh'],
    name: 'Cleansed Blood',
    description:
      'A course of strong medicine brought you through a difficult infancy. Your body grew hardy around the channels it had washed, leaving you with resilient flesh, steady Qi control, and a lasting tolerance for the harsh remnants of alchemical treatment.',
  },
  {
    strengths: ['dantian', 'muscles', 'digestion'],
    name: 'Deep Hunger',
    description:
      'Your hunger often returned before the cooking pot had cooled. Food and medicinal broth fed your muscles while their Qi collected in a broad dantian, giving you a body that could draw strength from a meal and keep a useful reserve afterward.',
  },
  {
    strengths: ['dantian', 'muscles', 'flesh'],
    name: 'Stone Cradle',
    description:
      'You outgrew your swaddling cloths quickly, developing thick limbs and a strong pulse. A broad dantian kept pace with that sturdy frame, giving you ample room to gather Qi and a body capable of bearing the force you drew from it.',
  },
  {
    strengths: ['dantian', 'digestion', 'flesh'],
    name: 'Restored Constitution',
    description:
      "You spent much of your first winter wrapped in warm cloth beside bowls of cooling medicine. The illness passed, leaving hardy flesh and a broad dantian that retained the medicines' Qi, while your body continued to tolerate their bitter residue.",
  },
  {
    strengths: ['muscles', 'digestion', 'flesh'],
    name: 'Iron Appetite',
    description:
      'Even as a small child, you ate heavily and grew thick through the shoulders and limbs. Medicinal foods strengthened that hardy frame with little discomfort, leaving you able to endure rough treatment and put considerable force behind your hands.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles'],
    name: 'Restless Current',
    description:
      'You were a restless infant whose eyes followed every movement near the cradle. As you grew, Qi gathered easily and ran cleanly into strong limbs, though hard knocks and bitter remedies still demanded more care than your other gifts suggested.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'digestion'],
    name: 'Fine Constitution',
    description:
      'The first medicines you received spread warmth through a broad dantian and fine, orderly channels. Your eyes grew clear as your body learned to use each dose, giving you an aptitude for delicate Qi work while your physical frame developed more slowly.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'flesh'],
    name: 'Sealed Current',
    description:
      'Your dantian and meridians formed evenly inside hardy flesh, and Qi sharpened your eyes as you grew. You could gather and guide it with ease, though the strength of your muscles and your tolerance for medicines lagged behind that promising beginning.',
  },
  {
    strengths: ['eyes', 'meridians', 'muscles', 'digestion'],
    name: 'Quickening Blood',
    description:
      'A medicinal draught brought colour to your cheeks after a weak first cry. You grew sharp-eyed and strong, with channels that handled Qi cleanly and a body receptive to alchemy, though storing that Qi and enduring injury came less readily.',
  },
  {
    strengths: ['eyes', 'meridians', 'muscles', 'flesh'],
    name: 'Waking Frame',
    description:
      'You began reaching for moving objects early, with strong hands and skin that bruised slowly. Qi followed the movement through well-formed channels, giving you a capable physical frame even as your reserves and tolerance for medicines developed at a gentler pace.',
  },
  {
    strengths: ['eyes', 'meridians', 'digestion', 'flesh'],
    name: 'Mended Channels',
    description:
      'A long infant fever ended under a careful course of bitter draughts. Your sight cleared and your flesh grew hardy around smooth channels, leaving you receptive to medicine and precise with Qi, while muscular strength and a deep reserve required more work.',
  },
  {
    strengths: ['eyes', 'dantian', 'muscles', 'digestion'],
    name: 'Warm Marrow',
    description:
      'You were born warm to the touch and hungry almost constantly. Food and medicinal broth fed strong limbs and a broad dantian, while clear eyes helped you judge your movements. Fine Qi control and resistance to injury came more slowly.',
  },
  {
    strengths: ['eyes', 'dantian', 'muscles', 'flesh'],
    name: 'Vigorous Birth',
    description:
      'A strong cry and a stubborn grip marked your first hours. You grew into a hardy, sharp-eyed child with room to gather plenty of Qi, though guiding it delicately and tolerating strong medicines demanded more patience than physical exertion.',
  },
  {
    strengths: ['eyes', 'dantian', 'digestion', 'flesh'],
    name: 'Gentle Restoration',
    description:
      'The remedies of your infancy left you with clear eyes, hardy flesh, and a broad dantian that retained their warmth. Your body continued to make good use of medicine, while forceful movement and precise Qi control took longer to develop.',
  },
  {
    strengths: ['eyes', 'muscles', 'digestion', 'flesh'],
    name: 'Earthly Vigour',
    description:
      'You grew into a strong, sturdy child with clear eyes and a stomach that welcomed medicinal food. The physical benefits were plain in every climb and tumble, while gathering and directing Qi remained slower work than the promise of your body suggested.',
  },
  {
    strengths: ['meridians', 'dantian', 'muscles', 'digestion'],
    name: 'Flowing Vitality',
    description:
      'Medicinal broth fed a broad dantian and strong muscles throughout your early years. Its Qi passed smoothly through your channels, leaving you receptive to alchemy and capable of sustained force, though your sight and resistance to injury remained less remarkable.',
  },
  {
    strengths: ['meridians', 'dantian', 'muscles', 'flesh'],
    name: 'Whole Frame',
    description:
      'Your muscles, flesh, dantian, and channels grew steadily together from birth. You could gather Qi, guide it into movement, and bear the resulting strain, though fine visual detail and the harsh residue of medicine still gave you trouble.',
  },
  {
    strengths: ['meridians', 'dantian', 'digestion', 'flesh'],
    name: 'Even Circulation',
    description:
      'You survived a difficult first winter on warm medicinal broth. Its Qi settled into a broad dantian and smooth channels as your flesh grew hardy, leaving a receptive constitution whose muscular strength and visual acuity developed more modestly.',
  },
  {
    strengths: ['meridians', 'muscles', 'digestion', 'flesh'],
    name: 'Tempered Frame',
    description:
      'A strong pulse and tightly curled hands marked your infancy. Medicinal foods nourished tough flesh and dense muscle around well-formed channels, giving you a body suited to force and alchemy, while your sight and capacity to store Qi required greater effort.',
  },
  {
    strengths: ['dantian', 'muscles', 'digestion', 'flesh'],
    name: 'Abundant Constitution',
    description:
      'You were a hungry, heavy child who made good use of every bowl of medicinal broth. Your dantian, muscles, and flesh grew with that appetite, while fine sight and delicate Qi control remained harder won than the strength of your body.',
  },
  {
    strengths: ['meridians', 'dantian', 'muscles', 'digestion', 'flesh'],
    name: 'Clouded Pupils',
    description:
      'Your body developed strongly from birth, taking readily to food, medicine, and the gathering of Qi. Your eyes remained the weaker part of that constitution, leaving you to rely on careful practice when a task demanded fine visual detail.',
  },
  {
    strengths: ['eyes', 'dantian', 'muscles', 'digestion', 'flesh'],
    name: 'Narrow Passages',
    description:
      'You grew hardy and strong, with clear eyes and a broad dantian that retained the Qi of medicinal foods. Your narrower meridians struggled to carry that abundance with the same ease, making control the slowest part of an otherwise promising constitution.',
  },
  {
    strengths: ['eyes', 'meridians', 'muscles', 'digestion', 'flesh'],
    name: 'Shallow Basin',
    description:
      'Your clear eyes, sturdy frame, and receptive constitution made your early growth seem unusually fortunate. Yet the Qi you could guide so readily had little room to settle, leaving your dantian as the modest basin within an otherwise well-developed body.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'digestion', 'flesh'],
    name: 'Soft Sinews',
    description:
      'You were a healthy child with clear eyes and channels that carried Qi smoothly from a broad dantian. Medicines suited you and your flesh bore scrapes well, but your softer muscles made lifting and striking harder than your other gifts suggested.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles', 'flesh'],
    name: 'Bitter Aftertaste',
    description:
      'Your body grew strong and hardy, with clear sight and an easy command of the Qi you gathered. Strong medicines still left you sweating over a basin, making their lingering residue the persistent weakness in an otherwise well-developed constitution.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles', 'digestion'],
    name: 'Tender Vessel',
    description:
      'You grew sharp-eyed and strong, gathering Qi easily and making good use of medicinal foods. Your flesh remained tender beside those gifts, and the bruises left by ordinary falls taught you to protect the body that carried them.',
  },
  {
    strengths: ['eyes', 'meridians', 'dantian', 'muscles', 'digestion', 'flesh'],
    name: 'Even Birth',
    description:
      'You were born with a steady pulse, clear eyes, and a healthy appetite. Your body and channels developed together through childhood, giving you a balanced foundation that takes readily to physical exertion, Qi practice, and the use of medicines.',
  },
];
