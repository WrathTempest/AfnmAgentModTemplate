# Battle arts

The catalogue exports `battleArts` and `battleArtMap`. `battleBuffs.ts` lists all buff definitions and exports `battleBuffMap`. `battleStackingBuffs` is a filtered view of that same list. These catalogues import individual definitions. Each art is authored in its own file, and each school gathers its arts into a list.

Each school resource lives in `<school>/<resource>/<resource>.ts`, beside its Martials. Its Specials live in `<school>/<resource>/specials/`. For example, `fist/warCadence/warCadence.ts` defines War Cadence, `fist/warCadence/advancingPalm.ts` builds it, and `fist/warCadence/specials/guardBreakingFist.ts` spends it. Finishers live in `<school>/finisher/`. Cultivator Utility and Lifesaving techniques are shared across all schools and live only in `none/utility/` and `none/lifesaving/`. School-specific Utility and Lifesaving techniques are currently removed. Monster and creation actions remain separate.

Reusable buffs have named files under `<school>/sharedBuffs/`, such as `blood/sharedBuffs/bloodforgedStrength.ts`. Separate timed buffs live under `<school>/buffs/`, with one definition per file. A buff used only by its containing art can stay beside that art's definition. Do not bundle definitions into school-level `resources.ts` or `statuses.ts` files.

Definitions use explicit Scaling objects. `{ value: 1, stat: undefined }` grants one flat stack, and `{ value: 0.75, stat: 'power' }` scales with Power. Grant resources and timed buffs with `createBuff` and an imported `buff` object. Payments and other resource references use the imported resource's `.name`. There are no authoring helpers.

Resources, buffs and debuffs share one `BattleBuff` type. Identity and presentation come first, followed by stacks and lifetime, passive stats, effects and their targets, then initial state. `canStack` accumulates stacks on reapplication. Otherwise, reapplication refreshes one stack from that caster. `duration` uses Scaling and is optional. Costs name the buff stacks to spend, without a separate spendability flag. `consumeBuff` removes stacks by imported `buff.name`, or uses `buff: 'self'` inside that buff's effects. Hit-limited protection consumes stacks through triggered effects. Cleansing removes hostile buff stacks, including stacked debuffs.

`stats` is a partial map from `BattleStat` to `Scaling`, such as `stats: { damageBoost: { value: 2, stat: undefined, scaling: 'stacks' } }`. Every entry affects only the unit holding that buff. For a stacking buff, `stacks` means that holder's actual stack count. Temporary buffs capture their applying source's attribute values, and conditional amounts use `Scaling.eqn`.

Edge Directives and Puppet Writs are resources spent by Weapon Specials, without passive stat or healing loops. Solar Crown grants 1% Damage per stack, capped at 15%, and Lunar Shroud grants 1% Action Speed per stack, capped at 15%. Sunweaving Ray inflicts 2 Sunbrand stacks. Each stack deals 0.025 Power damage every second for 6s, up to 20 stacks. Shared burns retain each contributor's captured Power and damage attribution. Nightweaving Ray inflicts Moonseal, reducing damage dealt by 3% per stack for 4s, up to 5 stacks. Each branch builds and spends only its own resource. Grave Mulch is a resource for fungal Specials and has no passive healing effect.

Cloud cultivators build personal Storm Mantles. Martials grant 1 Storm Canopy or Hoarfrost, and Specials spend 5 stacks to add 1 permanent Storm Mantle before attacking. Storm Canopy grants 1% Damage per held stack, up to 20%, and Hoarfrost grants 1% Action Speed per held stack, up to 20%. Storm Mantle grants its holder 2% Damage per stack. Chain Lightning gains additional jumps, Lightning Orb gains damage, and frost effect durations increase with the caster's mantle. Animated wind and electricity or frost coil around each cultivator. There is no side-wide cloud or moving storm field.

Health sacrifice is a `damageSelf` effect, matching techniques. For example, `{ kind: 'damageSelf', amount: { value: 0.02, stat: 'maxhp' }, damageType: 'true' }` loses 2% of maximum Health when that effect resolves. It implicitly targets the acting unit. True Damage bypasses Barrier and damage reduction. Self damage can be lethal and triggers self-harm responses and Lifesaving arts. It does not grant hostile-damage Finisher Qi. There is no Health payment field or affordability check.

Resource stacks can remain uncapped while their passive benefits use `Scaling.max`. Blood uses this for Vital Reserve recovery, Crimson Burden health transfer and Bloodforged Strength damage. Each grows by a constant amount per stack until its benefit cap. Custom effect tooltips can use `{heal.amount.percent}` for the authored percentage per stack and `{heal.amount.max.percent}` for its cap.

An art's `name` matches its file and is its normal player-facing name. Reserve `displayName` for an intentional presentation override. Temporary bonuses are named buff definitions with `stats`, rather than separate stat-effect kinds.

The six main schools have two Martial branches each. Inscription (internal school ID `enlightenment`), Fate and Illusion have three Martials each, with two Specials per Martial. The catalogue also covers the shared Neutral pool, generic monster arts and creation actions. Generic monsters can use `primarySchool: 'none'`. `monsterArts` and `monsterLoadouts` provide reusable enemy Martials, Specials and Finishers, with Utility and Lifesaving slots drawn from `noneArts`. `creationArts` are actions for the units in `battleCreations`, rather than learnable resource builders.

Ranges are authored as `touch`, `close` or `far`, displayed as Melee, Close and Far. Self targeting is displayed as Self. Geometry is resolved inside the engine. Do not author numeric radii or range values. Times are seconds. Damage and restoration use the existing `Scaling` type, with `stat: 'power'` for Power coefficients. Buff stat modifiers add directly to the percentages for `damageBoost`, `damageReduction` and `actionSpeed`. They add flat amounts to `power` and `maxbarrier`. Action Speed scales movement, casting and recovery together, including martial attack frequency.

## Six main schools

Specials are equipment choices for automatic combat. Each pair needs a different purpose, rather than a small difference in damage efficiency. All damage and restoration coefficients below multiply the caster's Power, unless a creation is acting independently.

Fist divides into an offensive brawler and a defensive protector. Advancing Palm deals 0.35 damage and restores 0.1 self-Barrier, while each War Cadence stack grants 2% Action Speed, up to 20% at 10 stacks. War Cadence breaks enemy protection and gathers enemies for area damage. Meridian-sealing Palm deals 0.12 damage and restores 0.3 self-Barrier. Golden Marrow focuses on retaliation and protecting allies.

| Branch | First Special | Second Special |
| --- | --- | --- |
| Fist, War Cadence | Guard-breaking Fist: 2 stacks, 1.4 disruption damage and 25% Vulnerability for 4s against the Melee enemy with the most Barrier | Gathering Palm: 5 stacks, pull all Close enemies into Melee, deal 1.2 damage to each, and stun them for 0.5s |
| Fist, Golden Marrow | Golden Reprisal: 4 stacks, 1.6 self-Barrier and 4s of 0.2-damage melee retaliation after direct hits | Guardian's Oath: 4 stacks, 1.4 Barrier and 50% damage reduction for 4s for the weakest Far ally below 70% Health |
| Blossom, Bloom Sap | Full Bloom: 3 stacks, 2 healing and cleanse 2 for an ally below 70% Health | Seedbed: 6 stacks, 0.5s stun around an ally and 0.4 area healing each second for 4s |
| Blossom, Grave Mulch | Blight Colony: 3 stacks, grow an area-damage Blight Fungus near the selected enemy | Deathbloom Colony: 4 stacks, grow a stationary Deathbloom Fungus near the most injured friendly unit, intercepting 50% of damage for its weakest Close ally and bursting on defeat |
| Weapon, Edge Directives | Whirling Array: 4 stacks, command up to three owned Flying Swords to each deal 0.4 damage to Close enemies around themselves, keeping the swords alive | Sword Convergence: 5 stacks, combine three Flying Swords into one Great Sword whose cleave pulls nearby enemies toward itself, maximum two Great Swords |
| Weapon, Puppet Writs | Furnace Command: 4 stacks, restore 0.8 Health and 0.5 Barrier to the owned puppet and grant 25% damage reduction for 4s | Bastion Command: 5 stacks, command the puppet to deal 0.9 damage and stun Close enemies for 0.5s |
| Cloud, Storm Canopy | Chain Lightning: 5 stacks, 1 Storm Mantle, 1.8 initial damage, mantle + 1 jumps with 20% damage loss per jump | Lightning Orb: 5 stacks, 1 Storm Mantle, stationary Close area, 0.15 Power damage every 0.5s for 4s, +4% per mantle stack |
| Cloud, Hoarfrost | Glacial Crush: 5 stacks, 1 Storm Mantle, 1.4 damage and inflict 3 Glacial Crush stacks plus 1 per Storm Mantle. Each stack reduces Action Speed by 5%, up to 60%. All casters share one stack pool, losing 1 stack every 3s | Snap Freeze: 5 stacks, 1 Storm Mantle, 1 area damage, 6 Frostbite stacks and a 0.6s stun, +0.1s per Storm Mantle stack |
| Celestial, Lunar Shroud | Nightfall: 5 stacks, inflict Lunar Weight on enemies within Close range of the selected Far enemy, reducing Action Speed by 30% for 6s | Moon Mirror: 4 stacks, grant 1.5 Barrier to the lowest-health ally. For 4s while Barrier remains, each absorbed direct hit returns a 0.3-damage crescent to its attacker |
| Celestial, Solar Crown | Solar Lance: 4 stacks, pierce enemies in a Far line for 1.4 damage and inflict 3 Sunbrand | Supernova: 6 stacks, consume each enemy's Sunbrand within Close range of the selected enemy, dealing 0.55 damage plus 0.1 per stack consumed |

Blood retains its sacrifice and recovery branches. Blood never uses lifesteal or healing based on damage dealt. Purging Lance strips enemy buffs in an area, while Blood Frenzy focuses one enemy and builds persistent Action Speed. Crimson Burden instead supports allies through sacrifice, group healing or an ally empowerment.

Weapon's sword Martial raises one Flying Sword per attack, up to eight creations in its flying-blade family. Each small sword has 0.4 Health and 0.045 Power, moves independently and yields to cultivators and puppets. Small swords are excluded from individual enemy targeting but remain vulnerable to area damage. Enemies can walk through their positions, pushing them aside instead of being displaced. Killing the owner dismisses its swords. Great Swords consume three small swords, have 2.5 Health and 0.35 Power, and every 1.5s pull Close enemies toward themselves and cleave them. This groups enemies for the Flying Swords' Whirling Array attacks. Great Swords can be targeted individually. Guiding Sword itself deals 0.12 damage and grants one Edge Directives stack. Dominion of Steel raises three small swords, commands every owned sword within Far reach of an enemy to deliver four 0.2-damage volleys, and grants the swords 80% Action Speed for 4s. The eight-sword family limit stays in force.

Hammer Order deals 0.1 damage, grants one Puppet Writs stack and maintains one Frontline Puppet beside its cultivator, using the Azurite Puppet art. Each cultivator has a single puppet slot. The puppet pursues enemies independently and receives ordinary allied heals and buffs. It has 3.5 Health, 1 Barrier capacity and 0.08 Power. Furnace Command repairs and reinforces it, while Bastion Command makes it damage and stun Close enemies. Adamant Shell grants the puppet 3 maximum Health and 2 Barrier capacity, then restores 3 Health and 3 Barrier. For 8s, it gains 35% damage reduction, intercepts 55% of damage to Close allies up to a 10-Power budget, and releases a 0.6-damage Close shockwave after each Martial. It does not create additional puppets. A destroyed puppet can be rebuilt by the Martial beside its cultivator after a 5s delay.

## Inscription, Fate and Illusion

Each school has three Martial paths with two Specials per path. Every Martial attacks and builds its path's resource. Specials work with their own Martial without requiring another Special.

Inscription invests Martial resources into permanent, stacking spells on friendly units. Etching Stroke generates Cinnabar Ink, Warding Stroke generates Jade Ink on its caster while protecting an ally, and Guiding Stroke generates Gold Ink while briefly accelerating an ally. Each resource has a small passive benefit while held. Specials spend the caster's Ink and add inscription stacks to random allies within Far range. Inscriptions never expire or consume themselves, and reapplication preserves periodic timing and every-N-Martial progress. They stop functioning when their bearer dies, but remain functional after their writer dies.

- Cinnabar purchases Volley Inscription (one extra glyph per stack every third Martial) or Rupture Inscription (periodic area disruption damage).
- Jade purchases Warding Inscription (periodic personal Barrier) or Mending Inscription (periodic healing of the weakest nearby friendly unit).
- Gold purchases Empowerment Inscription (periodically empowers the next attack, heal or Barrier restoration) or Flourishing Inscription (extra stacks of the bearer's own Martial resource every third Martial).

Attributed effects use each writer's captured Power and contributed stacks. Trigger counters belong to the bearer and are shared across writers. Ink determines the cultivator's path ornament, while the buff's inscription metadata selects an existing combat inscription icon. Icons use combat's shared orbit motion and rotate as they pass behind and in front of any bearer.

Fate keeps its three resources on the caster, separately from enemy curses. Each resource holds up to ten stacks and provides a small passive bonus while held. Omen Needle generates Foreboding, which increases damage. Reckoning Brand spends it on a two-second curse that accumulates a percentage of incoming damage before detonating. Tormenting Omen instead ticks for four seconds, adding a percentage of the victim's outgoing damage since the preceding tick and then clearing that counter. Both curses have a base damage component and Power-scaled bonus limits. Their counters are per application and continue independently of later resource spending.

Fate Stitch generates Fate Threads, which provide damage reduction. Its attack briefly links an enemy to the ally with the lowest Health percentage, redirecting some incoming damage onto the enemy. Scapegoat establishes a stronger, longer link. A weaker link cannot overwrite an active stronger link, and redirection is bounded by its budget and the enemy's remaining capacity. Cross-side links do not require the enemy to stand next to the protected ally. Redirected damage cannot redirect again, and both offensive and protective credit belong to the Fate cultivator. Borrowed Life selects a healthy enemy and an injured ally, moving actual Health between them until their Health percentages match or its Power budget is spent. It conserves Health, leaves Barrier alone, and refuses pairings that would harm the ally.

Hex Needle generates Malice, which increases Action Speed, and inflicts Misfortune. Every Misfortune stack provides both Weakness and Vulnerability, and one stack decays every three seconds. Reapplication preserves the next decay time. Spreading Misfortune copies the selected enemy's regular and Dire Misfortune stacks to other Close enemies without consuming the originals or multiplying stacks already present. Dire Omen inflicts four stacks of Dire Misfortune, whose two penalties are stronger and decay in the same way. Neither Special spends a debuff as its resource.

Illusion's Facet Echoes branch maintains a basic attacking Mirror Image, can raise more images or shatter them for area damage. Veil Folds grants limited dodges or a guardian reflection. Resonant Prism improves an ally's next effect or copies an ally's appearance and Martial at half Power. Reflections withstand at most two damaging hits, can die sooner to a large hit, yield to ordinary units and cannot receive allied buffs or healing. Copied Martials cannot summon further units. Reflections display durability pips and shatter on defeat.

## Main-school Finishers

All twelve Finishers use the shared 100 Qi payment and 45s cooldown, without spending Martial resources. Their temporary effects and summoned actions retain Finisher charge exclusions.

| School | Offensive or first branch | Support or second branch |
| --- | --- | --- |
| Blood | Crimson Apotheosis sacrifices 15% maximum Health, grants 40% Damage and 35% Action Speed for 8s, then strikes for 3 Power before its new Damage bonus. | Scarlet Citadel sacrifices 15% maximum Health, grants Far allies 2 Power Barrier and 25% Damage for 8s. |
| Fist | Golden Beast Descent leaps to a Far enemy, gains 1.5 Power Barrier, lands five 0.8-Power strikes 0.16s apart, then releases a 2-Power Close shockwave. | Golden Guardian gains 4 Power Barrier and 45% damage reduction for 6s. It intercepts 65% of Close allies' damage up to 10 Power and returns 35% of actual damage suffered from direct hits to the attacker. |
| Blossom | Returning Spring restores 2 Power Health and cleanses 5 afflictions from Far allies, then restores 0.35 Power each second for 6s. Excess healing becomes Barrier. | Spreading Host raises one Blight Fungus within the existing shared limit. For 8s, owned fungi gain 60% Damage and Healing and 30% damage reduction, and immediately use their own Martial each second. Their normal actions continue. |
| Weapon | Dominion of Steel fills part of the sword army, issues four volleys from every sword and accelerates their own attacks. | Adamant Shell turns the existing puppet into a temporary fortress that guards nearby allies and releases attack shockwaves. It never makes another puppet. |
| Cloud | Thunderhead grants 3 Storm Mantles and strikes up to 3 Far enemies with 0.45-Power lightning waves 0.35s apart. The wave count is 3 plus the caster's Storm Mantle count after the grant. | Whiteout grants 3 Storm Mantles, inflicts 8 Frostbite and stuns a Close enemy group for 1.2s plus 0.1s per Mantle. After 1.2s, it consumes each enemy's Frostbite for 2 Power damage plus 0.18 Power per consumed stack. |
| Celestial | Daystar Ascension strikes for 1.5 Power, then for 8s each Martial fires an additional piercing 0.55-Power beam that inflicts 4 Sunbrand. | Eclipse Dominion strips 2 beneficial stacks from Far enemies and inflicts Eclipsed for 6s. Eclipsed grants 40% Weakness and makes damage dealt by that enemy grant its victim Barrier equal to 50% of the realized damage. |

`command` gives an owned creation an immediate extra Martial using its own targeting and Power, without resetting its normal cooldown or changing its role. `overhealBarrier` converts only the unused portion of a heal into available Barrier capacity. The `damageDealt` trigger receives realized damage, and `victim` targeting selects the actual recipient of that hit.

## Neutral enemies

Raking Claw deals 0.45 Power damage and builds one personal Feral Drive. Each stack grants 2% Action Speed, up to 20%. Savage Cleave spends four stacks for a 2.2-Power Close cone. Hardened Hide spends five stacks for 1.1 Power Barrier and 30% damage reduction for 4s.

Barb Spit deals 0.35 Power damage and inflicts one Quarry Scent on its prey. Barb techniques prefer the enemy with the most Quarry Scent, rather than unrelated resource stacks. Each stack grants 2% Vulnerability, up to 20%. Hunters share and spend the prey's stack pool. Piercing Barb spends four for a 2.4-Power disruption shot. Venom Burst spends five to deal 0.4 Power damage in a Close area and inflict venom that deals 0.3 Power each second for 6s. Both resources persist without a stack cap. Specials have no additional cooldown or duplicate requirement.

Stampeding Ruin tramples a Far line for 1.5 Power, charges the backline, then deals 3 Power damage around its destination and knocks enemies back. Hunting Cry marks the enemy with the most Quarry Scent, inflicts 35% Vulnerability for 8s, and grants the caster and Close allies 35% Action Speed for 8s. Both use the shared Finisher Qi cost and cooldown.

Claw hunters use Soaring Leap and Desperate Evasion. Hide guardians use Guarding Breath and Last Breath. Barb hunters use Retreating Step and Desperate Evasion. Venom broods use Guarding Breath and Final Detonation. Enemy-specific Utility and Lifesaving arts have been removed.

These are authored starting values. Engine tests verify the mechanics and targeting. They do not establish win-rate parity between loadouts.

Run `node scripts/balance/weaponSchoolMatchups.mjs` for reproducible Weapon comparisons. It fields equal-realm teams of four with Martial and Special slots, covers all four opposing combinations in each of the other eight schools, and swaps sides in tight and spread formations. Seed 42 gives the balanced Weapon team 16 wins in 32 battles after the damage and puppet Health reductions, compared with 23 before. The sword-heavy team wins 14 of 32 and the defensive team wins 11 of 32. Filter with `--profile=Balanced` or `--school=fist`, and use `--seed=1337` to change the seed. Results are written to `.tmp/weapon-school-matchups.json`.

Conditions use the same expression syntax as existing techniques. Unit attributes are available directly, with recipient attributes under `target.*`. `distance` is the distance to the selected target. `target.castRemaining` is the remaining preparation time in seconds. Finisher charging exposes the actual qualifying event quantity as `amount`. Lifesaving conditions require a living unit below 30% Health.

Stun effects use `kind: 'stun'` and a `duration`. They cancel casting and prevent actions and movement until the stun expires.

Target selection belongs in the art's `targetting` block. Individual groups define `target`, `range` and `count`, with optional `selection` and `condition`. Self targeting is simply `{ target: 'self' }`, without range, count or selection. `ally` excludes the caster, while `selfOrAlly` allows the caster or an ally. Effects without a `targetting` reference share the root recipients. Recipient filters belong in their targeting group. Activation conditions belong on the art.

Use `type: 'all'` for every matching unit on the battlefield. It has no range, count, selection or center. For example, `{ target: 'selfOrAlly', type: 'all', school: 'cloud' }` selects friendly Cloud units at any distance.

Selection defaults to `'closest'`. Other direct choices are `'furthest'`, `'random'`, `'backline'`, `'preparing'` and `'marked'`. Marked selection prefers the unit chosen by an explicit `markTarget` effect, falling back to the closest eligible recipient. Use `{ lowest: 'healthPercent' }` or `{ highest: 'power' }` to compare attributes. Supported metrics cover current, maximum, missing and percentage Health or Barrier, Power, current or percentage Finisher Qi, total resource stacks and movement speed. Compare a specific resource with `{ highest: { resource: crimsonBurden.name } }`. Equal values prefer the closest recipient, then its stable unit ID. Filter a group with an imported `creation` object or a `school`, rather than authored unit flags.

An effect can always use `targetting: 'self'` without declaring a named group. This reserved group targets the acting unit. In an autonomous buff or resource effect, that is its holder. Additional groups live in `targetting.named`. An effect references one with `targetting: 'woundedAllies'`. Each group is selected once when casting begins, so effects using it retain the same recipients even if an earlier effect changes their Health ranking. Delayed effects and snapshot replay retain these selections. Defeated recipients are skipped, and explicit reacquisition updates the root group.

```ts
targetting: {
  target: 'enemy',
  range: 'far',
  count: 1,
  selection: 'closest',
  named: {
    woundedAllies: {
      target: 'ally',
      range: 'close',
      count: 2,
      selection: { lowest: 'healthPercent' },
    },
  },
},
effects: [
  { kind: 'damage', amount: { value: 1, stat: 'power' } },
  {
    kind: 'heal',
    targetting: 'woundedAllies',
    amount: { value: 0.5, stat: 'power' },
  },
],
```

Every art requires `targetting`. Effects reference a named group instead of repeating target, range, shape or selection fields. Fields define their own targeting for their tick effects. Resource ownership is derived from grants and costs. Costs commit once before effects, and school resources are paid from their declared holder.

## Effect evaluation

`consumed` is the actual payment captured at commitment. It remains available to every effect of that release, including repeated hits and status initial state. `finalEffects` run once after the last successful hit of a repeated damage effect. Reacquisition changes the recipient of remaining hits without repeating costs or restarting the hit budget.

`consumeSummon` selects owned creations and commits only if its `minimum` count survives until release. Its nested effects resolve once at each consumed creation's position. An optional `replacement` creates one unit near the group's center after the originals are removed. This supports sword explosions and three-to-one fusion without touching another cultivator's creations.

Cloud specials spend 5 personal resource stacks and grant 1 permanent **Storm Mantle** stack to the caster before resolving their attacks. Storm Mantle grants 2% Damage per stack. No storm is shared across the side. Chain Lightning gains one additional jump per mantle stack. Lightning Orb stays at its landing position for 4 seconds and damages current occupants every 0.5 seconds.

A damage effect can define `chain` with `jumps`, `damageMultiplier`, `interval` and a named `targetting` group. After the initial hit, the engine selects each jump around the previous victim. With `tracking: 'reacquire'`, only that victim is excluded, allowing the chain to bounce between two enemies. Other tracking modes exclude every unit already visited. The jump budget is fixed when the effect starts, damage compounds by `damageMultiplier` on each jump, and the chain stops if no eligible target remains. Costs and self buffs run once. Each hop records its own source position for VFX.

Recipient conditions filter candidates before selection. An optional secondary with no eligible recipient does not block the rest of the release. Self-targeted arts require no range check or movement.

Shapes use `type: 'circle'`, `'cone'` or `'line'`. A shape has `target`, categorical `range` and `center`. Circles affect every eligible unit within reach and do not take an individual `count` or `selection`. Cones also define their opening `angle`, and lines define a categorical `width`. `center: 'self'` centers a shape on the caster. `'source'` uses the current originating unit or field. `'target'` releases one distinct shape around each root target. Overlapping bursts can hit a unit more than once. Each recipient receives the authored `amount` from each burst.

```ts
targetting: {
  target: 'enemy',
  range: 'far',
  count: 3,
  selection: 'random',
  named: {
    explosions: {
      target: 'enemy',
      type: 'circle',
      center: 'target',
      range: 'close',
    },
  },
},
effects: [
  { kind: 'damage', targetting: 'explosions', amount: { value: 1, stat: 'power' } },
],
```

Fields own a `targetting` block defining their occupants and categorical shape. Field areas are centered on the field automatically, so they omit `center`. The art's root recipients determine placement, or `placement` names another group from the enclosing targeting block. Tick effects inherit the field's root occupants or reference groups in the field's own `targetting.named`. Occupants are selected again each tick, so entering or leaving a field changes who it affects. A placed field stays at its release position unless it explicitly follows or tracks a unit.

Fields tick first after their interval, expose a one-based `tick`, and never tick beyond their duration. `growth` changes their size. Independent `tracking` defines the target side, selection and movement speed for a moving field. `evaluateEachTick` reads current caster resources. The source identity and paid quantities remain fixed. Autonomous buffs, resources and creations can define their own `targetting` block, so their effects remain independent of the applying art.

`origin: 'selectedSummon'` releases from the owned units selected by the root group. `origin: { owned: creation.family }` releases from every living creation in that family, including creations summoned earlier in the same release. The family is resolved on first use. `shareAmount` divides each origin's per-recipient amount by the number of origins.

`recipients` is the number of recipients in the current burst. Armed area effects can use it in initial-state Scaling to share a fixed damage budget across a larger group.

## Statuses and events

`battleBuffs` includes timed effects, armed curses, deferred responses and school resource buffs. A buff's name exposes its current stack count on its holder. Numeric state defaults to zero. `setState.status` writes an applied buff instance's state, while omitting `resource` and `status` writes unit state.

Status effects originate at their holder. Their Scaling uses the applying caster's attributes, with captured values under `status.*`, current source attributes under `source.*` and event quantities under `event.*`. `target.sourceStatuses.*` exposes active statuses applied by this caster to a candidate, allowing a delayed mark to finish before rearming. `initialState` is evaluated at application, before any future source changes. State changes from earlier trigger blocks are visible to later blocks for the same event. Removal commits immediately, but the current release retains its source, state and recipient snapshot. An interval with `once: true` removes its status before resolving its single delayed release, preventing a second death detonation from the same mark.

`damageTaken` supplies actual Health and Barrier removed as `event.amount`. `event.direct` identifies hostile direct attacks, excluding costs, self-harm and status damage. `directHitTaken` fires once per qualifying damaging hit. A linked consequence already visited in a damage chain cannot discharge again. `attackReleased` counts the holder's completed enemy attack, `martialReleased` counts its Martial release, `applied` fires once after status application, and `defeated` fires once at defeat. `event.hostile` is one only when the effect damages an opposing unit.

`selfHarm` fires for self-inflicted damage. `event.healthLost` contains only actual Health removed, excluding damage absorbed by Barrier. Crimson Burden uses that quantity so losing Barrier cannot generate allied healing.

Linked status applications create one bounded cohort from the selected recipients. Cohort counters are shared, including conditional stat equations that read `status.*`. `linked` recipients are that cohort's surviving original members, rather than a fresh proximity query. Web of Inevitability uses this to echo direct damage among its cursed enemies. Substitution uses a separate cross-side interceptor link between a protected ally and its selected enemy.

Final Reckoning shares the marked group's direct damage tally during its countdown, then pays a capped bonus to each surviving mark. Its indirect detonations cannot add to that tally. Web of Inevitability applies both Misfortune variants and divides its capped damage echo among the other linked enemies, keeping the total echo independent of the group's size.

Inscription Finishers place permanent, stacking inscriptions on random allies. Grand Scripture responds to the bearer's Specials with glyph volleys using each writer's captured Power. Sanctuary responds to every second incoming hit with personal Barrier and healing for the most injured Close friendly unit. Both use the same orbiting combat glyph presentation as other inscriptions.

Hall of Mirrors makes fragile Martial copies that grant their original a core-resource stack on every Martial. Palace of False Bodies makes two-hit guards that grant resources on incoming hits and once on defeat. These enhanced images share their ordinary counterparts' names for summon-cap accounting, so switching between Specials and Finishers cannot create a separate pool of bodies.

## Creations and guards

The fungal branch has three separate creation roles. Spore-bearing Thorn grows one **Mending Fungus** near the most injured friendly unit within Far range. It heals injured Far allies with Mending Spores and does not attack. **Blight Fungus** releases damaging spores against all Close enemies every 1.5s. **Deathbloom Fungus** stays rooted and guards the ally with the lowest Health percentage within Close range, intercepting 50% of incoming damage into its own Health. Its guard action reassesses the recipient each second. On defeat, it deals 1.5 times its own Power to all Close enemies. The three use the existing Fungal Vitality, Fungal Blight and Fungal Deathbloom artwork respectively. All three share their owner's limit of three fungal creations. Spreading Host grows a Blight Fungus and releases its burst from every owned fungus.

Creation attributes scale from the summoning owner at creation time. Creation attacks use their own resulting Power. A summon effect's `maxActive` is an owner-wide limit for that creation name, shared across recipients and releases. A creation's `familyLimit` separately limits the combined family. Existing creations consume capacity, and summoning at capacity does nothing. Bound creations establish only when absent and start their rebuild delay on defeat. Permanent upgrades use an explicit `upgradeSummon` effect on owned recipients. Repair uses a separate `heal` effect. Temporary hosts have finite lifetimes and end with their owner. Creation attacks never generate their owner's school resources.

Fungi set `diesWithoutTargets: true` and die when their Martial has no eligible recipients within range. Mending needs an injured ally within Far range, Blight needs an enemy within Close range, and Deathbloom needs an ally within Close range. These checks respect recipient conditions and ignore cooldowns. Death frees summon capacity and still triggers Deathbloom's burst. Fungi do not lose Health over time. Each fungus sets `targetableByAllies: false`, excluding it from both individual and area `ally` and `selfOrAlly` groups. Enemy attacks and explicit `owned` summon effects still reach it. This prevents fungi from taking allied heals, buffs or guard assignments meant for cultivators.

Guard creations receive the summon's selected ally as `guardTargetId` and move to remain within Touch reach of that assignment. Their chase distance is bounded by guard reach. `owned.<creationName>` exposes the caster's live count. Interception rechecks a living guard, distance, its condition and its current Health on each incoming hit. It cannot redirect more damage than the guard can take. `guardShare` supplies the creation's base share.

Movement conditions expose `canJump`, `canFlank`, `canRetreat` and `nearestEnemyDistance`. Escape movement is optional on Lifesaving releases, preserving their independent protection or creation effect when blocked. Armed death detonations may activate on a lethal threshold crossing. Other Lifesaving releases require survival.
