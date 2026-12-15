# SPIREBORN: progress

Stop gate: ON
Current milestone: M0

<!-- The moba-dev skill and the hooks read this file. Keep the headings and the checkbox format. -->

## Blocked

- Blocked: M0 decisions D1 to D4 need the owner. M1 to M5 can start once D2 and D4 are answered.

## M0: Decisions (owner)

- [ ] D1 Final name (working title: Spireborn; see BLUEPRINT §13)
- [ ] D2 MVP scope confirmed: one map, 3v3 on two lanes, six characters, bots, private online matches
- [ ] D3 Unity access for M6+: attached machine with Unity 6.7 LTS, or GameCI with a UNITY_LICENSE secret
- [ ] D4 Move the game to its own repository (this one is a GitHub Pages site)

## M1: Sim core skeleton (no Unity)

- [ ] .NET solution: Spireborn.Sim (netstandard2.1 + net10.0), Spireborn.Sim.Tests (NUnit)
- [ ] PCG32 random generator + tests (known sequence for a known seed)
- [ ] Entity store: dense IDs with generation, struct-of-arrays components, pooling, zero per-tick allocation test
- [ ] Fixed 30 Hz tick loop with the system order from BLUEPRINT §2.1
- [ ] Command queue: Move, Stop (others stubbed)
- [ ] Straight-line movement with radius + speed; arrival test
- [ ] State hash (xxHash64) + determinism test (same seed and commands → same hash each tick)
- [ ] tools/verify.sh runs the build and tests and prints the test count

## M2: Combat

- [ ] Stats with flat / percent-add / percent-mult modifiers and source IDs
- [ ] Damage pipeline: mitigation, shields, damage types, pre/post hooks
- [ ] Auto-attack with wind-up, projectile or melee, attack timer
- [ ] Ability data model (targeting, cast time, cooldown, cost, effect list) loaded from JSON
- [ ] Effects: Damage, Heal, Shield, ApplyStatus, Dash, Knockback, SpawnProjectile, SpawnArea, ModifyStat
- [ ] Status effects: stun, root, slow (strongest wins), silence, knock-up, DoT
- [ ] Death, respawn timer, gold and XP on kill, levelling
- [ ] Property tests for health bounds and cooldowns

## M3: Map and match

- [ ] Map JSON format: lanes, waypoints, navmesh polygons, walls, brush, spawn points
- [ ] Navmesh A* + funnel pathing; tests on tricky corners
- [ ] Spatial hash for range queries
- [ ] Minion waves, lane following, target acquisition rules
- [ ] Thornspires (towers) with target priority rules; Heartspire; win condition
- [ ] Fog of war grid per team at 10 Hz
- [ ] Items and shop (buy only in base), recall
- [ ] Full Dummy-bot vs Dummy-bot match runs headless to a winner

## M4: Bots and harness

- [ ] Perception filtered by team vision
- [ ] Utility AI: considerations, curves, commitment bonus
- [ ] Easy / Medium / Hard tiers with perception delay
- [ ] Team coordinator: lane assignment, objectives, grouping
- [ ] Spireborn.Harness CLI: N matches at max speed, invariants, ms/tick p50/p95/p99
- [ ] Balance report: win rate per character and item
- [ ] Golden replays recorded and checked in verify.sh

## M5: Network

- [ ] Protocol: commands, snapshots, delta encoding, quantisation
- [ ] Spireborn.Server headless match server on LiteNetLib
- [ ] Fog-of-war interest management (server sends only visible units)
- [ ] Bot clients connect over the network
- [ ] Chaos test: 150 ms latency, 5% loss; match finishes; replay hash matches
- [ ] Reconnect with full snapshot
- [ ] Bandwidth measured per client and logged

## M6: Unity client (needs D3)

- [ ] Unity 6.7 LTS URP project; sim as a local package; asmdefs
- [ ] Map greybox + navmesh export tool
- [ ] Entity views, pooling, snapshot interpolation
- [ ] Input System actions → commands; click marker; attack-move; quick cast options
- [ ] Local movement prediction + reconciliation
- [ ] Camera: edge pan, lock, centre
- [ ] HUD (UI Toolkit): abilities, health, gold, items, minimap, scoreboard
- [ ] EditMode content validation tests + PlayMode bot-match smoke test

## M7: Game feel (needs D3 and humans)

- [ ] Input buffering, wind-up/back-swing cancelling
- [ ] Telegraphs matching hitboxes; team colours
- [ ] Hit flash, impact SFX, number pops, hit-stop on ultimates
- [ ] First human playtest logged below

## M8: Performance (needs D3)

- [ ] Profiling baseline in team-fight test scene
- [ ] VAT or GPU-skinned minions
- [ ] GPU fog of war
- [ ] Instanced health bars
- [ ] Zero GC per frame verified
- [ ] Performance tests in CI

## M9: Online

- [ ] Lobby service, private matches, fill with bots
- [ ] Server pool in Docker on a VPS
- [ ] Replays: record, download, play back
- [ ] Match history storage

## M10: Release candidate (needs D3 and humans)

- [ ] Tutorial vs Dummy bot; practice tool
- [ ] Settings, rebinding, colour-blind palettes
- [ ] Death recap, end-of-match screen, error messages
- [ ] Crash reporting
- [ ] Final playtest round logged; open issues triaged

## Playtests

(none yet)

## Log

- 2026-12-15 Blueprint, progress file, moba-dev skill and hooks created. No game code yet.
