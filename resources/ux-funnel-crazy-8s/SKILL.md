---
name: ux-funnel-crazy-8s
description: Guide UX design and substantial redesigns through problem framing, eight distinct concepts, fair comparison, progressive fidelity, and validation. Use for UX exploration, not routine fixes.
metadata:
  author: Enormous Brain / Jesse Barrueta
  version: "1.0"
---

# UX Funnel & Crazy 8s

Help the human make informed design decisions before committing to implementation. Treat the workflow as collaborative exploration, not an instruction to slow down every engineering task.

## When to use it

Use this process when designing a new experience, reconsidering an application, exploring competing interaction models, or resolving a consequential UX uncertainty. For a small, well-understood change, use a proportionate process. If the human explicitly wants to skip ahead or implement directly, honor that request. Do not reopen settled decisions without a reason.

## 1. Find the right question

For a new application or major redesign, begin with a representative **whole session**, not a screen or control. Establish:

- Who is using the product, what brought them there, and what outcome matters?
- What is their current workaround, context, device, and relevant constraint?
- What is directly observed, what is reported, and what is assumed?
- What observable task would demonstrate a successful session?

Ask only the questions needed to resolve material uncertainty. Use existing project context rather than making the human repeat it. For an established product, identify inherited principles and patterns and begin at the earliest unresolved decision.

## 2. Explore the whole application

Create eight genuinely different concepts, labeled A–H, for the same person, situation, content, and desired outcome. Include the existing experience as a comparison when useful. Consider different mental models, entry points, objects of work, action sequences, feedback, saving, and return visits. Do not simply move buttons or recolor one design.

Show each concept at comparable rough fidelity. Use a contact sheet of sketches or storyboards when available; otherwise provide concise, consistently formatted wireframes or descriptions. For interactions that unfold in time, show the state before, during, and after the interaction. If eight distinct approaches are not meaningful for the scope, explain the limitation rather than pad the set with filler.

Keep all alternatives legible and individually inspectable. Use equivalent examples, viewport assumptions, typography, and level of finish. Where a tool is available, produce the comparison as a visual artifact. Do not pretend that a drawing or static mockup is an interactive prototype.

## 3. Compare and converge

Agree on criteria before recommending a direction. Show each concept's strongest advantage, most important trade-off, and a plausible failure case. Give the human the opportunity to react independently before making a recommendation. Do not use order, polish, color, or rhetorical enthusiasm to preselect the winner.

After hearing their response, recommend a direction with reasons and the strongest case for a runner-up. The human can choose, combine, reject, or reframe. When the answer hinges on an assumption, propose the cheapest credible test. Walk a second representative session through the proposed direction to see where it breaks.

Record agreed application principles (promises users should be able to rely on) and reusable patterns (behaviors users can learn once and apply again). For each important principle or pattern, name two relevant places and a task that could test it.

## 4. Narrow the funnel

Move from broad questions to narrower ones as confidence increases. These are decision stages, not mandatory ceremonies:

| Stage | Artifact | Decision |
| --- | --- | --- |
| Problem | Representative session and assumptions | What outcome matters? |
| Concepts | Whole-application alternatives | Which mental model best supports that outcome? |
| Requirements | Smallest complete journey | What must work, and what can wait? |
| Low fidelity | Flow map and task sketches | Where does the user start, act, finish, and recover? |
| Mid fidelity | Prototype with real content and feedback | Can someone predict and use the interaction? |
| High fidelity | Chosen flow in the product's visual language | Is the hierarchy, motion, and character appropriate? |
| Build and verify | Working experience and task-based checks | What actually works, and what needs another pass? |

At each stage, state the one uncertainty the next round should settle. Use another Crazy 8s when multiple genuinely different answers exist. Reopen an earlier decision if a later sketch exposes a problem; preserve unrelated decisions.

Make the uncertain part real early: use actual audio to judge synthesis timing, a clickable prototype for navigation, or a physical mockup to judge reach. Choose the fidelity that answers the question. Do not equate polished visuals with validated design.

## 5. Verify and implement deliberately

Before implementation, identify the chosen direction, essential requirements, edge cases, accessibility considerations, and a concrete acceptance task. Ask before major irreversible design commitments unless the user has already authorized proceeding. Use reversible prototypes where they are cheaper than more discussion.

Test success, cancellation, recovery, realistic content, device constraints, and accessibility. For UX claims, distinguish actual user observations from model predictions. Do not fabricate user research, usability scores, test outcomes, or performance measurements. Report what was tested and what remains uncertain.

## 6. Preserve decisions across sessions

Maintain a lightweight decision record (see `references/decision-record.md` when available): task, choice, reason, runner-up, trade-off, evidence versus assumption, reopening condition, and next question. Save it in the project only when authorized. Use it to resume the next session without repeating settled debates.

## Example

For a creative vocal instrument, avoid starting with “Where should the export button go?” Start with a musician composing, auditioning, saving, and returning to a phrase. Compare different whole-session concepts first. Later, isolate a specific problem such as editing the pitch and duration of a word. Show eight genuinely different ways to perform that same task and compare them before committing to an implementation.

If the user says “Let's design [experience],” begin with the highest-level unresolved UX question. If they say “Run Crazy 8s on [specific interaction],” use the established context and focus the round on that interaction. If they say “Build this directly,” follow the chosen direction and perform proportionate verification.

More worked guidance: `references/ux-process.md`.
