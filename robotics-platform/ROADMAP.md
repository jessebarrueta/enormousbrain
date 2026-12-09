# Roadmap — revision 1 (2026-12-09)

Status vocabulary: planned / in progress / blocked / accepted. Acceptance requires recorded verification, not just implementation.

| Stage | Scope | Exit gate | Dependencies | Status |
|---|---|---|---|---|
| 01 Foundation | Versioned definitions, channel types, motion clips, validation, fixtures, safety gate | Positive and negative tests pass; examples load; no uncalibrated hardware execution | None | In progress |
| 02 Body Studio | Link/joint graph, mounting points, sensors, actuator catalog; browser editor | Save/reload and render a valid Lil-Bot model; reject invalid graphs; export URDF draft | 01 | Planned |
| 03 Actuator Lab | Bench logging, position/current/velocity response, system identification, calibration provenance | Measured step response for one real servo; held-out model error reported; limits measured | 02 | Planned |
| 04 Physics Lab | Three.js rendering; evaluate Jolt for interactive worlds; MuJoCo for dynamics; URDF/MJCF adapters | One model simulated with reproducible initial conditions; replay and compare with held-out bench data | 02, 03 | Planned |
| 05 Motion Studio | Timeline, interpolation, video/pose import, retargeting and motion library | One clip plays on a virtual Lil-Bot; one semantic dance maps to both Lil-Bot and Rover | 01, 02, 04 | Planned |
| 06 Robot Runtime | Transport and capability negotiation; controller watchdog, emergency stop, telemetry, calibration | Bench-tested low-energy motion with explicit arming, command timeout and fault injection; stop works independent of network | 03, 04 | Planned |
| 07 Training Lab | MuJoCo, scripted baseline, imitation/PPO, domain randomization, ONNX export | Reproducible training run beats baseline on held-out seeds; sim-to-real safety review before deployment | 04, 06 | Planned |
| 08 Behavior & Intelligence | Semantic skills, state machine, perception, local safety, conversation | Rover safely performs a simulated follow/play/dance sequence; uncertainty and failures handled | 05, 06 | Planned |
| 09 Community & Deployment | Versioned robot/skill packages, permissions, signed releases, compatibility, rollback | Install and uninstall a validated package in sandbox; reproduce release; compatibility and licensing review | 06–08 | Planned |

## Stage 01 tasks
- [x] Record roadmap and architecture.
- [x] Define versioned robot profiles and motion clips.
- [x] Implement validation, interpolation, and deny-by-default hardware gate.
- [x] Add illustrative Lil-Bot and Rover fixtures.
- [x] Author regression tests.
- [ ] Verify Node regression suite and record exact results.
- [ ] Review/merge foundation PR or move to dedicated repo.
- [ ] Publish versioned contract after review.

## Scope control
No RL infrastructure, live robot networking, or UI rewrite in Stage 01. Prioritize Lil-Bot and Rover; DeepRacer and humanoids are subsequent adapters. Stage 05 introduces semantic cross-body motion mapping; the v0.1 clips deliberately remain body-specific.
