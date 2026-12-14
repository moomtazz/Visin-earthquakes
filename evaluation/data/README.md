# The two data files

One participant is one session; one task by one participant is one trial. Plain CSV, comma separator, UTF-8. Only rows from sessions that really took place. No name, NRP, phone number, e-mail, photo or voice recording, here or anywhere in this public repository.

`trials.csv` keeps the Assignment 3 columns. `sessions.csv` keeps most of them: `phase` is now `round`, `model_visitor` is `model_reader`, `first_time_in_building` and `condition_order` are gone, and `build_commit` and `input_used` are new. If My ITS Classroom gives a fixed format, that format wins.

| sessions.csv | What to write |
|---|---|
| `session_id` | `P01` pilot, `S01`–`S05` Round 1, `S06`–`S08` Round 2 |
| `round` | `pilot`, `1` or `2` |
| `date`, `start_time` | `2026-12-15`, `09:30` (WIB) |
| `setting` | place type and device, e.g. `canteen, laptop 14 inch` |
| `build_commit` | short hash of the build that was tested |
| `model_reader` | `M1`, `M2`, `M3` or `none` |
| `input_used` | `trackpad`, `mouse`, `touch`, `keyboard`, `screen reader` |
| `age_18_plus`, `not_in_ea234506`, `consent_verbal` | all must be `yes` |
| `team_present` | GitHub usernames, separated by spaces |
| `notes` | recruited or intercepted, anything unusual, closing comments. Quote text that has a comma. |

| trials.csv | What to write |
|---|---|
| `session_id`, `task_id` | `S03`, `V2` |
| `condition` | `round1-build` or `round2-build` |
| `attempt_order` | 1 for the first task of the session, and so on |
| `success` | `1`, `0.5` or `0`, by PLAN.md section 5 |
| `time_s` | seconds to the answer or to giving up |
| `errors` | PLAN.md rule A8 |
| `seq` | 1 to 7 |
| `observation` | what they did and said |
