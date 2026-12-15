# Evaluation plan

**Status: written on 14 December 2026 and matched to the team's Google Sheet on 15 December 2026, before any session**, so that the tasks and success rules are on record before any data exists. Later changes go under section 10.

The method is the one we used in Assignment 3 (screening, fixed task cards, 1 / 0.5 / 0 scoring, Single Ease Question, coded participants), adapted from the kiosk to the dashboard. The Assignment 3 results are about the kiosk and are **not** evidence for this project.

## 1. Question

**Primary (user performance, Lam et al. 2012):** Can adults with no science background use the added interactions to answer questions the view-only dashboard could not answer?

**Secondary (communication through visualization):** What do they think the dashboard is telling them before they touch it?

## 2. Rounds

| | Round 1 | Round 2 |
|---|---|---|
| Participants | 5 (`S01`–`S05`) | 3 (`S06`–`S08`), nobody from Round 1 |
| Build | commit `57c3780`: the Assignment 2 charts **plus the interactions**, with Kayla's additions of 15 December 2026 (density mode, zoom, a tour of four findings, depth and magnitude filters, a link to the 3D / VR view) | the same build after the repair |
| Purpose | find what fails, in the interactions and in the old encoding | check whether the repair fixed it |

Before Round 1, run one pilot (`P01`) to test the cards and the stopwatch. It does not count among the 5.

The order is fixed: **add the interactions, Round 1, repair, Round 2.** Note the commit hash of the build in every session.

Both rounds use the same tasks, wording, order, limits and scoring, so the two rounds can be compared. The data do not change, so the answers do not change either.

Three people are a check, not a test. Report counts ("3 of 3"), not percentages or significance.

## 3. From Round 1 to the repair

1. List every finding with the number of participants it touched and the task.
2. Rank them: first what made a task fail, then what made it slow or wrong at the first try, then complaints.
3. Repair the top finding, and others if time allows. **At least one specific change.**
4. Write finding, change, reason (with the Ware chapter) and check in `evaluation/CHANGE.md`.

We already know these weak points of the Assignment 2 encoding (`docs/INTERACTION_MAP.md`, section 1). They are written here before the data, so that we can say honestly which ones the users found and which ones only we found.

| Known weak point | What we would see in Round 1 | Repair |
|---|---|---|
| L4 map very small on a phone | M2 cannot hit the intended dot, or pinches to zoom | taller map and zoom on a phone |
| L6 pale shallow dots, low-contrast labels | misses dots, says the text or the dots are faint | darker shallow colour (3:1), darker labels (4.5:1), larger text |
| L7 10.5x rests on 8 and 3 earthquakes | repeats "10.5 times" as a certain fact in V1 | write the sample sizes beside it |
| L8 two earthquakes off West Java counted as Sulawesi | asks why Sulawesi has dots near Jakarta | cut the box at its western edge |
| L9 one red for two meanings | reads the red in the year chart as depth | another colour for the region |

A weak point nobody runs into is reported as a known limit, not as a user finding.

## 4. Participants

Adults (18+), not enrolled in EA234506, who give verbal consent. The reader is an adult **with no science background**, so engineering and science students are a poor match. In Assignment 3, 11 of 12 main participants were recruited, and most were ITS students. This time, at least 3 of the 5 and 2 of the 3 must be M1 or M2: for example administrative staff, canteen or security staff, family, or friends in non-science programmes.

| Code | Model reader |
|---|---|
| M1 | Adult with no science background, reading on a laptop with a mouse or trackpad. |
| M2 | Adult with no science background, reading on a phone. |
| M3 | Adult with a science or engineering background. Kept as a contrast: if M3 succeeds and M1 and M2 fail, the problem is the wording or the chart literacy we assume; if all fail, it is the interaction or the layout. |

Include at least one M2 in each round. Anyone who normally uses a keyboard only or a screen reader is very welcome: note it in `input_used`. Testing V2b with sighted people shows that the path works, not that it serves blind readers, and the report must say so.

## 5. Tasks

Fixed order, because every task after V1 teaches the participant something about the display. Correct answers are in `ANSWER_KEY.md`, computed from the data. The exact wording read aloud is in section 5.1, and the same text is in `protocol/script.md` and in `User-Test-Question.xlsx` (sheet Pertanyaan). The wording keeps some English terms (region, magnitude, aftershock, Flores Sea); if a participant asks what one means, note it as a finding and do not explain it.

| Task | Question | Serves | Interaction | Limit | 1 | 0.5 | 0 |
|---|---|---|---|:-:|---|---|---|
| V1 | What is this telling you? (no touching) | Q1 | none | 30 s | says strong earthquakes are mostly in the east, or Maluku-Banda Sea | says it is about earthquakes in Indonesia, no pattern | anything else |
| V2 | How many earthquakes within 100 km of Ambon? | Q1 | I3 search | 60 s | 18 | finds Ambon, reads another number | anything else |
| V3 | How deep was the deepest earthquake in Sumatra? | Q2 | I2 region | 60 s | 245–265 km | 200–300 km | anything else |
| V4 | 2018 was busier than usual: which region rose most above its own average? | Q3 | I2 year | 90 s | Java-Nusa Tenggara | Sulawesi | anything else |
| V5 | Strongest earthquake that followed the Ternate M7.1 of November 2019 | Q4 | I4 M7+ | 90 s | M6.0 | gives the count (33) | anything else |
| V6 | Exact date and time of the big Flores Sea earthquake of 2021 | Q4 | I1 details | 90 s | 14 December 2021 and 10:20 WIB | one of the two | neither |
| V2b | How many within 100 km of Bengkulu, **without mouse or touch**, with the sentence read aloud | Q1 | N1 | 120 s | 32 | gets to Bengkulu, wrong number | anything else |
| VR1 | In the 3D / VR view, after choosing Deep: under which area are most deep earthquakes? | Q2 | VR depth filter | 90 s | around Java – Flores – Banda Sea | names only central Indonesia | anything else |

### 5.1 Wording read aloud

Read exactly as written, the same for everyone. If one of these changes, change it in `protocol/script.md` and `User-Test-Question.xlsx` too, and record it in section 10.

| Task | Limit | Read aloud (Bahasa Indonesia) |
|---|:-:|---|
| V1 | 30 s | "Silakan lihat dulu tanpa menyentuh apa pun. Menurut Anda, apa yang ingin disampaikan dashboard ini?" |
| V2 | 60 s | "Sekarang dashboard boleh digunakan. Ada berapa gempa dalam radius 100 km dari Ambon?" |
| V3 | 60 s | "Di Sumatera, berapa kedalaman gempa yang paling dalam?" |
| V4 | 90 s | "Pada 2018, region mana yang jumlah gempanya paling naik dibanding rata-rata region tersebut?" |
| V5 | 90 s | "Pada November 2019 ada gempa M7,1 dekat Ternate. Berapa magnitude aftershock terbesarnya?" |
| V6 | 90 s | "Kapan gempa besar di Flores Sea tahun 2021 terjadi? Sebutkan tanggal dan jamnya." |
| V2b | 120 s | "Sekarang hanya gunakan keyboard. Ada berapa gempa dalam radius 100 km dari Bengkulu? Boleh memakai tombol Bacakan." |
| VR1 | 90 s | "Sekarang di tampilan VR, klik Deep. Gempa dalam paling banyak berada di bawah daerah mana?" |

After every task: "Secara keseluruhan, tugas tadi terasa bagaimana? 1 = sangat sulit sampai 7 = sangat mudah." At the end: "Bagian mana yang paling membingungkan? Dan kalau boleh mengubah satu hal dari tampilan ini, apa yang akan Anda ubah?"

V6 asks for the time of day because the menu of M7+ earthquakes already shows the date and the magnitude; the time is only in the details of the dot.

V2 and V2b ask the same question about two cities, so the touch path and the non-touch path can be compared. V2b comes last, so some of its ease is practice. M2 participants do V2b on the laptop. **Run the session in Microsoft Edge with internet**: the Indonesian voice of V2b comes from an online service, and the VR view of VR1 loads A-Frame from the internet. Try the read-aloud button and the VR view before the participant arrives.

VR1 comes last and uses the 3D / VR view that Kayla added on 15 December 2026. Its buttons are in English (Shallow, Deep); a participant who stumbles on that is a finding.

An answer can be read from the sentence under the controls, from a chart, or from the list. All count. Note which one was used, because that shows where people look.

## 6. Rules fixed now

| # | Case | Rule |
|---|---|---|
| A1 | Correct answer after the limit | 0. Still write the answer and the time. |
| A2 | Gives up | 0, note `gave up`, write the time. |
| A3 | Someone else says or points at the answer | 0, note `helped`. |
| A4 | Right place named another way ("Lombok", "NTB" for Java-Nusa Tenggara) | 1 if it can only mean one region on the display. |
| A5 | Knew the answer already (for example from the news) | Ask "Anda tahu dari layar atau sudah tahu?" If already known: note `prior knowledge` and leave it out of the success count. |
| A6 | The build crashes or the network drops | Note `interrupted`, leave it out, reload, repeat the task once. |
| A7 | The participant finds the answer without the intended interaction | Score it normally, note `other route: …`. This is a finding. |
| A8 | Error count | Each wrong answer said aloud, and each wrong control used before the right one. |

## 7. Measures

| Measure | How | Column |
|---|---|---|
| Success | the rules above | `trials.success` |
| Time | stopwatch, from the end of the question to the answer. **One person does only this** | `trials.time_s` |
| Errors | A8 | `trials.errors` |
| Ease | Single Ease Question, 1–7, after every task | `trials.seq` |
| What happened | what they tried first, where they hesitated, what they said | `trials.observation` |

## 8. What Assignment 3 taught us

| What went wrong in Assignment 3 | What we do now |
|---|---|
| No pilot was run | `P01` before `S01` |
| Time was missing in most main trials, so the speed question could not be answered | A separate timekeeper; check the sheet before the participant leaves |
| One SEQ score was lost | Same check |
| Some sessions had no class running, and one used a screenshot | Same live build, same commit, for everyone in a round |
| A check participant had already seen the old version | Round 2 uses only new people |
| Standing distance was planned but not recorded consistently | Only measures that have a column are planned |

## 9. What we expect, and what would prove us wrong

To be confirmed by the team before Round 1.

- V2 and V6 succeed for at least 4 of 5. Wrong if people do not discover that a city can be searched or that dots can be opened.
- V4 is the hardest, because "above its own average" needs a comparison. Wrong if V5 or V2b has a lower SEQ.
- V2b takes longer than V2 but succeeds as often. Wrong if it fails for 2 or more of 5.
- VR1 succeeds for at least 3 of 5. Wrong if people cannot find the Deep button or do not see where the dots are.

## 10. Deviations from the plan

None yet.
