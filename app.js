// ============================================================================
// Lab 14 Capstone: Student Result Management System (JavaScript Port)
// Implements all 9 required functions, tuple/list/dictionary/set equivalents,
// control structures (if-elif-else, nested if, for, while + break, nested loops),
// and interactive DOM UI with exact CLI output mirroring.
// ============================================================================

// Tuple equivalent (immutable array of subjects)
const SUBJECTS = Object.freeze(["Math", "Physics", "English"]);
const ALL_GRADES = Object.freeze(["A", "B", "C", "D", "F"]);
const STORAGE_KEY = "ist_lab14_student_records_v1";

// Official test data from Lab 14 PDF (page 3)
const SAMPLE_STUDENTS = [
  { name: "Ali", marks: [80, 70, 90] },
  { name: "Sara", marks: [70, 60, 65] },
  { name: "Zain", marks: [55, 45, 50] },
  { name: "Hina", marks: [90, 95, 85] },
  { name: "Omar", marks: [40, 30, 50] }
];

// ============================================================================
// 1. Core Required Functions (matching Lab 14 specification)
// ============================================================================

/**
 * Returns letter grade using if / else if / else.
 * A >= 80, B >= 70, C >= 60, D >= 50, else F
 */
function get_grade(percentage) {
  if (percentage >= 80) {
    return "A";
  } else if (percentage >= 70) {
    return "B";
  } else if (percentage >= 60) {
    return "C";
  } else if (percentage >= 50) {
    return "D";
  } else {
    return "F";
  }
}

/**
 * Calculates percentage from marks array.
 * max_per_subject defaults to 100 (default argument).
 */
function calculate_percentage(marks, max_per_subject = 100) {
  let total = 0;
  for (let i = 0; i < marks.length; i++) {
    total += marks[i];
  }
  const maxTotal = marks.length * max_per_subject;
  if (maxTotal === 0) {
    return 0;
  }
  return Number(((total / maxTotal) * 100).toFixed(1));
}

/**
 * Returns "Pass" only if percentage >= 50 AND every mark >= 33; else "Fail".
 * Uses a nested if as required by the specification.
 */
function get_status(marks, percentage) {
  if (percentage >= 50) {
    let allPassed = true;
    for (let i = 0; i < marks.length; i++) {
      if (marks[i] < 33) {
        allPassed = false;
        break;
      }
    }
    if (allPassed) {
      return "Pass";
    } else {
      return "Fail";
    }
  } else {
    return "Fail";
  }
}

/**
 * Validates and parses marks for each subject in the SUBJECTS tuple.
 * Uses a for loop over SUBJECTS and a while loop with break for validation.
 * Returns { ok, marks, errors } where marks is the validated numeric list.
 */
function read_marks(rawMarks) {
  const marks = [];
  const errors = {};
  let hasError = false;

  for (let i = 0; i < SUBJECTS.length; i++) {
    const subject = SUBJECTS[i];
    const key = subject.toLowerCase();
    const rawValue = rawMarks[i];

    // while loop with break checks validity of the entered mark
    let attemptValid = false;
    while (true) {
      const trimmed = String(rawValue ?? "").trim();
      if (trimmed === "") {
        errors[key] = `${subject} mark is required.`;
        break;
      }
      const value = Number(trimmed);
      if (Number.isNaN(value) || value < 0 || value > 100) {
        errors[key] = `Invalid ${subject} mark (${trimmed}). Enter a value between 0 and 100.`;
        break;
      }
      marks.push(value);
      attemptValid = true;
      break;
    }

    if (!attemptValid) {
      hasError = true;
    }
  }

  return {
    ok: !hasError,
    marks,
    errors
  };
}

/**
 * Option 1: Adds a student record dictionary to the records list.
 */
function add_student(records, name, rawMarks) {
  const cleanName = String(name ?? "").trim();
  const markCheck = read_marks(rawMarks);
  const errors = { ...markCheck.errors };

  if (cleanName === "") {
    errors.name = "Student name is required.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, record: null };
  }

  const percentage = calculate_percentage(markCheck.marks);
  const grade = get_grade(percentage);
  const status = get_status(markCheck.marks, percentage);

  // Dictionary (JS Object) for each student record
  const record = {
    name: cleanName,
    marks: markCheck.marks,
    percentage,
    grade,
    status
  };

  records.push(record);
  return { ok: true, errors: {}, record };
}

/**
 * Formats a single student record exactly like the PDF CLI output.
 * Example: Ali | Marks: [80, 70, 90] | Percentage: 80.0 | Grade: A | Status: Pass
 */
function format_record_line(record) {
  return `${record.name} | Marks: [${record.marks.join(", ")}] | Percentage: ${record.percentage.toFixed(1)} | Grade: ${record.grade} | Status: ${record.status}`;
}

/**
 * Option 2: Returns formatted output for all records or "No records yet."
 */
function show_all(records) {
  const lines = ["--- All Results ---"];
  if (records.length === 0) {
    lines.push("No records yet.");
  } else {
    for (let i = 0; i < records.length; i++) {
      lines.push(format_record_line(records[i]));
    }
  }
  return {
    records: [...records],
    text: lines.join("\n")
  };
}

/**
 * Option 3: Searches student records by name (case-insensitive).
 */
function search_student(records, queryName) {
  const cleanQuery = String(queryName ?? "").trim().toLowerCase();
  if (cleanQuery === "") {
    return {
      found: false,
      record: null,
      text: "Student not found."
    };
  }

  for (let i = 0; i < records.length; i++) {
    if (records[i].name.toLowerCase() === cleanQuery) {
      const rec = records[i];
      return {
        found: true,
        record: rec,
        text: `--- Search Result ---\n${format_record_line(rec)}`
      };
    }
  }

  return {
    found: false,
    record: null,
    text: `--- Search Result ---\nStudent not found.`
  };
}

/**
 * Option 4: Builds class summary using a Set (grades obtained) and Dictionary (grade counts).
 */
function class_summary(records) {
  const lines = ["--- Class Summary ---"];
  if (records.length === 0) {
    lines.push("No records yet.");
    return { empty: true, text: lines.join("\n") };
  }

  const totalStudents = records.length;
  let totalPercentage = 0;
  let highest = records[0];
  let lowest = records[0];
  let passed = 0;
  let failed = 0;

  // Set for unique grades obtained & Dictionary object for grade counts
  const gradesObtainedSet = new Set();
  const gradeCounts = {};

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    totalPercentage += rec.percentage;

    if (rec.percentage > highest.percentage) {
      highest = rec;
    }
    if (rec.percentage < lowest.percentage) {
      lowest = rec;
    }

    if (rec.status === "Pass") {
      passed += 1;
    } else {
      failed += 1;
    }

    gradesObtainedSet.add(rec.grade);
    gradeCounts[rec.grade] = (gradeCounts[rec.grade] || 0) + 1;
  }

  const classAverage = totalPercentage / totalStudents;
  const gradesObtained = Array.from(gradesObtainedSet).sort();

  lines.push(`Total students: ${totalStudents}`);
  lines.push(`Class average: ${classAverage.toFixed(1)}`);
  lines.push(`Highest: ${highest.name} (${highest.percentage.toFixed(1)})`);
  lines.push(`Lowest: ${lowest.name} (${lowest.percentage.toFixed(1)})`);
  lines.push(`Passed: ${passed}`);
  lines.push(`Failed: ${failed}`);
  lines.push(`Grades obtained: [${gradesObtained.map((g) => `'${g}'`).join(", ")}]`);

  for (let i = 0; i < gradesObtained.length; i++) {
    const g = gradesObtained[i];
    lines.push(`Grade ${g} : ${gradeCounts[g]}`);
  }

  return {
    empty: false,
    totalStudents,
    classAverage,
    highest,
    lowest,
    passed,
    failed,
    gradesObtained,
    gradeCounts,
    text: lines.join("\n")
  };
}

/**
 * Option 5: Generates grade chart using nested loops (one "*" per student).
 */
function grade_chart(records) {
  const rows = [];
  const lines = ["--- Grade Chart ---"];

  // Outer loop over grades A, B, C, D, F
  for (let i = 0; i < ALL_GRADES.length; i++) {
    const grade = ALL_GRADES[i];
    let stars = "";
    let count = 0;

    // Inner loop over student records
    for (let j = 0; j < records.length; j++) {
      if (records[j].grade === grade) {
        stars += "*";
        count += 1;
      }
    }

    rows.push({ grade, count, stars });
    lines.push(`${grade} | ${stars}`);
  }

  return {
    rows,
    total: records.length,
    text: lines.join("\n")
  };
}

// ============================================================================
// 2. Application State & Persistence
// ============================================================================

let studentRecords = [];
let activeView = "add";

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentRecords));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function loadInitialRecords() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        studentRecords = parsed;
        return;
      }
    }
  } catch {
    // Fall back to sample test data
  }
  loadSampleData(false);
}

function loadSampleData(logAction = true) {
  studentRecords = [];
  for (let i = 0; i < SAMPLE_STUDENTS.length; i++) {
    const s = SAMPLE_STUDENTS[i];
    add_student(studentRecords, s.name, s.marks);
  }
  saveRecords();
  updateNavCount();
  if (logAction) {
    appendConsole(
      `Loaded ${SAMPLE_STUDENTS.length} test students from Lab 14 PDF (Ali, Sara, Zain, Hina, Omar).`
    );
    renderActiveView(false);
  }
}

// ============================================================================
// 3. Console Logger Helper
// ============================================================================

const consoleEl = document.getElementById("console-output");

function printMenuBanner() {
  const menu = [
    "=== STUDENT RESULT MANAGEMENT ===",
    "1. Add a student",
    "2. Show all results",
    "3. Search a student",
    "4. Class summary",
    "5. Grade chart",
    "6. Exit"
  ].join("\n");
  consoleEl.textContent = menu;
}

function appendConsole(block) {
  const current = consoleEl.textContent;
  consoleEl.textContent = current ? `${current}\n\n${block}` : block;
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

// ============================================================================
// 4. UI Rendering Helpers
// ============================================================================

function updateNavCount() {
  document.getElementById("nav-record-count").textContent = String(studentRecords.length);
  document.getElementById("all-record-pill").textContent =
    studentRecords.length === 1 ? "1 student" : `${studentRecords.length} students`;
}

function gradeBadgeClass(grade) {
  return `badge badge-grade-${grade.toLowerCase()}`;
}

function statusBadgeClass(status) {
  return status === "Pass" ? "badge badge-pass" : "badge badge-fail";
}

function switchView(viewName, logToConsole = true) {
  activeView = viewName;

  document.querySelectorAll(".menu-tab").forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll(".view").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `view-${viewName}`);
  });

  renderActiveView(logToConsole);
}

function renderActiveView(logToConsole = true) {
  updateNavCount();

  if (activeView === "all") {
    renderAllResults(logToConsole);
  } else if (activeView === "search") {
    renderSearchChips();
  } else if (activeView === "summary") {
    renderClassSummary(logToConsole);
  } else if (activeView === "chart") {
    renderGradeChart(logToConsole);
  } else if (activeView === "exit") {
    renderExitView(logToConsole);
  }
}

function renderAllResults(logToConsole) {
  const result = show_all(studentRecords);
  const emptyEl = document.getElementById("all-empty");
  const wrapEl = document.getElementById("all-table-wrap");
  const tbody = document.getElementById("results-tbody");

  if (result.records.length === 0) {
    emptyEl.classList.remove("hidden");
    wrapEl.classList.add("hidden");
    tbody.innerHTML = "";
  } else {
    emptyEl.classList.add("hidden");
    wrapEl.classList.remove("hidden");
    tbody.innerHTML = "";

    for (let i = 0; i < result.records.length; i++) {
      const rec = result.records[i];
      const tr = document.createElement("tr");

      const nameTd = document.createElement("td");
      nameTd.className = "name-cell";
      nameTd.textContent = rec.name;
      tr.appendChild(nameTd);

      for (let j = 0; j < rec.marks.length; j++) {
        const mTd = document.createElement("td");
        mTd.className = rec.marks[j] < 33 ? "num mark-fail" : "num";
        mTd.textContent = String(rec.marks[j]);
        tr.appendChild(mTd);
      }

      const pctTd = document.createElement("td");
      pctTd.className = "num";
      pctTd.textContent = `${rec.percentage.toFixed(1)}%`;
      tr.appendChild(pctTd);

      const gradeTd = document.createElement("td");
      const gBadge = document.createElement("span");
      gBadge.className = gradeBadgeClass(rec.grade);
      gBadge.textContent = rec.grade;
      gradeTd.appendChild(gBadge);
      tr.appendChild(gradeTd);

      const statusTd = document.createElement("td");
      const sBadge = document.createElement("span");
      sBadge.className = statusBadgeClass(rec.status);
      sBadge.textContent = rec.status;
      statusTd.appendChild(sBadge);
      tr.appendChild(statusTd);

      const actionTd = document.createElement("td");
      actionTd.className = "actions-col";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-btn";
      delBtn.textContent = "Remove";
      delBtn.setAttribute("aria-label", `Remove ${rec.name}`);
      delBtn.addEventListener("click", () => {
        studentRecords.splice(i, 1);
        saveRecords();
        appendConsole(`Removed record: ${rec.name}`);
        renderAllResults(false);
        updateNavCount();
      });
      actionTd.appendChild(delBtn);
      tr.appendChild(actionTd);

      tbody.appendChild(tr);
    }
  }

  if (logToConsole) {
    appendConsole(result.text);
  }
}

function renderSearchChips() {
  const chipsContainer = document.getElementById("search-chips");
  chipsContainer.innerHTML = "";
  if (studentRecords.length === 0) return;

  const label = document.createElement("span");
  label.className = "chip-label";
  label.textContent = "Quick pick:";
  chipsContainer.appendChild(label);

  const uniqueNames = Array.from(new Set(studentRecords.map((r) => r.name)));
  for (let i = 0; i < uniqueNames.length; i++) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "name-chip";
    chip.textContent = uniqueNames[i];
    chip.addEventListener("click", () => {
      document.getElementById("input-search").value = uniqueNames[i];
      executeSearch(uniqueNames[i]);
    });
    chipsContainer.appendChild(chip);
  }
}

function executeSearch(query) {
  const res = search_student(studentRecords, query);
  const resultContainer = document.getElementById("search-result");
  resultContainer.innerHTML = "";

  if (!res.found) {
    const box = document.createElement("div");
    box.className = "not-found-box";
    box.textContent = "Student not found.";
    resultContainer.appendChild(box);
  } else {
    const rec = res.record;
    const card = document.createElement("div");
    card.className = "result-card";

    card.innerHTML = `
      <div class="result-card-top">
        <h3 class="result-student-name"></h3>
        <div class="result-badges">
          <span class="${gradeBadgeClass(rec.grade)}">Grade ${rec.grade}</span>
          <span class="${statusBadgeClass(rec.status)}">${rec.status}</span>
        </div>
      </div>
      <div class="result-marks-row">
        <div class="result-stat">
          <span class="result-stat-label">Math</span>
          <span class="result-stat-val ${rec.marks[0] < 33 ? "text-fail" : ""}">${rec.marks[0]}</span>
        </div>
        <div class="result-stat">
          <span class="result-stat-label">Physics</span>
          <span class="result-stat-val ${rec.marks[1] < 33 ? "text-fail" : ""}">${rec.marks[1]}</span>
        </div>
        <div class="result-stat">
          <span class="result-stat-label">English</span>
          <span class="result-stat-val ${rec.marks[2] < 33 ? "text-fail" : ""}">${rec.marks[2]}</span>
        </div>
        <div class="result-stat">
          <span class="result-stat-label">Percentage</span>
          <span class="result-stat-val">${rec.percentage.toFixed(1)}%</span>
        </div>
      </div>
    `;
    card.querySelector(".result-student-name").textContent = rec.name;
    resultContainer.appendChild(card);
  }

  appendConsole(res.text);
}

function renderClassSummary(logToConsole) {
  const sum = class_summary(studentRecords);
  const emptyEl = document.getElementById("summary-empty");
  const contentEl = document.getElementById("summary-content");

  if (sum.empty) {
    emptyEl.classList.remove("hidden");
    contentEl.classList.add("hidden");
  } else {
    emptyEl.classList.add("hidden");
    contentEl.classList.remove("hidden");

    document.getElementById("sum-total").textContent = String(sum.totalStudents);
    document.getElementById("sum-average").textContent = sum.classAverage.toFixed(1);
    document.getElementById("sum-passed").textContent = String(sum.passed);
    document.getElementById("sum-failed").textContent = String(sum.failed);
    document.getElementById("sum-highest").textContent = `${sum.highest.name} (${sum.highest.percentage.toFixed(1)})`;
    document.getElementById("sum-lowest").textContent = `${sum.lowest.name} (${sum.lowest.percentage.toFixed(1)})`;
    document.getElementById("sum-grades-set").textContent = `[${sum.gradesObtained.map((g) => `'${g}'`).join(", ")}]`;

    const listEl = document.getElementById("sum-grade-counts");
    listEl.innerHTML = "";
    for (let i = 0; i < sum.gradesObtained.length; i++) {
      const g = sum.gradesObtained[i];
      const row = document.createElement("div");
      row.className = "grade-count-row";
      row.innerHTML = `
        <span><span class="${gradeBadgeClass(g)}">Grade ${g}</span></span>
        <span class="grade-count-val">${sum.gradeCounts[g]}</span>
      `;
      listEl.appendChild(row);
    }
  }

  if (logToConsole) {
    appendConsole(sum.text);
  }
}

function renderGradeChart(logToConsole) {
  const chart = grade_chart(studentRecords);
  const emptyEl = document.getElementById("chart-empty");
  const contentEl = document.getElementById("chart-content");

  if (chart.total === 0) {
    emptyEl.classList.remove("hidden");
    contentEl.classList.add("hidden");
  } else {
    emptyEl.classList.add("hidden");
    contentEl.classList.remove("hidden");

    const visualEl = document.getElementById("visual-chart");
    visualEl.innerHTML = "";

    const maxCount = Math.max(1, ...chart.rows.map((r) => r.count));

    for (let i = 0; i < chart.rows.length; i++) {
      const r = chart.rows[i];
      const widthPct = r.count === 0 ? 0 : Math.max(10, (r.count / maxCount) * 100);
      const sharePct = ((r.count / chart.total) * 100).toFixed(0);

      const rowEl = document.createElement("div");
      rowEl.className = "chart-row";
      rowEl.innerHTML = `
        <div class="chart-grade-label">
          <span class="${gradeBadgeClass(r.grade)}">${r.grade}</span>
        </div>
        <div class="chart-track">
          <div class="chart-fill fill-${r.grade.toLowerCase()} ${r.count > 0 ? "has-value" : ""}" style="width: ${widthPct}%">
            ${r.stars}
          </div>
        </div>
        <div class="chart-meta">${r.count} (${sharePct}%)</div>
      `;
      visualEl.appendChild(rowEl);
    }

    document.getElementById("star-chart-pre").textContent = chart.rows
      .map((r) => `${r.grade} | ${r.stars}`)
      .join("\n");
  }

  if (logToConsole) {
    appendConsole(chart.text);
  }
}

function renderExitView(logToConsole) {
  const count = studentRecords.length;
  document.getElementById("exit-summary-text").textContent =
    `Session finished cleanly with ${count} ${count === 1 ? "student record" : "student records"} saved in your browser.`;
  if (logToConsole) {
    appendConsole("Program ended.");
  }
}

// ============================================================================
// 5. Add Student Form & Live Calculation Preview
// ============================================================================

const nameInput = document.getElementById("input-name");
const mathInput = document.getElementById("input-math");
const physicsInput = document.getElementById("input-physics");
const englishInput = document.getElementById("input-english");
const formFeedback = document.getElementById("form-feedback");

function clearFormErrors() {
  ["name", "math", "physics", "english"].forEach((key) => {
    document.getElementById(`error-${key}`).textContent = "";
    document.getElementById(`input-${key}`).classList.remove("invalid");
  });
  formFeedback.className = "form-feedback hidden";
  formFeedback.textContent = "";
}

function updateLivePreview() {
  const raw = [mathInput.value, physicsInput.value, englishInput.value];
  const check = read_marks(raw);
  const previewEl = document.getElementById("live-preview");

  if (!check.ok) {
    previewEl.classList.add("hidden");
    return;
  }

  const pct = calculate_percentage(check.marks);
  const grade = get_grade(pct);
  const status = get_status(check.marks, pct);

  document.getElementById("preview-pct").textContent = `${pct.toFixed(1)}%`;

  const gradeBadge = document.getElementById("preview-grade");
  gradeBadge.className = gradeBadgeClass(grade);
  gradeBadge.textContent = grade;

  const statusBadge = document.getElementById("preview-status");
  statusBadge.className = statusBadgeClass(status);
  statusBadge.textContent = status;

  const noteEl = document.getElementById("preview-note");
  if (pct >= 50 && status === "Fail") {
    noteEl.textContent = "Failed: at least one subject mark is below 33.";
  } else {
    noteEl.textContent = "";
  }

  previewEl.classList.remove("hidden");
}

[mathInput, physicsInput, englishInput].forEach((input) => {
  input.addEventListener("input", updateLivePreview);
});

document.getElementById("add-student-form").addEventListener("submit", (event) => {
  event.preventDefault();
  clearFormErrors();

  const rawMarks = [mathInput.value, physicsInput.value, englishInput.value];
  const result = add_student(studentRecords, nameInput.value, rawMarks);

  if (!result.ok) {
    const errorLines = [];
    Object.entries(result.errors).forEach(([key, msg]) => {
      document.getElementById(`error-${key}`).textContent = msg;
      document.getElementById(`input-${key}`).classList.add("invalid");
      errorLines.push(msg);
    });
    formFeedback.textContent = "Please fix the highlighted fields and try again.";
    formFeedback.className = "form-feedback error";
    appendConsole(`--- Input Rejected ---\n${errorLines.join("\n")}`);
    return;
  }

  saveRecords();
  updateNavCount();

  formFeedback.textContent = `Added ${result.record.name} — ${result.record.percentage.toFixed(1)}% (Grade ${result.record.grade}, ${result.record.status}).`;
  formFeedback.className = "form-feedback success";

  appendConsole(`--- Added Student ---\n${format_record_line(result.record)}`);

  event.target.reset();
  document.getElementById("live-preview").classList.add("hidden");
  nameInput.focus();
});

document.getElementById("btn-reset-form").addEventListener("click", () => {
  document.getElementById("add-student-form").reset();
  clearFormErrors();
  document.getElementById("live-preview").classList.add("hidden");
});

document.getElementById("btn-demo-invalid").addEventListener("click", () => {
  clearFormErrors();
  nameInput.value = "Omar";
  mathInput.value = "140";
  physicsInput.value = "30";
  englishInput.value = "50";
  updateLivePreview();
  document.getElementById("add-student-form").requestSubmit();
});

// ============================================================================
// 6. Event Listeners & Bootstrapping
// ============================================================================

document.querySelectorAll(".menu-tab").forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view, true));
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.jump, false));
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  executeSearch(document.getElementById("input-search").value);
});

document.getElementById("btn-load-sample").addEventListener("click", () => loadSampleData(true));
document.getElementById("btn-empty-load").addEventListener("click", () => loadSampleData(true));

document.getElementById("btn-clear-all").addEventListener("click", () => {
  studentRecords = [];
  saveRecords();
  updateNavCount();
  appendConsole("Cleared all student records. (No records yet.)");
  renderActiveView(false);
});

document.getElementById("btn-restart").addEventListener("click", () => {
  printMenuBanner();
  switchView("add", false);
});

document.getElementById("btn-exit-view-all").addEventListener("click", () => {
  switchView("all", true);
});

document.getElementById("btn-copy-console").addEventListener("click", async () => {
  const btn = document.getElementById("btn-copy-console");
  try {
    await navigator.clipboard.writeText(consoleEl.textContent);
    btn.textContent = "Copied";
    setTimeout(() => {
      btn.textContent = "Copy";
    }, 1200);
  } catch {
    btn.textContent = "Select & Copy";
    setTimeout(() => {
      btn.textContent = "Copy";
    }, 1400);
  }
});

document.getElementById("btn-clear-console").addEventListener("click", () => {
  printMenuBanner();
});

// Initialize app on load
loadInitialRecords();
printMenuBanner();
updateNavCount();
if (studentRecords.length > 0) {
  appendConsole(`Loaded ${studentRecords.length} saved student records.`);
}
