# Student Result Management System (Lab 14 Capstone)

An interactive web application written in **HTML, CSS, and JavaScript** that implements the complete **Lab 14 Capstone: Student Result Management System** specification (originally defined for Python).

## Files

- `index.html` — Semantic HTML5 layout with all 6 menu views and live output console
- `styles.css` — Responsive Vanilla CSS design system
- `app.js` — All 9 required functions, validation logic, state management, and `localStorage` persistence

## How to Run

Open `index.html` directly in any modern web browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

## Implemented Menu Options

1. **Add a student** — Enter student name and marks for `Math`, `Physics`, and `English` (0–100). Marks outside 0–100 are rejected with clear error messages (includes a quick **Test Invalid Mark (140)** button for Omar's test case).
2. **Show all results** — Displays all records in a formatted table and mirrors the exact one-line console format (`No records yet.` when empty).
3. **Search a student** — Case-insensitive lookup by name with quick-pick chips, showing the student's card or `Student not found.`.
4. **Class summary** — Displays total students, class average, highest/lowest percentage (with names), pass/fail counts, unique grades obtained (`Set`), and per-grade counts (dictionary object).
5. **Grade chart** — Displays a visual bar chart and CLI star chart (`A` through `F`, one `*` per student) built with nested loops.
6. **Exit** — Displays `Program ended.` and closes the session cleanly with an option to return to the menu.

## Required Functions Mapping

| Function / Constant | Concept Used |
| --- | --- |
| `SUBJECTS` | Frozen array (tuple equivalent): `["Math", "Physics", "English"]` |
| `get_grade(percentage)` | `if / else if / else` |
| `calculate_percentage(marks, max_per_subject = 100)` | Default parameter, arithmetic |
| `get_status(marks, percentage)` | Nested `if` (percentage ≥ 50 and every mark ≥ 33) |
| `read_marks(rawMarks)` | `for` loop over `SUBJECTS` and `while` loop with `break` |
| `add_student(records, name, rawMarks)` | List (array) & dictionary (object) per record |
| `show_all(records)` | Loop, formatted line output, empty-state handling |
| `search_student(records, queryName)` | Loop and case-insensitive match |
| `class_summary(records)` | `Set` for unique grades & object dictionary for counts |
| `grade_chart(records)` | Nested `for` loops for A–F star chart |

## Test Data (Lab 14 PDF)

| Student | Math | Physics | English | Percentage | Grade | Status |
| --- | ---: | ---: | ---: | ---: | :---: | :---: |
| Ali | 80 | 70 | 90 | 80.0 | A | Pass |
| Sara | 70 | 60 | 65 | 65.0 | C | Pass |
| Zain | 55 | 45 | 50 | 50.0 | D | Pass |
| Hina | 90 | 95 | 85 | 90.0 | A | Pass |
| Omar | 40 | 30 | 50 | 40.0 | F | Fail |

Expected summary: Total `5`, Average `65.0`, Highest `Hina (90.0)`, Lowest `Omar (40.0)`, Passed `4`, Failed `1`, Grades `['A', 'C', 'D', 'F']` (`A: 2`, `C: 1`, `D: 1`, `F: 1`).
