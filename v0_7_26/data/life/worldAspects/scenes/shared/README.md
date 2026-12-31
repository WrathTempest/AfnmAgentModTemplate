# Authoring a world scene

Put the scene in its landscape folder and add it to that folder's index. A registered aspect supplies its own `rendering.scenes`. The scene player has no list of landscape or encounter IDs.

## Binding and playback

- Give each participant and feature a name in `inputs`. The host proposes bindings. `worldSceneWeight` tests those bindings and the location before choosing a scene. A zero weight excludes it.
- Use `steps` for animations, branches, and changes to bound objects. A branch runs when the player reaches it. Use `oneOf` for a random choice that stays fixed during playback.
- Supply fixed tracks or a factory that binds game artwork and variation once. For a changing group, return a function of elapsed seconds from that factory. It can sample several poses together and return just the tracks visible at that instant.
- Sampling must be repeatable. A bolt may query its launch position while the player is drawing its impact. Put changes to tags, state, or plans in update steps or ordered animation updates. Only advancement applies those changes.

## Coordinated actions

[The buried sword seal](../encounters/rivalsAtTheBuriedSwordSeal.ts) shares the opening of three outcomes. Each beat assigns one action to each named role. An optional cue connects an attacker and a target.

```ts
play.beat(
  2.3,
  {
    hunter: act.hit(-0.16, 0.107),
    invoker: act.cast(0.045, 0.027),
    sage: act.brace(),
  },
  { kind: 'burst', from: 'invoker', to: 'hunter' },
);
```

Movement marks use forward and lateral distances in hex radii. Omitting a mark holds the last position. The planner extends the beat if a performer needs more time to reach its mark. Numeric interpolation defaults to linear. The built-in walking actions include acceleration and braking, and leaps and impacts use smoothstep.

A beat advances illustration progress by one. Use `play.phrase` when several beats share that unit of progress. An attachment path resolves both ends against the current frame, so a prop can leave one moving hand, arc through a landmark, and settle into another moving hand.

## Placement and artwork

Bind the surveyed cells with `worldSceneSite`. A landscape's `play.site` predicate checks that the feature used for staging matches the landmark supplied to the scene. The projector maps local marks onto the ground or water. The composition converts these projected positions to map units relative to the site.

Use `props`, `relics`, and `equipment` for game artwork. A transferred item keeps its original owner's appearance. Each mounted traveller uses their own weapon. An echo reuses a participant's art. A summoned person gets an independent appearance from the local population.

The `illustrations.ts` modules in the individual scene folders receive the sampled poses and emit tracks through `WorldComposition`. They can adjust a pose for the current frame, draw scenery below the cast, and place items and effects above it. Keep action ordering, choices, and state changes in the scene file.
