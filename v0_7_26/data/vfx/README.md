# Combat VFX

VFX definitions declare their default `mappings` beside their artwork and delivery choices. Techniques, monsters and artefacts inherit those rules. Add a `vfx` field to content only for an override.

Resolution happens separately for each technique effect:

1. The effect's own `vfx` override.
2. An optional containing technique, buff or artefact override.
3. A matching complete type combination plus effect kind.
4. A single type plus effect kind.
5. The type default, using the combined default when available and otherwise mixing the constituent types.
6. The generic fallback.

An omitted `vfx` inherits. `vfx: []` disables that effect or containing release. A specific effect can override its containing release independently. Repeated effects sharing the same definition and recipient produce one release. Hostile and beneficial artwork remain separate.

Type combinations are unordered. `['blood', 'cloud']` matches `['cloud', 'blood']`. Three-school combinations work the same way. `origin` has its own mapping.

Neutral families refine `type: 'none'` through `noneType`. An optional `resources` selector refines a school using exact mechanical resource references from applied or consumed buffs, conditions, scaling, costs and requirements. Direct references on the current effect take priority over the rest of the technique. This distinguishes Thunder from Gale and Sunlight from Moonlight without adding per-technique bindings or interpreting technique titles. A resource branch's own default takes precedence over an unrefined school rule. Unknown neutral families inherit the untyped creature vocabulary. Unidentified artefact releases use the Qi family.

Equal selectors are replaced by the last registered definition, allowing mods to replace a default rule. Registration does not consume combat randomness.

The folders contain ordinary TypeScript data:

- `sprites/` defines sheets, their URLs, grids, common crops, pivots, and animation clocks.
- `materials/` defines travelling, beam, ground, and ribbon artwork. Projectile movement and default tails belong here.
- `actions/` contains one named release per file, including delivery, artwork, timing, dimensions, and strength scaling.
- `identities/` defines persistent sprite layers, silhouettes, body overlays, particles, and ribbons.
- `techniques/` groups compatible attack and support choices, an optional persistent identity, and their hierarchical mapping rules.
- `vfx.ts` exposes the built-in library to mods. Direct references work without registration.

## Combat audio

`TechniqueVfx.audio` supplies a `CombatSoundPalette` with separate `release`, `impact`, `support` and optional `restore` pools. An action's `audio` overrides its family. `audio: false` explicitly silences that action or family. Omission inherits the family, then the neutral fallback. Audio follows the same hierarchical VFX mappings, so ordinary techniques, creatures and artefacts need no individual sound bindings.

Palettes live in `src/data/audio/combat/`, one family per file. Clips declare an asset URL, volume, audible onset in seconds and an optional playback-rate range. `minStrength` declares a presentation-strength tier. Sampling selects the highest eligible tier and avoids immediately repeating a take within it. Common techniques use compact attack bodies, while stronger techniques use longer bodies from their own tier. `timing: 'emission'` aligns the attack to the caster's stroke. The default `'contact'` aligns it to the recipient. Do not play the same complete spell again at both points.

A clip's optional `tail: { file, delay }` references an independently edited decay. `delay` is measured from the start of its body recording. The shared layer planner preserves that relationship through playback-rate changes and skipped lead-in. Bodies and decays are both preloaded. They overlap through authored fades, without a hard splice. A mod can provide a body alone or add its own decay file. The planner selects one hostile palette from a combined action. Incidental self-healing or resource gain on an attack does not play another support sound. Pure restoration uses `restore`. The optional `proc` pool supplies short accents for secondary effects. Without an explicit proc accent, a secondary attack uses a quiet basic-tier cue from the corresponding pool. Every represented attack receives a cue. Represented actors with their own avatar retain normal action audio. Battle speed changes scheduling without accelerating recordings. Ground chains can add one quieter intermediate contact from the proc pool.

Audio is independent of visual quality. Active stance palettes are preloaded even when VFX are disabled. The SFX manager deduplicates pending decodes and queues Web Audio playback on the audio clock. Full technique recordings have no category cooldown, voice cap or voice stealing. Simultaneous casts all play. Contact accents also retain every scheduled hit. Repeated copies of the same recording share headroom according to their overlapping energy, without discarding voices or reducing sequential hits based on a flurry's total length. The mix measures each decoded source in short energy windows, cached once per buffer. Decay layers retain the original recording level. Density dynamically reduces decays only in response to other cues, including competing attack bodies, UI sounds and other decays, then releases smoothly as that activity ends. A cue's own body and decay do not duck each other. There is no fixed tail-volume reduction. Finisher cues receive foreground importance and briefly make space in competing bodies and decays. Gain envelopes interpolate smoothly, preserving their current value when a new event arrives. The output limiter is a final peak safeguard, not the source of mix hierarchy. UI debounce applies only to UI sounds. The planner aligns the recorded audible onset with emission or contact. When a recording has a prelude longer than the available lead time, its offset skips only the excess prelude, keeping immediate and accelerated casts synchronized. Avatar and artefact result queues do not duplicate action audio with generic buff, healing or critical-hit samples. `src/data/audio/combatMix.ts` contains these settings. There is no broadband combat compressor. `SfxPlaybackOptions.layer` selects body or decay behavior and `importance` supplies a value from zero to one. UI sounds bypass combat density control. Burst scheduling is coalesced into one microtask update, and known offline batches use `SfxMixer.batch`. Playback requires no animation-frame audio loop. UI sounds have a separate route. The SFX volume control applies to active voices as well as new ones. A cast is submitted through `playSfxSequence` as one cue. Each recording begins when its body is ready. Missing or slow decays do not block that body or other recordings. Body and decay retain a shared audio-clock origin. Visual cleanup does not cancel a committed combat cue, including contacts or decays that have not started yet. Provider disposal still stops every voice.

The main game's SFX manager uses `combatMix.duelGain` for foreground duel actions. Mass battles retain `combatMix.gain`, which reserves space for many simultaneous actors. This is an output-bus adjustment after density mixing, so recording edits, relative cue levels and UI volume are preserved. The user SFX and master settings still apply to both buses. Check duel audibility against the game's combat music, not just an isolated effects preview.

`combatMix.duelSpellGain` lifts the quieter spell bank by 6 dB in duels to balance it against legacy combat recordings. This fixed calibration applies equally to spell bodies and decays, before density mixing. Legacy hit, death and spawn cues retain their own catalogue levels. Death is balanced against ordinary spells rather than given another bank boost. The mass-battle demo uses its own bus level without the duel spell boost.

`combatMix.outputGain` reserves a small final margin after the limiter for transient overshoot. It applies uniformly to SFX, preserving the balance between spell, contact, death and UI cues.

Combat begins immediately without a loading gate. `combatPreloadPlan.ts` follows declared techniques, buffs, companions, artefacts, triggers and supplies through the existing mapping hierarchy. Opening assets receive priority in the background. Alternate stances, variants, later enemies, phases and inventory effects have separate workers, with bounded concurrency and a yield between jobs. A stalled opening asset cannot block controls or the later queue. Shared jobs are not queued twice. Prepared audio is retained for the encounter, including during long manual pauses. Its density envelopes are analysed during preparation. Image decoding and sprite registration also complete ahead of playback, and equivalent cloned definitions reuse the prepared registration.

Hostile releases also layer the original `Hit.ogg` at contact, including techniques that apply or consume enemy statuses without direct damage. `src/data/audio/combat/hit.ts` supplies its recording, onset, level and cadence settings. Volley payloads produce a short contact roll inside the existing impact/shatter envelope. Sprays continue their hit cadence while reaching the target. These accents represent the presentation, without adding gameplay hits. Their combined energy is balanced before the live density mix. Hit transients are scheduled 45 ms before visual contact, clamped to release for immediate actions. This offset uses real time and does not change recording pitch. Contact levels are independent of source size and the spell's secondary-effect reduction, so buff and summon hits retain audible contact. Scatter density still balances the combined contribution of repeated emitters. Support and explicitly silent actions do not add hit accents. No per-technique sound mapping is needed.

The contact layer uses `SfxPlaybackOptions.mixGroup` to keep its acoustic identity separate from the spell. Hits have no voice rejection or transient debounce. Every authored flurry contact plays at the contact level, while the live mixer reduces overlapping copies of the same recording to control their combined level. The original hit file is preloaded and retained by the SFX manager. `src/data/audio/combat/hit.ts` declares its level and timing. Give each release or impact recording its own mix group, with the same group on its body and decay. Different groups schedule independently, so a cold spell recording cannot delay a ready contact. Provider disposal still stops all voices. Optional `SfxPlaybackOptions.limit` remains available for callers that explicitly want to discard repetitive accents, but combat hits do not use it.

Contact accents also declare `contactAt`, measured from their playback start. The mixer compares the contact energy with its own sequence's spell energy and briefly makes room around that transient when necessary. This applies to masking bodies as well as decays, then releases smoothly. Already quiet spells keep their level, and another unit's spell is unaffected by this local adjustment. The sequence identity is separate from its recording groups. `combatMix.contact` contains the lead, hold, release and balance settings.

The user-licensed source library, provenance and reproducible export instructions are documented in [`SOURCES.md`](../../assets/soundEffect/combat/palettes/SOURCES.md). Keep the source record and measured onset with any new cut. The game's original combat recordings remain available.

Live density updates schedule interruptible linear gain segments. They preserve the sampled envelope while allowing a new cast to revise an active or future voice. Do not replace these with overlapping `setValueCurveAtTime` events, because Web Audio can retain a held curve's occupied interval and reject its replacement.

Generic Qi includes compact bolts and volleys, with beams weighted toward powerful releases. Gale uses its own painted wind projectile. Sun includes bolts, pressure cuts, ground eruptions and rays. Moon combines ground ruptures with rays and leech tethers. These choices are declared in the family action pools, so enemies and player techniques inherit the same vocabulary. New flight artwork and its source prompts are recorded in [`projectile-prompts.json`](../../assets/vfx/choreography/projectile-prompts.json).

The asset recipes can compose complementary excerpts from that library. Each component declares its recorded attack position, duration, fixed gain, frequency bands, fades and optional delay. These are baked into one body and decay pair during export, so richer school sounds do not add runtime voices. The component sources and exact edit frames are recorded in the manifest. Runtime mods can supply their own prepared recordings through the same palette interface.

Persistent layers can set `rotationSpeed` in radians per real-time second for continuously turning painted coronas or arrays. This is independent of their `sway`, `drift`, and sprite-frame loop. Keep the defining shape visible beyond the actor's silhouette. The built-in Sun, Moon, and eclipse manifestations use separate sprites and layer positions, so mixed stances retain distinguishable celestial bodies.

## Add a default mapping

Mappings are data on a `TechniqueVfx` definition. Register the definition through the usual mod API. The referenced pools below can be existing or custom art:

```ts
const blood = api.gameData.combatVfx.blood;

api.actions.addCombatVfx({
  ...blood,
  name: 'my-mod:blood-default',
  mappings: [{ type: 'blood' }],
});

api.actions.addCombatVfx({
  ...blood,
  name: 'my-mod:blood-damage',
  mappings: [{ type: 'blood', effect: 'damage' }],
});

api.actions.addCombatVfx({
  ...api.gameData.combatVfx['fusion-blood-cloud'],
  name: 'my-mod:blood-cloud-damage',
  mappings: [{ type: ['blood', 'cloud'], effect: 'damage' }],
});
```

All existing and newly added techniques with those types inherit the mapping. An `effect` selector can also be an array of effect kinds. To refine a resource branch, use a selector such as `{ type: 'cloud', resources: ['Thunder'], effect: 'damage' }`.

## Add custom art or an individual override

Create a small file next to related definitions. This complete example uses a mod asset. Game definitions use static asset imports.

```ts
import type { TechniqueVfx, VfxAction, VfxSprite } from 'afnm-types';

const azureRay: VfxSprite = {
  name: 'example:azure-ray',
  image: 'mod://assets/azure-ray.png',
  kind: 'beam',
  columns: 4,
  rows: 2,
  frames: 8,
  registerBeam: true,
  framesPerSecond: 5.5,
  clock: 'real',
};

const myImpactSprite: VfxSprite = {
  name: 'example:azure-contact',
  image: 'mod://assets/azure-contact.png',
  kind: 'burst',
  columns: 6,
  rows: 1,
  frames: 6,
};

const azureBeam: VfxAction = {
  name: 'example:azure-beam',
  delivery: 'beam',
  material: azureRay,
  impact: myImpactSprite,
  charge: 0.1,
  travel: 0.16,
  hold: 0.7,
  duration: 1.2,
  width: { base: 12, perStrength: 16 },
  impactSize: 80,
  count: 1,
};

const azureArts: TechniqueVfx = {
  name: 'example:azure-arts',
  attack: [azureBeam],
  support: [],
};

// Override one effect. Other effects in this technique continue to inherit.
myTechnique.effects[0].vfx = [azureArts];

// Or deliberately override the containing technique's presentation.
myTechnique.vfx = [azureArts];
```

Attack and support artwork are independent. A support action uses `delivery: 'support'` and a beneficial `impact` sheet. An empty support list means this definition provides no support release.

Use the normal mod API to add the technique. Registration exposes the definition and activates any declared mappings. Direct overrides also work without registration:

```ts
api.actions.addCombatVfx(azureArts);
api.actions.addTechnique(myTechnique);

const sunlight = api.gameData.combatVfx.sun;
```

`mod://` paths use the existing mod asset loader, which prefixes the loaded mod folder. No renderer edit, name-matching rule, Vite glob, or central ID union is needed for a new effect.

## Configure playback

Times are authored seconds, multiplied by the combat presentation speed. Coordinates and sizes use a character height of 90 units. Numeric fields accept a number or `{ base, perStrength }`. Visual strength runs from zero to one and is derived from the technique's potency, costs, and finisher status without changing combat calculations.

`size` controls the local burst or support envelope, travelling sweep width, ground/field height, and binding envelope. `width` controls beam and spray thickness. `impactSize` independently overrides a ranged contact burst, otherwise the release uses `size`. Projectile dimensions remain on the material's movement. A sweep or ground release never replaces these authored dimensions with a strength-based renderer constant. Built-in local releases generally use 30–60 units, with larger finishers reaching about 90. These are content defaults, not limits on mod definitions.

The duel screen fits local impacts and support to half the caster's avatar box. Projectile flight uses a separate reference at 65% of the larger combatant's box, so a small summon can emit readable petals, blades, and needles without enlarging its impact. The supplied `VfxCast.projectileScale` affects flight art, spread, and tails only. It defaults to one for other scenes. Ground paths retain separate caster and recipient foot offsets. Persistent stance identities use the visible idle silhouette instead. The untyped fallback contains physical ground paths and impacts. Elemental attacks require a matching type/neutral family or an explicit override, so a plain puppet strike cannot randomly acquire fire or gravity artwork.

Every effect on another recipient must visibly connect its source to that recipient. Beams, projectiles, sweeping cuts, lightning, tethers, sprays, and ground paths are all valid. `contact` and plain `support` releases are self effects only. Attack registration and sampling reject them. Direct rendering also rejects them when the recipient is another actor. `VfxCast.recipient` identifies `self` or `other` explicitly when actors can overlap. Omitted identity is inferred from the supplied coordinates. A self effect can play its local impact without a connection.

Ground fields grow along a path from the caster before forming around their recipients. Drains first send their payload or extend their tether outward, then return the drained motes after contact. Connection artwork always uses a suitable material definition. A stationary impact sheet is never flown across the scene to fill a missing connection.

Supported deliveries are `contact`, `beam`, `lightning`, `ground-chain`, `spray`, `arc-volley`, `rain`, `orbit-dive`, `converge`, `drain`, `sweep`, `binding`, `field`, and `support`. These are reusable rendering behaviours. A material's `movement` controls acceleration, spread, flutter, rotation, size, fragments, and tail width. Its optional `trail` references another sprite definition directly.

`VfxCast.projectileDensity` reduces airborne payload and fragment counts after material and quality minimums are applied. It defaults to one and retains at least one payload. Scatter buff emitters use 0.2 because each visible stack fires separately. Projectile dimensions, flight timing, and local impact sizes stay unchanged.

Attack choices can set `strength`, `weight`, and `purpose`. Sampling is deterministic for a technique and favours nearby strength. Purposes are `damage`, `control`, `leech`, and `multiple`, selected from actual effects. Giving a definition one attack choice selects that exact effect. Multiple VFX definitions mix their releases and contribute proportionally to the active stance's persistent appearance.

Purpose-specific choices take priority when their effects match. Otherwise selection uses unlabelled choices, so ordinary damage does not randomly borrow a leech or control release. Leech includes damage paired with Health, Barrier, temporary Health, or droplet restoration.

Delivery contracts are checked when a definition is registered and before its art loads. Projectiles require `projectile` materials, beams and bindings require `beam` materials, ground chains and fields require `ground` materials, and lightning also requires its `lightning` configuration. Drains require a payload or tether. The test suite checks every action file and inline library action, including definitions used only by the battle demo. A burst sheet belongs at contact. A sheet showing a wound opening or a cloud forming in place must not be assigned travelling motion. Metadata checks complement visual review of the actual artwork and playback.

Sprite grids are row-major. `content` and `pivot` use source-cell pixels and remain fixed across frames. Omit `content` to measure one common crop automatically. `core` registers a beam's painted thickness. `registerBeam` measures and aligns beam cores while preserving their opacity through frame transitions. `alignFrames` aligns changing masses such as overhead clouds. `frameDurations` and `blendDuration` on an identity layer allow uneven holds with a smooth loop seam.

Vite automatically bakes built-in sprite crops, beam cores, cloud alignment and portrait bounds through `scripts/vfx/bake-combat-bounds.mjs`. Changing an image or its grid/alignment settings recalculates its metadata during development and builds. No generated files or manual baking command are required. Runtime pixel analysis is a fallback for mod images and configurations without matching baked metadata.

Keep definitions as plain data. They can be cloned and saved with game content. Supply custom art and configure the existing delivery behaviours without embedding drawing callbacks in techniques.
