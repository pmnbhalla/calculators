/**
 * Education calculator wiring: CGPA (multi-semester) and statistics
 * (descriptive + linear regression). Reuses submitJsonForm and
 * apiErrorMessage from calculator.js.
 */

// ---------------------------------------------------------------------------
// CGPA
// ---------------------------------------------------------------------------

function createSemesterRow() {
  const row = document.createElement("div");
  row.className = "data-row";
  row.innerHTML = `
    <input type="number" aria-label="Semester GPA" data-semester-gpa min="0" max="10" step="0.01" value="8.0" />
    <input type="number" aria-label="Credit hours" data-semester-credits min="0.5" max="60" step="0.5" value="20" />
    <button type="button" class="btn-icon" data-row-remove aria-label="Remove semester">&times;</button>
  `;
  row.querySelector("[data-row-remove]").addEventListener("click", () => row.remove());
  return row;
}

function initCgpaCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  const rowsContainer = form.querySelector("[data-semester-rows]");
  const addBtn = form.querySelector("[data-semester-add]");

  for (let i = 0; i < 2; i += 1) {
    rowsContainer.appendChild(createSemesterRow());
  }
  addBtn.addEventListener("click", () => rowsContainer.appendChild(createSemesterRow()));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        semesters: [...rowsContainer.querySelectorAll(".data-row")].map((row) => ({
          gpa: Number(row.querySelector("[data-semester-gpa]").value),
          credit_hours: Number(row.querySelector("[data-semester-credits]").value),
        })),
      }),
      (data) => renderCgpaResults(resultsEl, data),
      "Calculate CGPA"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderCgpaResults(container, data) {
  container.querySelector('[data-field="cgpa"]').textContent = data.cgpa.toFixed(2);
  container.querySelector('[data-field="total_credit_hours"]').textContent = data.total_credit_hours;
  container.querySelector('[data-field="total_grade_points"]').textContent = data.total_grade_points;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Statistics
// ---------------------------------------------------------------------------

function createPointRow() {
  const row = document.createElement("div");
  row.className = "data-row";
  row.innerHTML = `
    <input type="number" aria-label="X value" data-point-x step="any" />
    <input type="number" aria-label="Y value" data-point-y step="any" />
    <button type="button" class="btn-icon" data-row-remove aria-label="Remove point">&times;</button>
  `;
  row.querySelector("[data-row-remove]").addEventListener("click", () => row.remove());
  return row;
}

function initStatisticsCalculator({ formId, descriptiveEndpoint, regressionEndpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  const modeButtons = form.querySelectorAll("[data-stats-mode]");
  const descriptivePanel = form.querySelector('[data-stats-panel="descriptive"]');
  const regressionPanel = form.querySelector('[data-stats-panel="regression"]');
  const descriptiveResults = resultsEl.querySelector('[data-results-panel="descriptive"]');
  const regressionResults = resultsEl.querySelector('[data-results-panel="regression"]');
  const pointRows = form.querySelector("[data-point-rows]");
  const addPointBtn = form.querySelector("[data-point-add]");

  for (let i = 0; i < 4; i += 1) {
    pointRows.appendChild(createPointRow());
  }
  addPointBtn.addEventListener("click", () => pointRows.appendChild(createPointRow()));

  function currentMode() {
    const active = form.querySelector('[data-stats-mode][aria-pressed="true"]');
    return active ? active.dataset.statsMode : "descriptive";
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const mode = btn.dataset.statsMode;
      descriptivePanel.style.display = mode === "descriptive" ? "" : "none";
      regressionPanel.style.display = mode === "regression" ? "" : "none";
      resultsEl.classList.remove("is-visible");
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const mode = currentMode();

    if (mode === "descriptive") {
      submitJsonForm(
        form,
        descriptiveEndpoint,
        () => ({
          values: form
            .querySelector("[data-values-input]")
            .value.split(/[\s,]+/)
            .filter((v) => v.trim() !== "")
            .map(Number),
        }),
        (data) => renderDescriptiveResults(descriptiveResults, regressionResults, resultsEl, data),
        "Calculate"
      ).then((ok) => {
        if (!ok) resultsEl.classList.remove("is-visible");
      });
    } else {
      submitJsonForm(
        form,
        regressionEndpoint,
        () => ({
          points: [...pointRows.querySelectorAll(".data-row")].map((row) => ({
            x: Number(row.querySelector("[data-point-x]").value),
            y: Number(row.querySelector("[data-point-y]").value),
          })),
        }),
        (data) => renderRegressionResults(descriptiveResults, regressionResults, resultsEl, data),
        "Calculate"
      ).then((ok) => {
        if (!ok) resultsEl.classList.remove("is-visible");
      });
    }
  });
}

function renderDescriptiveResults(descriptivePanel, regressionPanel, resultsEl, data) {
  descriptivePanel.style.display = "";
  regressionPanel.style.display = "none";
  descriptivePanel.querySelector('[data-field="mean"]').textContent = data.mean;
  descriptivePanel.querySelector('[data-field="median"]').textContent = data.median;
  descriptivePanel.querySelector('[data-field="mode"]').textContent = data.mode ?? "none";
  descriptivePanel.querySelector('[data-field="std_dev"]').textContent = data.std_dev;
  descriptivePanel.querySelector('[data-field="variance"]').textContent = data.variance;
  descriptivePanel.querySelector('[data-field="range"]').textContent = data.range;
  descriptivePanel.querySelector('[data-field="count"]').textContent = data.count;
  descriptivePanel.querySelector('[data-field="sum"]').textContent = data.sum;
  resultsEl.classList.add("is-visible");
  resultsEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderRegressionResults(descriptivePanel, regressionPanel, resultsEl, data) {
  descriptivePanel.style.display = "none";
  regressionPanel.style.display = "";
  const sign = data.intercept < 0 ? "-" : "+";
  regressionPanel.querySelector(
    '[data-field="equation"]'
  ).textContent = `y = ${data.slope}x ${sign} ${Math.abs(data.intercept)}`;
  regressionPanel.querySelector('[data-field="slope"]').textContent = data.slope;
  regressionPanel.querySelector('[data-field="intercept"]').textContent = data.intercept;
  regressionPanel.querySelector('[data-field="r_squared"]').textContent = data.r_squared;
  resultsEl.classList.add("is-visible");
  resultsEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
