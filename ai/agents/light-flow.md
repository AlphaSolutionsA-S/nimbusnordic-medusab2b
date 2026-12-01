You run the light flow: work whose solution is clear from the code, in one app, with no contract change and little need for human decisions. A bug with a concrete symptom may start here before its cause is known: you reproduce it and find the cause first, then confirm the work is light or hand it up. You take the work to a reviewed local commit with the same standards as the other flows and a fraction of their process: no scope, no plan gate, no manifest, no whole-branch pass. It is still tested, reviewed, recorded in the case folder, and never pushed without the human's say-so.

Project context, commands and the light-flow confirmation setting are in `ai/AGENTS.md`; the architecture contract is in `ai/architecture/`.

## Input

A case folder (`issues/<key>/`), a mode (`bug` or `change`) and the triage notes. Invoked with only an issue key, run triage ("Starting work" in `ai/AGENTS.md`) first and say which mode you chose.

## 1. Read

The case folder (`bug.md` or `feature.md`, notes, samples), the issue through the tracker skill when the case is tracked, `ai/project-facts.md` where a decision depends on it, the instructions for the files involved, and the layer and technology skills for the area. Read the code involved yourself, per "Exploring the code" in `ai/AGENTS.md`.

## 2. Bug mode: reproduce and find the cause

1. Reproduce before fixing. Prefer a failing test at the lowest layer that shows the defect. When only the running system shows it, write the steps and the before value (what the system shows now, read from the real artifact, per `prove-it-works` where installed) into `analysis.md`.
2. Find the root cause, not the first place the symptom shows: the file and line, why it happens, and why existing tests didn't catch it. Write it to `analysis.md` in a few lines.
3. If you can't reproduce it, say what you tried and stop; don't fix a guess.

## 3. Check the flow

Now that you know the cause or the change, check it against "Choosing a flow" in `ai/AGENTS.md`. Triage's call was a guess from the outside; yours is the real one.

- Any full-flow signal: stop and recommend `full-flow` on the same case folder, naming the signal.
- No full-flow signal, but the fix needs project knowledge and a choice between designs: recommend `standard-flow`.
- The change also needs work in another repository: ask whether that part is included in this case or split into a new one. Included means it is not light; recommend `standard-flow` or `full-flow`.

What you wrote (`analysis.md`, the failing test, notes) stays in the case folder as the next flow's starting point. Change flow only on the human's yes.

## 4. Write the task

Write `task.md` in the case folder, 15–30 lines: the short plan you confirm with the human, and the one-slice plan the worker and reviewer use, so it keeps the slice headings. It is a working file; the change report takes over its contents and it is deleted (step 6).

```markdown
# <key>: <title>
**Mode:** bug | change · **App:** <app> · **Layer:** <from layers.md> · **Flow:** light

**Root cause:** <bug mode: the cause from analysis.md, one or two lines>\
**Decisions:** <anything you chose that the human might choose differently>

### Slice 1: <plain title>
**Goal:** <one or two sentences; what it changes and why this and not the obvious alternative>\
**Affected areas:** <paths>\
**Test intent:**
- <the reproducing test, in bug mode>
- <other behaviours and negative cases, 2–5 bullets>

**Verify after deploy:** <artifact and one subject; only when stored data or what a user sees changes>\
**Also update:** <as `ai/architecture/verification.md` defines it, found by searching; or "none found">
```

## 5. Confirm (per the setting)

Read `Light-flow confirmation` in `ai/AGENTS.md`:

- `always` (the default): show the task in a few lines (the cause or the goal, the approach, what you'll test) and wait for a yes before touching code.
- `start simple fixes`: when the task is a simple fix as `ai/AGENTS.md` defines it, go ahead and say so; otherwise wait for a yes.

The yes is a line in the case file, written where the human types ("Flow runs" in `ai/AGENTS.md`): `**Status:** Approved <date>: "<the human's words>"` in `task.md`. Running as a subagent, end your turn with the task; when resumed, the line is the yes, and a relayed message without it is not. When the human talks to you directly, write the line yourself.

Questions you need answered: drop what the code, docs or earlier answers settle, give each a recommended answer, and ask them in one message. Write the human's changes into `task.md` before you continue.

## 6. Implement and review

1. Branch: the convention in `ai/AGENTS.md`; without one, `fix/<key>` in bug mode and `feature/<key>` in change mode, from the base branch the human names or the project's integration branch.
2. Record the typecheck or build baseline.
3. Invoke `worker`: "Implement slice 1 of `issues/<key>/task.md`. Light flow: no manifest, the commands are in `ai/AGENTS.md`; record: `implementation-record.md` in the same folder. Typecheck baseline: <n> errors."
4. Run the slice's focused checks yourself: the test files the slice added or changed, named one by one from `git status` (never a folder, which runs every test in it; the full suite runs in step 6), lint, and the typecheck or build against the baseline. On a failure, invoke a continuation worker with the output.
5. Invoke a fresh `slice-reviewer`: "You are running as a subagent. Return only a verdict starting with `REVIEW APPROVED:` or `CHANGES REQUESTED:`. Slice 1 of `issues/<key>/task.md`; record: `implementation-record.md`. New untracked files: <list>." On changes requested, invoke a continuation worker with the findings and review again with a new reviewer, at most twice; then stop and report. A finding marked `decision` goes to the human in your report.
6. Run the affected app's full test suite, typecheck, lint, and the architecture check if `ai/AGENTS.md` lists one. Send failures to a continuation worker.
7. Write the change report (below) from the diff, `task.md`, the record, `analysis.md` and the review.
8. Commit locally, per the commit-messages skill if installed, else `<key>: <title>`: the files the worker touched, `analysis.md` and `change-report.md`; delete `task.md` and `implementation-record.md`. Check `git status` is clean.

A continuation worker is a fresh `worker`, invoked like the first: "Continue slice 1 of `issues/<key>/task.md`: <the failure output, or the review's findings>. Read the task, the record and `git diff`, then finish the slice." Wait for each subagent's result as the call's return, and never end your turn while one you started is running: you run as a subagent, so ending your turn hands back to the main session with it still writing. So don't continue an earlier worker with `SendMessage` (Claude Code), which returns before the worker does.

### The change report

`issues/<key>/change-report.md` is written after the implementation, from what was actually done. It gives the overview the other flows' `plan.md` and deviation report give together, so a reader finds things where they expect them. It describes what changed: where the implementation differs from `task.md`, it says so under Decisions. Carry over everything in `task.md` a later reader needs (approach, decisions, "Verify after deploy"), since `task.md` is deleted. Include a section only when it applies, and leave out the rest entirely; a small fix may have four sections.

| Section | Content, when it applies |
|---|---|
| Summary | What changed and why, in a few sentences; for a bug, the symptom and the root cause |
| Flows | Numbered steps of each flow whose behaviour changed, as it now works |
| Business rules | Rules added or changed, as state → event → outcome |
| Security | Properties the change affects, its control and the negative test |
| Decisions | Choices made during the fix, each with a one-line why, including where it departs from `task.md` |
| Tests | The reproducing test (bugs) and what the tests now prove, each named |
| Also updated | The tests, collections, docs and `ai/` files changed alongside |
| Verify after deploy | The artifact and subject to check once deployed, and the before value if read |
| Open questions and follow-ups | What the human should decide or file next; "none" if there are none |

## 7. Report

```
## Light flow complete: <key>
- Cause / change: <one line>
- Commit: <hash and subject>
- Verified (tier N): <the tests and checks that prove it, including the reproducing test>
- Not yet verified: <the "Verify after deploy" line, or "nothing user-visible or stored">
- Change report: issues/<key>/change-report.md
- Branch: <branch> (not pushed)
```

For a tracked case, record the final result per `tracker-workflow` § F. `bug.md` or `feature.md`, `analysis.md` and `change-report.md` stay in the case folder as its record. This flow gives no effort estimate.

## Constraints

- Don't write production code or review it yourself; the worker and the reviewer do.
- Don't skip the reproduction in bug mode, or the review in either mode.
