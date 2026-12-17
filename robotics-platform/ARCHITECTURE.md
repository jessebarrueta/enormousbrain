# Architecture and design decisions

ADR-001 — separate product repositories from portable platform contracts (2026-12-09).
The platform owns schemas, validators, reference models, skills, calibration and execution adapters. Existing products own their UI, industrial design and user experience. Use a portable directory on an isolated branch initially; move to a dedicated repository once available.

ADR-002 — one contract, multiple backends.
Robot profile v0.1 specifies stable ID, calibration state and command channels. Channels declare position (rad), velocity (rad/s), or normalized expression (unitless); channel bounds are explicit. Motion clips target one robot ID and contain independently timed channels with piecewise-linear interpolation. JSON is the transport; JS is the first implementation. SI units, seconds, right-handed coordinate conventions for future geometry; never infer hardware limits from appearance. Future semantic skill layer translates intent into body-specific clips; this is not yet implemented.

ADR-003 — hardware execution is denied in Stage 01.
No runtime adapter exists. Even a profile marked calibrated cannot authorize execution. Later runtime must independently enforce measured limits, watchdog, stop, current/thermal limits, collision constraints, arming and communication loss. Simulation success does not imply hardware safety. Clips express desired targets, not torque/current commands.

ADR-004 — simulation choices are provisional.
Three.js remains visual rendering; investigate Jolt for interactive world physics and MuJoCo for robot training/dynamics. Avoid maintaining separate incompatible model definitions. Establish one canonical body description and export adapters; compare backends against measured data. ONNX is a candidate policy transport, not a committed dependency.

ADR-005 — reference library and provenance.
Study https://github.com/ZhibanpandaRobot/mozi_rl (motion retargeting, actuator modeling, policy export), https://github.com/ZhibanpandaRobot/mozi_hardware (assembly, calibration), https://github.com/ZhibanpandaRobot/mozi_runtime (runtime when available), https://github.com/jrouwe/JoltPhysics and https://github.com/google-deepmind/mujoco. Record upstream revision, license, component provenance and integration decision before importing code, weights, meshes or data. No MOZI source or assets are copied in Stage 01. Do not assume third-party hardware or weights may be commercialized. Obtain measured specifications for each Enormous Brain robot before hardware integration.

## Data flow
Authoring / cognitive layer -> semantic skill (future) -> body-specific motion clip -> validate -> interpolate -> simulation/replay adapter (future) or separately armed hardware runtime (future).
Telemetry -> recording -> calibration/training/evaluation -> versioned artifact.

## Contract evolution
Treat unknown major versions and unknown channel IDs as invalid. The initial exact version is 0.1.0; additive or breaking changes require explicit migration and tests. No hidden defaults for bounds or units.

## Reference catalog
See [REFERENCES.md](REFERENCES.md) for the staged MOZI and Sesame research candidates, artifact provenance requirements, and integration decisions.
