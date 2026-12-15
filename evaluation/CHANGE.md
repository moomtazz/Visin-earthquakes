# Change after Round 1

**Status: not started.** `evaluation/FINDINGS.md` does not exist yet, and `trials.csv` has no rows. Nothing in `app/` or `index.html` may change until Round 1 is finished (build `57c3780`). This file is filled in after that, following `PLAN.md` section 3.

## 1. Repair (at least one specific change)

| | |
|---|---|
| Finding | _the top item of `FINDINGS.md`: what happened, how many of 5 participants, which task_ |
| Change | _what was changed in `app/`, with the commit hash_ |
| Reason | _why this change should fix it, with the Ware chapter (4th edition, 2020; check the number against the book)_ |
| Check | _how Round 2 (S06–S08) will show it worked: which task, which measure_ |

Known weak points to compare with the findings (from `PLAN.md` section 3): L4, L6, L7, L8, L9. Report which ones users found and which only we found. A weak point nobody ran into is a known limit, not a user finding.

## 2. VR scene: keep the Final Project version, or go back to view-only?

Since Assignment 2 (`9ef4e0c`) the scene in `immersive/source/` has a Shallow / Intermediate / Deep filter (`click` listeners, about 600 changed lines). `tools/check_submission.py` therefore warns "The scene must be view-only". That rule belongs to Assignment 2.

| | Keep the filter | Go back to `9ef4e0c` |
|---|---|---|
| Task VR1 | still possible: it needs the Deep button | VR1 cannot be asked |
| Limit L3 (exact depth, depth groups in 3D) | answered | not answered |
| Check warning | stays, expected | gone |
| Assignment 2 hand-in | still in git at `9ef4e0c` | restored in the repo |

**Recommendation: keep the filter.** The Final Project asks for interaction, VR1 depends on it, and the view-only scene is not lost: it is `9ef4e0c`. **Decision: _to be confirmed by Kayla._** If it is kept, nothing changes in the code, and the warning is already explained in `README.md`.
