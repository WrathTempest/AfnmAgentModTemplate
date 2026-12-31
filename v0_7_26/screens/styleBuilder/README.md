# Patreon style builder

The main menu opens a private, unsaved Redux store for the guidance stance editor.
Drafts are saved locally per submission target. Manual-style trials use the normal combat screen with a Late-stage guidance fighter, no equipment, and the selected
training puppet or same-realm beast puppet at Tier 1. Trial results never update a saved game.

Requested core techniques are designated in `src/data/styleBuilder/styleRequests.ts`.
The initial set is all manual techniques. The available pool contains the featured
manual technique and normal school techniques at its realm and below, without
enhancement or mastery. Other manual techniques are excluded.

The progenitor targets cover all six echoes in Pillar Creation and Life Flourishing.
Each target offers its school's techniques through that realm, direct mastery selection
and combat equipment. The standard monster balance check measures TTK in rounds and reports
DPR and total damage as percentages of the benchmark player's maximum health.
Players can compare their draft with all six authored echoes at the same realm and
adjust base health and power independently. Both sliders start at 100%.
Both trial directions preserve the echo's authored Progenitor Resistance.
Players can pilot the echo against the training puppets or select a saved character
to challenge it. The style submission includes equipped items, used masteries and the
selected multipliers so community trials can reproduce the build.

The game checks builds against its local technique pool. The server stores the submitted build.

Deploy the `styleBuilds` Firebase function from `firebase/` to enable submissions
and counts. It uses the existing Patreon/Discord membership verification and its
environment configuration. The endpoint stores submitted styles in `styleBuilds`
and updates `styleBuildCounts` in the same transaction. Equivalent builds share an
ID even if renamed, so retries do not inflate the counts. Drafts are retained when
network requests fail. Raw OAuth tokens are never stored.

Each requested technique has Create and Vote tabs. The Vote tab pages through
submitted styles and supports testing them without replacing the local draft.
The author can delete their submitted style from the Vote list. Deletion removes
the build and its votes and decrements the technique's submission count.
Votes live at `styleBuilds/{buildId}/votes/{userIdHash}`. The hash is derived on
the server from the verified authentication provider and user ID. A transaction
updates the vote document and build star count together. Setting the same vote
state repeatedly is idempotent, and removing a star deletes only that user's vote.
Redeploy `styleBuilds` to enable the listing and voting endpoints.
