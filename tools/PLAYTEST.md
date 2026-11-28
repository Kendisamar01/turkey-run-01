# Playtest notes — Fluent Pendulum iteration

Baseline run: served `game/` on 127.0.0.1:8123, opened in headless Chrome at 1280x800, pressed Enter, held Right/Up, used Space and Shift, then resized to 390x844. No console errors, no failed requests; every request stayed on localhost.

Weakest points found:

1. The first two seconds of a run give no in-game onboarding: the controls live only on the title card, and a player who starts with Enter never sees them again.
2. Feedback is mostly a text banner. There are no particles, no feather bursts, no dust, no tweened pickups, and a hit only flashes the whole screen briefly.
3. The farmer is often off-screen (he starts at x=-260), so being caught can feel abrupt; there is no proximity heartbeat and no directional warning until he is almost on top of the turkey.
4. Only one real power-up exists (dash) and hiding is passive. There is no player choice that changes the farmer's behaviour.
5. The barnyard is the farmyard backdrop with two beams; the three stages do not read as distinct places in a screenshot.
6. The action panels sit at the bottom edge and the control hint duplicates the title card, leaving the middle of the screen busy but the first-run teaching weak.
7. At 390x844 the 16:9 world is letterboxed into a 390x219 band with huge empty margins; the HUD is unreadable on a phone.
8. The cover screenshot leads with a red SPOTTED banner that covers the turkey; a clearer hero frame would show turkey, farmer, oven, knife, HUD, and a power-up together.
9. Hazards repeat the same five objects; the kitchen has no stage-specific trap with a telegraph.
10. Music is a fixed loop that does not react to stage or danger, and the end screen has no replay of the run's best moment.

Design response: add a decoy mechanic, golden-corn multiplier, telegraphed steam vents and flying pans, particles and hit-stop, a first-run coach, per-stage music and responsive framing, then stage all four screenshots around the new mechanics.

Final verification: desktop 1280x800 and portrait 390x844 (device scale 2) both stayed on localhost with `problems: none`. Debug state confirmed a decoy dropped (`decoys: 1`, `tutorial.decoy: true`), the farmer switched to `search`, and the portrait HIDE button set `tutorial.hide: true` without a console error. The barnyard staging query rendered with `stage: 'barnyard'`, one decoy, twelve particles, and `problems: none`. All four screenshots were regenerated at 1280x800 and two isolated `main.ts` builds produced byte-identical dossiers.
