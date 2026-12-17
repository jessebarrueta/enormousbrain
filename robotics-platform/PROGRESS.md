# Progress log

## 2026-12-09 — Stage 01 started
Status: In progress. Version 0.1.0-dev. No live hardware.

### Delivered
- Roadmap with nine independently gated milestones.
- Architecture decisions ADR-001 through ADR-005, reference library and provenance policy.
- Pure JS contracts for versioned robot profiles and motion clips; typed units, explicit bounds, unique channels, monotonic keyframes, interpolation, robot matching and deny-all hardware gate.
- Illustrative six-channel Lil-Bot and differential-drive Rover 01 profiles and two-second sample motions. These are not calibrated or verified physical specifications.
- Node regression suite with 15 checks.

### Verification
15/15 direct JavaScript checks passed in the authoring environment using the same function definitions and fixture objects used to generate the committed source and test suite. Cases: valid fixtures, linear interpolation, endpoint clamping, invalid bounds, wrong unit, duplicate channel, unknown version, robot mismatch, unknown track, duplicate track, out-of-bounds target, unordered time, incomplete track, nonfinite sample, hardware denial even with a calibrated flag.
The Node test file itself has NOT been executed in Node or CI. No hardware or physics testing. No stage accepted yet.

### Decisions and blockers
- Dedicated repository does not yet exist; current GitHub connector cannot create repositories. Stage in robotics-platform/ on isolated feat/robotics-platform-foundation branch of jessebarrueta/enormousbrain. No changes to existing site files; no deployment. Move to dedicated repo before broad integration.
- v0.1 motion clips are body-specific; cross-body semantics deferred to Stage 05.
- No measured geometry, servo limits or drivetrain calibration available in this implementation. Treat every fixture as illustrative.
- No third-party source or models imported.

### Next actions
1. Run `cd robotics-platform && node --test tests/contracts.test.mjs`; record exact output, fix failures.
2. Review foundation and decide dedicated repo migration or PR merge; record accepted contract version.
3. Begin Stage 02 with a canonical link/joint graph, validated hierarchy, body editor and URDF draft export. Obtain actual Lil-Bot joint axes, offsets and dimensions from product repo or measurements before claiming a digital twin.
4. Update roadmap and this log in every milestone PR; include commit/PR links and reproducible evidence.

### Progress convention
Use dated entries with status, deliverables, test commands/results, blockers, decisions, next actions, and source/PR references. Never report a milestone accepted without its gate passing. Record changes to acceptance criteria explicitly.

## 2026-12-09 — Sesame reference review
Added [REFERENCES.md](REFERENCES.md) with Dorian Todd's Sesame hardware, Studio, simulator, ML, companion app, Fridge Tank, Auto Producer and Fly Brain Bridge. Mapped candidate work to milestones 02–09 and recorded the review limits. No runtime or contract changes; Stage 01 remains in progress. Public documentation/README review only; no upstream code or assets imported, simulator inaccessible in review. Next: inspect pinned source and licenses when each milestone starts.
