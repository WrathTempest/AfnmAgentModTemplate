// Flags set by location/event discovery steps, centralised here so that both
// the location that sets them and the rumour boards that read them can import
// from a leaf module without creating circular imports between location files.

// Ancestral Barrows (bodyForging)
export const ancestralSarcophagusBound = 'ancestralSarcophagusBound';
export const ancestralAltarFound = 'ancestralAltarFound';

// Lingyu Moor (bodyForging)
export const spiritboundGarbDiscovered = 'spiritboundGarbDiscovered';

// Shanlu Foothills (qiCondensation)
export const tidalCauldronDiscovered = 'tidalCauldronDiscovered';

// Bone Pile (qiCondensation)
export const fallenSoulflameRetrieved = 'fallenSoulflameRetrieved';
export const bonePileAltarUnlocked = 'bonePileAltarUnlocked';

// Fourth Mountain (sect)
export const foundersMarkBeaten = 'foundersMarkBeaten';

// Second Mountain (sect)
export const secondMountainAltarUnlocked = 'secondMountainAltarUnlocked';

// Burning Core (coreFormation)
export const burningCoreUnlocked = 'burningCoreUnlocked';

// Wastes altar ruins (coreFormation)
export const buzzingRuinsAltarUnlocked = 'buzzingRuinsAltarUnlocked';
export const qiPoolRuinsAltarUnlocked = 'qiPoolRuinsAltarUnlocked';
export const beastRuinsAltarUnlocked = 'beastRuinsAltarUnlocked';
export const azuriteRuinAltarUnlocked = 'azuriteRuinAltarUnlocked';

// Bifang Crane Corpse (meridianOpening) - Calamity Shard artefact discovery
export const calamityShardDiscovered = 'calamityShardDiscovered';

// The Ascent (meridianOpening) - Martyred Zeal Talisman discovery
export const martyredZealTalismanFound = 'martyredZealTalismanFound';
export const syntheticZealFound = 'syntheticZealFound';

// Set when the Compression Altar house room is constructed, so rumours about
// the altar contract stay 'Found' even after the consumable blueprint is used.
export const compressionAltarBuilt = 'compressionAltarBuilt';

export const yichanCoreLeftAlone = 'yichanCoreLeftAlone';
export const yichanCoreTaken = 'yichanCoreTaken';
export const yichanGivenToMo = 'yichanGivenToMo';
