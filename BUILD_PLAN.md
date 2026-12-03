# AFTERLINE GP build plan

The locked design is the specification. Build a self-contained Canvas racing game; no scaffold, runtime dependency, network feature or purchased asset.

1. Write a runnable Hookyard driving slice with shared track/vehicle simulation and the deterministic standard-library packaging entrypoint. Run it, improve actual handling/recovery in another message, then prove transcript authorship and revisions before expanding content.
2. Complete the real race loop: three circuits, three silhouettes/handling profiles, seven physical AI rivals, countdown, three checkpoint-validated laps, finish/results, pause/restart/recovery, pending rubber activated by a valid player lap and equal active grip for every racer.
3. Test shared physics with deterministic paired corner trajectories and negative mechanic/lap cases. Drive Chrome through genuine lap transitions using controls, inspect rendering, console/network and frame timing, and capture original screenshots.
4. Package twice from clean source, compare output bytes, document measured results outside the repository, commit/push this branch, and check the exact pushed commit with a fresh transcript bundle containing both original rollouts.

Scope reaches main.ts, unchanged mandatory vendor library, game HTML/CSS and simulation/track/rubber/render/input/audio modules, one assertion suite, original browser screenshots, LICENSE and README. Evidence and transcript archives stay outside this repository. No submission, merge, paid service or automation.

Presentation: industrial proving ground, warm concrete and blue asphalt, amber rubber, fixed full circuit and edge HUD. Energy 2 / rhythm 2 / motion 2: moving vehicles and physical feedback serve the race; the circuit remains the main visual. Native controls keep the menus keyboard accessible. System type keeps every asset local.
