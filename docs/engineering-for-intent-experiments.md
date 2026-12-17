# Engineering for Intent: Experimental Protocol

**Enormous Brain · Research plan, revision 0.1 · 17 December 2026**

Companion to [Intent Should Outlive Implementation, v1.1](https://enormousbrain.com/publications/intent-should-outlive-implementation/1.1/).

**Status:** Proposed research; no experiments have been conducted and no results are claimed. This is a working protocol, not a preregistration. Freeze hypotheses, analysis choices, task revisions, and sample sizes before collecting confirmatory data. Pilot data are for feasibility and refinement, not confirmatory inference.

## Motivation and scope

Haindl and Weinberger (2024), [Does ChatGPT Help Novice Programmers Write Better Code? Results From Static Code Analysis](https://doi.org/10.1109/ACCESS.2024.3445432), compared introductory Java assignments by 16 students without ChatGPT and 22 with it. Their static measures showed fewer coding-convention violations and lower cyclomatic and cognitive complexity in the assisted group. The authors note small-sample and educational-context limitations, the small practical difference in cognitive complexity, and the incompleteness of static measures as proxies for quality.

Their work asks how AI assistance influences the quality of code at creation. We ask whether the qualities of code and its supporting specifications influence the ability of subsequent collaborators to discover, comprehend, modify, and replace it. Experienced engineers are the primary human cohort. AI agents, and engineers working with AI assistance, are distinct cohorts. Novices may be a later exploratory comparison group.

Together these questions suggest a *hypothesized*, potentially bidirectional relationship between AI assistance and engineering quality. This protocol does not assume the relationship is causal or self-reinforcing.

## Research questions and falsifiable hypotheses

| ID | Question | Directional prediction and falsifier |
| --- | --- | --- |
| H1 | Do conventional code-quality metrics predict subsequent maintenance outcomes? | Lower cyclomatic and cognitive complexity and fewer normalized static-rule violations predict faster successful maintenance and fewer regressions, holding task and size comparable. Null, inverse, or non-generalizing associations challenge the prediction. |
| H2 | Does explicit correspondence between domain vocabulary, code, and specifications improve semantic discoverability? | More semantically aligned variants yield faster correct localization and higher retrieval precision/recall. No improvement, or worse localization due to indirection or misleading names, challenges the prediction. |
| H3 | Do explicit dependencies, controlled effects, and declarative expression improve local reasoning? | Collaborators more accurately predict behavior and require less exploration after controlling for other factors. Equivalent or worse predictions/context cost challenge the prediction. |
| H4 | Do independent examples and invariants improve safe modification? | Given equivalent underlying code, access to behavioral specifications improves independently tested task success and regression protection. Null or negative effects challenge the prediction. |
| H5 | Can intent survive deletion and replacement? | Intent-aligned boundaries and independently established contracts increase successful replacements without collateral change. Null or worse replacement outcomes challenge the prediction. |
| H6 | Do benefits persist across successive and concurrent changes, and differ by collaborator? | Favorable variants retain or increase objectively measured maintenance advantages across changes; interactions with human/AI cohort may be positive, negative, or absent. Deterioration or convergence challenges persistence. |

Effects need not be uniform, linear, or attributable to a particular programming paradigm in every domain. Distinguish correlation (H1 and metric calibration) from causal estimates under randomized assignment to controlled variants (H2–H6). Separate the choice to evaluate a hypothesis from a decision to endorse it.

## Fixtures and controlled interventions

Create small-to-medium, realistic, synthetic repositories with no proprietary or personal data. Use a single language/runtime per matched comparison and pin dependencies. Start with TypeScript or JavaScript, then replicate in Java if feasible for cross-language comparison. A second language is not a prerequisite for the first pilot.

| Domain | Initial behaviors | Unfamiliar maintenance tasks | Replacement task |
| --- | --- | --- | --- |
| Animation timeline | Clip movement, duration/relative offsets, linked audio, undo, overlap rules | Add ripple movement; clarify collision and boundary behavior; repair undo regression | Replace timeline transformation algorithm while preserving duration, linked relationships and undo contract |
| Subscription renewal (synthetic data) | Eligibility, grace periods, exclusions and deterministic clock | Add a new eligibility rule; handle an edge-case date; fix an invalid eligibility result | Replace eligibility policy implementation without changing caller contract |
| Robot decision simulation (follow-on, no live hardware) | Sensor snapshots and decision-to-action interface | Add a decision constraint; handle missing sensors | Replace planning component while keeping action constraints and deterministic replay |

Before introducing design variations, define independent acceptance tests, invariant/property tests, and domain vocabulary. Every initial repository must pass the same hidden gold suite and expose equivalent behavior and contracts; intentionally injected defects, if used, must be matched and documented separately. Include realistic rather than deliberately awful variants. Perform code review to ensure alternatives differ only in the intended intervention as far as feasible, and record any residual differences.

Vary these factors independently where practical:

| Factor | Comparison (illustrative) |
| --- | --- |
| Semantic naming and layout | Domain-aligned, searchable names and module locations vs reasonable but less domain-aligned names and locations; avoid deliberately deceptive naming. |
| Declarative expression | Named operations expressing intent vs equivalent, idiomatic step-by-step mechanics; avoid introducing abstractions that change functionality. |
| Functional/local reasoning | Explicit inputs and outputs, separated effects, pure transformations vs equivalent idiomatic stateful implementation with less explicit dependencies; both should be legitimate engineering approaches. |
| Behavioral specification | Accessible, independent examples and invariants linked to domain terminology vs an equivalent short requirement with the same task scope; record additional information as part of the intended intervention. All variants retain the hidden oracle. |

Measure code size, method count, coupling, dependency depth, abstraction depth, test visibility, and conventional complexity to detect residual confounds; do not artificially equalize away an intended mechanism. A two-variant bundled comparison is sufficient for a feasibility pilot but cannot identify the contribution of individual factors. Follow with focused one-factor matched variants or a balanced factorial design (four binary factors yield 16 combinations) to separate main effects and interactions. Fractional designs are acceptable for screening only with aliases declared in advance.

## Cohorts, assignment, and tooling

- Experienced engineers without AI: primary human baseline. Proposed eligibility for recruitment is at least three years of professional software engineering, including maintenance or feature work in an existing codebase; also record domain/language familiarity and experience continuously. Revisit eligibility before recruitment.
- Standalone AI agents: run with fresh sessions, no repository-specific memory, identical task briefs, pinned configuration, permitted tools, token/time budgets and sandbox policies. Record model/version, agent harness, context window, temperature/seed when supported, and any provider nondeterminism. A repeat is a separate session, not a continued conversation.
- Experienced engineers with AI: separate human+AI arm; document allowed tools and assistance and record interaction logs with consent. Do not pool with unaided engineers or autonomous agents.
- Optional novice cohort: future external-validity study, not a substitute for experienced engineers.

Randomly allocate matched task/variant packages within cohort. Stratify by domain/language familiarity if possible. Counterbalance task/domain order; no human should see two variants of the same underlying task in a way that reveals a solution. AI sessions independently start from fresh repository snapshots. Limit each task using a predeclared time and (for agents) token budget; record timeout and abandonment rather than treating incomplete attempts as fast. Results are assessed by blind scoring against independent fixtures and hidden tests; randomization cannot necessarily blind engineers to architecture.

Use identical task descriptions and available documentation except for the specification intervention. Do not expose alternative variants, gold artifact maps, hidden tests, expected answers, or one collaborator's solutions. Disable access to fixture solutions and model/browser external search during controlled trials. Capture human consent and avoid employee or participant evaluation. Publish only anonymized or synthetic data; seek appropriate ethics review before recruiting human participants, and agree on retention and withdrawal policies.

## Measures and scoring

Record conventional metrics on the **initial** code snapshot (and after each later change when applicable) with a pinned static-analysis tool, version, rule set, exclusions, and invocation. Exclude generated code, dependencies, and build outputs. Report raw values and denominators, per-method distribution and maximum for complexity, and static findings per 1,000 nonblank/non-comment source lines, as well as severity categories. Metric definitions/tools are language-dependent; do not compare scores from different tools directly.

| Construct | Observable operational measure |
| --- | --- |
| Cyclomatic complexity | Independent control-flow path metric; report median and upper tail per method, with tool definition and version. |
| Cognitive complexity | Tool-specific estimate of difficulty of following control flow; report per-method distributions and version. Not a direct measure of human comprehension. |
| Static violations | Counts and density per 1,000 nonblank/non-comment source lines, stratified by rule/severity; report absolute count and code size. |
| Semantic discoverability | For each task, predefine relevant artifact roles (implementation, specification if present, tests). Ask the collaborator to identify relevant artifacts with paths/symbols and rationale before editing. Score time to first correct localization, correct roles located, precision = relevant nominated artifacts / nominated artifacts, and recall = relevant nominated artifacts / available gold artifacts. Assess implementation-only retrieval separately so absence of a specification does not mechanically penalize another factor. Allow documented equivalent paths; grade with two independent blinded reviewers on an initial sample and reconcile disagreements. Record tool searches and unique files/regions inspected as secondary effort measures. |
| Comprehension | Before editing or executing task-specific probes, predict outputs and effects for previously unseen cases using a fixed rubric (correct predictions / cases). Include behavior and side effects; optionally record self-rated confidence and calibration. A separate unrestricted exploration score can test how verification improves understanding. |
| Modifiability | Binary pass of independently authored task-specific acceptance suite AND baseline regression suite; report individual test results, number/severity of regressions, unintended diffs, runtime checks and effort. |
| Replaceability / deletion | Same correctness threshold, plus automated verification that designated old implementation is actually removed or disconnected and agreed public contract remains unchanged. Score collateral changed modules, migration burden, and architectural boundary violations. Avoid rewarding mere deletion/line reduction. |
| Effort | Setup-excluded elapsed time, time to first correct location, time to verified success, search calls and files inspected; for AI specifically billed input/output tokens (separately), tool calls, cost and retries. For AI+human report human effort separately from model usage. |
| Evolving architecture | Regression rate, outcome trajectories, merge/behavioral conflicts, duplicated rules, context/effort growth, and static metrics across snapshots. Line churn is descriptive, not quality. |

**Primary outcomes:** per experiment predeclare one primary endpoint: correct localization within budget (E1–E2a), comprehension prediction accuracy (E2b), or successful completion under independent acceptance/regression criteria (E2c–E4). Time to correct localization/success is a key secondary endpoint and is right-censored at timeout. Report failure rates and elapsed-time distributions jointly, not successful attempts alone. For E4 predeclare change-sequence success at the final snapshot and per-step success as secondary.

Semantic discoverability is a candidate construct, not a validated universal score. Keep retrieval measures separate rather than inventing arbitrary weights. Evaluate inter-rater agreement and predictive validity on held-out tasks before proposing a composite; a meaningful composite would need a calibration study. Human participants should not be required to expose private thoughts; use explicit artifact submissions, observable actions, and voluntary confidence reports.

## Experiment sequence

| Experiment | Design | Readout |
| --- | --- | --- |
| E0 — Fixture qualification | Create gold specifications, acceptance and property tests; verify equivalent variants and signed-off tasks before participant work. | All baseline suites pass, candidate solutions pass, plausible wrong solutions fail; independent reviewers accept equivalence and scoring map. |
| E1 — Static metrics vs subsequent maintainability | Measure baseline static metrics across several matched fixtures; ask each cohort to find, understand, and change unfamiliar behavior. Retain natural variation between tasks/fixtures. | Estimate out-of-sample association with localization, prediction accuracy, task pass rate, time, regressions. No causal conclusion from correlations. Compare a model with and without discoverability measures. |
| E2a — Semantic discoverability | Randomized matched naming/layout comparison holding behavior, architecture and available specs constant. | Correct localization within budget, precision/recall, time, unique files inspected; test whether alignment adds predictive value above static metrics. |
| E2b — Local reasoning and declarative intent | Separate randomized functional/effect-boundary and declarative-expression comparisons; optionally cross factors. Use held-out prediction cases before editing. | Comprehension accuracy, dependency/search effort, task success, and unintended behavior changes. |
| E2c — Specification by example | Randomized matched task with or without accessible independent examples/invariants, keeping underlying implementation constant. | Acceptance and regression success, missed edge cases, clarification requests, effort; record any spec ambiguity. |
| E3 — The deletion test | Give each variant the same replacement brief, public contract and constraints. Require removal or disconnection of the designated implementation. Hidden suites verify equivalence, invariants, and collateral behavior. | Successful replacement rate, repair effort, affected modules and unintended changes. |
| E4 — Time and collaboration | Run sequential unfamiliar change tasks in successive snapshots; separately assign independent collaborators to concurrent disjoint and interacting tasks, then integrate using a fixed merge procedure. | Per-step and final acceptance success, static/effort trajectories, merge and behavioral conflicts. Compare individual vs concurrent work; avoid conflating merge success with behavioral compatibility. |
| E5 — Feedback-loop follow-up | Randomly assign code creation/maintenance to unaided vs AI-assisted engineers under matched briefs, then give resulting repositories to new blinded collaborators for a separate maintenance task. | Link first-stage static metrics and second-stage outcomes; test whether AI assistance affects future maintenance via hypothesized quality mechanisms. Mediation analysis is exploratory unless separately powered and preregistered. |

## Specification by example: initial acceptance criteria

These are seed examples, not the complete gold suite. Domain reviewers must resolve all ambiguous cases before freezing the oracle.

| Task | Given | When | Expected behavior |
| --- | --- | --- | --- |
| Locate clip movement | Domain request: "moving a clip must preserve its duration" | Contributor nominates relevant implementation and tests before editing | Nominations identify the true transformation and verification artifacts; score against predeclared role map. |
| Predict clip movement | Clip starts at 2s with duration 3s; offset +5s | Contributor predicts the outcome before modifying code | Start 7s and duration 3s. |
| Modify movement | Group of clips with offsets and linked audio | Requested relative-preserving shift is applied | Relative offsets and appropriate audio linkage retained; unrelated tracks unchanged; oracle covers bounds and collisions. |
| Replace eligibility logic | Synthetic contracts and representative boundary dates | Old policy module is replaced | Original contract, all agreed boundary decisions and regressions pass and old implementation is no longer invoked. |
| Undo | Valid reversible edit and prior timeline state | Edit then undo | State equivalent under the predeclared equivalence relation (including links and selection if specified). |
| Merge | Two independent feature changes on fixed base | Integrate both via prescribed non-force workflow | Both hidden feature suites and baseline regression suite pass; record textual conflicts and behavior conflicts separately. |

Use mutation tests or deliberately incorrect fixture candidates only during E0 to test oracle sensitivity. Keep the actual tests independent of experimental participants. Visible tests cannot be solely authored after a participant's implementation by the same participant/agent.

## Initial pilot and decision gates

1. Build the timeline fixture in two behaviorally equivalent variants with one bundled contrast and three task types: localize/predict, modify, replace. Record exactly which factors differ. Add the renewal fixture as a replication target once the harness works.
2. Freeze fixture commits, task briefs, acceptance suites, scoring rubric and artifact-role maps. Validate equivalence and reproducible setup locally. Intentionally wrong candidates must fail the appropriate gold tests; expected candidates pass.
3. Run an AI-only feasibility pilot: 2 variants × 3 tasks × 5 independent sessions = 30 sessions per agent configuration with proposed 20-minute wall-clock caps and a model-appropriate fixed per-task token cap determined before launch. Do not use pilot significance tests to make confirmatory claims. Review incomplete runs, logging coverage, artifact maps and task difficulty.
4. Proposed human feasibility pilot: approximately 8–12 experienced volunteers across balanced task packages, only after consent/ethics process; AI-assisted human arm may be piloted separately if feasible. The target is usability of tasks and scoring, not statistical power.
5. Revise and freeze a confirmatory protocol from pilot lessons; determine sample sizes from minimally meaningful effects, variance, clustering, and power or precision targets. Prefer at least two domains and independent task families; choose model configurations before collection.

**Pilot go/no-go criteria (proposed):** fixtures pass identical baseline acceptance suites on clean starts; independent scoring agrees on the gold artifact roles and can resolve disagreements; telemetry records every scored run, including failures/timeouts, with no hidden-oracle leakage; tasks exhibit neither universal success nor a floor effect across the sampled conditions. If these gates fail, revise the harness or tasks and rerun a labeled pilot rather than treating the failed pilot as evidence against the hypotheses.

## Analysis plan

- Predeclare endpoints, hypotheses, meaningful effect thresholds, exclusions, contrasts, model choices, and stopping rules before confirmatory data collection; do not change them in response to results. Keep failed sessions in intention-to-test summaries; document infrastructure failures and any predeclared rerun rule.
- Report group sizes, task success proportion and interval estimates, distributions and effect sizes; account for repeated tasks/engineers/agent configs and fixture-level clustering rather than treating every test case as an independent participant.
- For randomized contrasts, use a predeclared mixed-effects logistic model for binary outcomes when sample permits (participant/task/fixture effects as appropriate), or transparent stratified randomization inference with uncertainty. For time-to-success, use a predeclared censored-time analysis; report timeouts separately. For prediction accuracy and counts, use models appropriate to denominators and distributions.
- In E1, estimate how baseline metrics relate to outcomes and compare predictive models on held-out task families/repositories (not random split of near-identical variants). Analyze incremental contribution of discoverability independently from code size and baseline static metrics. Avoid a regression with more predictors than the data support.
- Analyze cohort interactions (unaided human, AI agent, AI-assisted human) and report heterogeneity, not one pooled effect. Correct or explicitly label multiple comparisons. Separate exploratory associations from causal contrasts and report null/negative effects, not just favorable ones.
- Evaluate practicality: speed, correctness, regressions, maintenance costs, token budget, and architectural trade-offs. No score should reward small code or short searches at the expense of correctness.

## Reproducibility and data contract

A future experiment repository should contain (suggested structure):

- `fixtures/<domain>/<variant>/` — pinned baseline sources and manifest of interventions.
- `tasks/<domain>/` — contributor-visible briefs only.
- `oracle/` — access-controlled gold test suites, contracts, fixture equivalence tests, artifact-role maps, scoring code.
- `harness/` — pure scoring functions, isolated runner adapters, replayable event log, controlled effects.
- `analysis/` — frozen analysis scripts, reproducibility metadata, data dictionary.
- `results/` — anonymized per-run records and aggregates; release gold tests only after data collection and when future tasks will no longer be compromised.

Each run record: experiment and task ID; fixture commit/hash and condition; cohort and anonymized session ID; participant or agent config; tooling and budget; baseline metrics; assignment seed/order; timestamps and nominations; prediction scores; hidden acceptance, baseline regression and deletion checks; observation counts (human/AI separately where applicable); final diff hash and rationale for any exclusion or timeout. Avoid storing secrets, personal data, or proprietary code in logs. Use deterministic test fixtures and pure scoring wherever practical; isolate execution and collection as side effects.

## Deliverables and next milestone

- Publish the versioned protocol and update the publication with the paper as related work, explicitly preserving the distinction between static proxy outcomes and observed maintainability.
- Implement E0/E1 fixture and test oracle first; then build the runner and metrics collector before running the AI-only feasibility pilot.
- Publish a reproducible pilot report, including unsuccessful runs, design deviations, and changes planned before confirmation.
- Recruit and run the experienced-engineer study only after ethical, practical and methodological requirements are resolved.
- Revisit semantic discoverability as a proposed operational construct based on held-out predictive performance, not merely on how intuitively compelling it sounds.

## Reference

Haindl, P., & Weinberger, G. (2024). Does ChatGPT Help Novice Programmers Write Better Code? Results From Static Code Analysis. *IEEE Access*, 12, 114146–114156. [https://doi.org/10.1109/ACCESS.2024.3445432](https://doi.org/10.1109/ACCESS.2024.3445432). The accessible [June 2024 preprint](https://www.preprints.org/manuscript/202406.1151/v1) is available for methodology and limitations; use the peer-reviewed article as the bibliographic reference.

---

*Enormous Brain — Engineering soft and hard. Accuracy > Ego.*
