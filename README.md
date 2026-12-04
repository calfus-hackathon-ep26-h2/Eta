<p align="center">
  <img src="assets/hero.svg" alt="UndoGraph — an agent fails halfway and the four writes that already landed are undone in reverse order." width="100%">
</p>

# UndoGraph

**Safe, approved, verified undo for what AI agents do in the real world.**

Calfus Hackathon EP26 · Track: Reversible Actions

## The problem
AI agents now take real actions: charging cards, granting access, creating users. When a call times out, agent platforms often retry it automatically, so a payment that actually went through can be charged twice, and nothing in the run history shows it. Nothing can safely take a real-world action back either.

## What UndoGraph does
- **Spots silent repeats.** Every action leaves a receipt, so a retry that repeats an earlier action is caught.
- **Undoes safely.** Each action has a tested way to reverse it. Before undoing, UndoGraph checks that nobody has changed the record since.
- **Keeps a human in charge.** Every undo is approved by a person, and the result is verified against the real system.
- **Keeps the audit trail.** Nothing is erased. The original action, the undo and who approved it all stay on record.

## Demo
_Coming soon._

## Team
Aman · Himanshu · Madhura · Praveen ·  Harshal · Gaurav · Shreya
