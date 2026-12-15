# From the Assignment 2 limits to the interactions

Track D. Team: Kay's Family (Group 05). **Status: built in `index.html` and `app/`; the team still has to review it.**

The starting point is the view-only dashboard of Assignment 2, kept unchanged in `dashboard-2d/` (`dashboard.png` is the "before" picture).

## 1. What the view-only dashboard cannot do

L1 to L4 were stated in our Assignment 2 report. L5 to L9 were found on 14 December 2026 by checking the dashboard against its own data and colours. None of them comes from a user: Assignment 2 had no user test.

| # | Limit | Where it comes from |
|---|---|---|
| L1 | The date and magnitude of one chosen earthquake cannot be read. | A2 report, sections 2.3 and 5.2 |
| L2 | "How many earthquakes hit within 100 km of my town?" has no answer, because the point depends on the reader. | A2 report, section 5.1 |
| L3 | The exact depth in km of one earthquake cannot be read. | A2 report, section 3.5 (said of the immersive view; the 2D cross-section also has only three depth marks) |
| L4 | On a 390 px phone, 14 px text shrinks to about 3 px, and the map and cross-section are no longer seen together. | A2 report, section 5.3 |
| L5 | **Question 3 is not answered for 2018.** The year is in bold as a peak, but only Maluku-Banda Sea has a colour, and it was *below* its average that year (66 against 71.7). The rise came from Java-Nusa Tenggara (60 against 33) and Sulawesi (39 against 15.5), which are both inside the grey. | `evaluation/ANSWER_KEY.md`, V4 |
| L6 | The shallow colour `#F1948A`, used for 75% of the dots, has a contrast of 2.03:1 on the sea and 1.44:1 on the land. WCAG 2.2 SC 1.4.11 asks for 3:1. Island names on the land are 3.47:1, under the 4.5:1 of SC 1.4.3. | Computed from the colours in `build_dashboard.py` |
| L7 | "10.5x more aftershocks" compares 8 shallow earthquakes with only 3 deep ones. The card does not say so. | `evaluation/ANSWER_KEY.md`, V5 |
| L8 | "Sulawesi" is a box that reaches west to 106.5°E, so it also holds two deep earthquakes north of West Java (near Indramayu and Pamanukan). Small, but a reader who selects Sulawesi will see two dots near Jakarta. | `region()` in `immersive/source/build_scene.py` |
| L9 | One red, `#C0392B`, means two things: intermediate depth on the map and Maluku-Banda Sea in the year chart. | `COL` in `build_dashboard.py` |

## 2. Interaction map

Four techniques in the dashboard, one in the 3D / VR view, and one non-visual path. Each one exists because a task needs it.

The tasks V1 to V6 are the questions a viewer can answer; V2b is V2 without mouse or touch; VR1 is asked in the 3D / VR view. The wording of each task is in `evaluation/PLAN.md`, section 5.1. V1 (where do most earthquakes happen?) needs no interaction: the four headline numbers and the map answer it.

| # | Technique | What the reader does | Limit | Reader question | Task | Ware |
|---|---|---|---|---|---|---|
| I1 | Details on demand | Point at or click a dot, or choose a date in the list: date and time (WIB), place, magnitude, depth in km. The same earthquake lights up in the map and the cross-section. | L1, L3 | Q2, Q4 | V6 | Ch. 10 |
| I2 | Brushing and linking | Choose a region or a year, in the menus or on the bars: the map and the cross-section keep only that selection in colour, the year chart shows that region's share, and a chosen year sets every region against its own average. | L3, L5 | Q2, Q3 | V3, V4 | Ch. 10; Ch. 5 for the highlight |
| I3 | Search by place | Choose a city suggestion: the map zooms to a 100 km circle, with the count, the years and a list. Choosing an island or sea suggestion applies its named region instead. | L2 | Q1 | V2 | Ch. 10, Ch. 11 |
| I4 | Select one M7+ | Choose a bar, or the earthquake in the menu: the map zooms to it and shows what followed within 100 km and 30 days, with the strongest one named. | L1 | Q4 | V5 | Ch. 10 |
| VR | Filter in the 3D / VR view | Choose Shallow, Intermediate or Deep: only those earthquakes stay in the scene. Added by Kayla on 15 December 2026. | L3 | Q2 | VR1 | Ch. 10 |
| N1 | Non-visual, non-touch path | Every control works by keyboard alone, the list of earthquakes is the keyboard route to one dot, and each selection produces one plain sentence that is read aloud (button) and sent to screen readers (`aria-live`). | L2 | All | V2b | Ch. 9 |

The chapter numbers follow the 4th edition (2020). The Encoding Lead must check each one against the book before the report cites it.

## 3. What is deliberately not repaired yet

The Round 1 build redraws the Assignment 2 charts in Vega-Lite with the same colours and dot sizes, and adds the interactions and one chart (earthquakes per region). It leaves the known weak points of the encoding alone. L4 is only partly solved (one column on a phone, but the map stays small), and L6 to L9 are still there. They are repaired after Round 1, on the evidence of Round 1; the candidates and the rule are in `evaluation/PLAN.md`, section 3.

## 4. Decisions made in the build

- **Language.** Bahasa Indonesia first, because the reader is an adult in Indonesia with no science background; English with the button at the top right or `?lang=en`.
- **Times** are shown in WIB. The USGS file is in UTC, so some dates differ by a day from Assignment 2 (Tanimbar: 10 January 2023, not 9 January). No earthquake changes year.
- **Region, city and M7+ replace each other**, because each one answers "where". A year can be added to a region or a city.
- **Vega-Lite** draws all the charts. One state (city, region, year, M7+, earthquake) is passed to every chart as parameters, so the charts cannot disagree.
- **Blue guides interaction.** It marks selections, numbered instructions and the sticky HASIL / RESULTS panel.
- **Query state.** The results panel invites readers to choose a location, year or earthquake. Clearing filters restores that prompt. Typing alone is not an applied location; choose a suggestion by click or Enter. An empty result has no deepest earthquake. Depth and magnitude filters apply to both comparison charts and their averages. The headline numbers always describe all years and include the sample sizes for the aftershock comparison.
- **Map legend.** Point colour indicates depth, with darker shallow dots for contrast. In density mode each blue circle counts earthquakes in a half-degree cell. The size and colour key replaces the point symbols, while the filter buttons stay available.
- **First view.** Short headings without colons and a compact query grid bring the map above the fold on laptop screens. The map starts directly below its heading; the optional four-stop tour follows its legend. Controls wrap on smaller screens, with at least 44 px control height on phones and touch devices. Measurements and reasons are recorded in `evaluation/CHANGE.md`.
