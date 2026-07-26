/**
 * Everyday & utility calculator wiring. Reuses submitJsonForm and
 * apiErrorMessage from calculator.js. Results here are plain numbers, not
 * currency, so formatCurrency is deliberately not used.
 */

// ---------------------------------------------------------------------------
// Percentage
// ---------------------------------------------------------------------------

const PERCENTAGE_MODE_LABELS = {
  percent_of: { value_a: "Percentage (%)", value_b: "Of value" },
  is_what_percent: { value_a: "Value", value_b: "Total" },
  percent_change: { value_a: "From value", value_b: "To value" },
};

function initPercentageCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  const labelA = form.querySelector('[data-percentage-label="value_a"]');
  const labelB = form.querySelector('[data-percentage-label="value_b"]');

  function syncLabels() {
    const labels = PERCENTAGE_MODE_LABELS[form.mode.value];
    labelA.textContent = labels.value_a;
    labelB.textContent = labels.value_b;
  }
  form.mode.addEventListener("change", syncLabels);
  syncLabels();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        mode: form.mode.value,
        value_a: Number(form.value_a.value),
        value_b: Number(form.value_b.value),
      }),
      (data) => renderPercentageResults(resultsEl, data, form.value_a.value, form.value_b.value),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderPercentageResults(container, data, a, b) {
  const sentences = {
    percent_of: `${a}% of ${b} is`,
    is_what_percent: `${a} is this % of ${b}:`,
    percent_change: `Change from ${a} to ${b} is`,
  };
  container.querySelector('[data-field="sentence"]').textContent = sentences[data.mode];
  const suffix = data.mode === "percent_of" ? "" : "%";
  container.querySelector('[data-field="result"]').textContent = `${data.result}${suffix}`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Age
// ---------------------------------------------------------------------------

function initAgeCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        date_of_birth: form.date_of_birth.value,
        as_of_date: form.as_of_date.value || null,
      }),
      (data) => renderAgeResults(resultsEl, data),
      "Calculate age"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderAgeResults(container, data) {
  container.querySelector(
    '[data-field="age"]'
  ).textContent = `${data.years}y ${data.months}m ${data.days}d`;
  container.querySelector('[data-field="total_days"]').textContent = data.total_days.toLocaleString();
  container.querySelector('[data-field="total_weeks"]').textContent = data.total_weeks.toLocaleString();
  container.querySelector('[data-field="next_birthday"]').textContent = `${data.days_to_next_birthday} days`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Date / time difference
// ---------------------------------------------------------------------------

function initDateDiffCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        start_date: form.start_date.value,
        end_date: form.end_date.value,
      }),
      (data) => renderDateDiffResults(resultsEl, data),
      "Calculate difference"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderDateDiffResults(container, data) {
  container.querySelector(
    '[data-field="breakdown"]'
  ).textContent = `${data.years}y ${data.months}m ${data.days}d`;
  container.querySelector('[data-field="total_days"]').textContent = data.total_days.toLocaleString();
  container.querySelector('[data-field="total_weeks"]').textContent = data.total_weeks.toLocaleString();
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Unit converter
// ---------------------------------------------------------------------------

const UNIT_CONVERTER_OPTIONS = {
  length: [
    { value: "mm", label: "Millimeters (mm)" },
    { value: "cm", label: "Centimeters (cm)" },
    { value: "m", label: "Meters (m)" },
    { value: "km", label: "Kilometers (km)" },
    { value: "in", label: "Inches (in)" },
    { value: "ft", label: "Feet (ft)" },
    { value: "yd", label: "Yards (yd)" },
    { value: "mi", label: "Miles (mi)" },
  ],
  weight: [
    { value: "mg", label: "Milligrams (mg)" },
    { value: "g", label: "Grams (g)" },
    { value: "kg", label: "Kilograms (kg)" },
    { value: "ton", label: "Metric tons (t)" },
    { value: "oz", label: "Ounces (oz)" },
    { value: "lb", label: "Pounds (lb)" },
  ],
  temperature: [
    { value: "celsius", label: "Celsius (°C)" },
    { value: "fahrenheit", label: "Fahrenheit (°F)" },
    { value: "kelvin", label: "Kelvin (K)" },
  ],
};

function populateUnitConverterSelects(form) {
  const options = UNIT_CONVERTER_OPTIONS[form.category.value];
  [form.from_unit, form.to_unit].forEach((select, index) => {
    select.innerHTML = "";
    options.forEach((opt, optIndex) => {
      const option = document.createElement("option");
      option.value = opt.value;
      option.textContent = opt.label;
      option.selected = index === 0 ? optIndex === 0 : optIndex === 1;
      select.appendChild(option);
    });
  });
}

function initUnitConverter({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  populateUnitConverterSelects(form);
  form.category.addEventListener("change", () => populateUnitConverterSelects(form));

  form.querySelector("[data-swap]").addEventListener("click", () => {
    const temp = form.from_unit.value;
    form.from_unit.value = form.to_unit.value;
    form.to_unit.value = temp;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        category: form.category.value,
        from_unit: form.from_unit.value,
        to_unit: form.to_unit.value,
        value: Number(form.value.value),
      }),
      (data) => renderUnitConverterResults(resultsEl, data, form),
      "Convert"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderUnitConverterResults(container, data, form) {
  container.querySelector('[data-field="result"]').textContent = data.result.toLocaleString(undefined, {
    maximumFractionDigits: 6,
  });
  container.querySelector('[data-field="unit"]').textContent = form.to_unit.options[form.to_unit.selectedIndex].text;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// GPA / grade calculator
// ---------------------------------------------------------------------------

const GPA_GRADE_OPTIONS = ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"];
let gpaRowCount = 0;

function createGpaRow() {
  gpaRowCount += 1;
  const row = document.createElement("div");
  row.className = "gpa-row";
  row.innerHTML = `
    <select aria-label="Grade" data-gpa-grade>
      ${GPA_GRADE_OPTIONS.map((g) => `<option value="${g}">${g}</option>`).join("")}
    </select>
    <input type="number" aria-label="Credit hours" data-gpa-credits min="0.5" max="20" step="0.5" value="3" />
    <button type="button" class="btn-icon" data-gpa-remove aria-label="Remove course">&times;</button>
  `;
  row.querySelector("[data-gpa-remove]").addEventListener("click", () => row.remove());
  return row;
}

function initGpaCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  const rowsContainer = form.querySelector("[data-gpa-rows]");
  const addBtn = form.querySelector("[data-gpa-add]");

  for (let i = 0; i < 4; i += 1) {
    rowsContainer.appendChild(createGpaRow());
  }

  addBtn.addEventListener("click", () => {
    rowsContainer.appendChild(createGpaRow());
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        courses: [...rowsContainer.querySelectorAll(".gpa-row")].map((row) => ({
          grade: row.querySelector("[data-gpa-grade]").value,
          credit_hours: Number(row.querySelector("[data-gpa-credits]").value),
        })),
      }),
      (data) => renderGpaResults(resultsEl, data),
      "Calculate GPA"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderGpaResults(container, data) {
  container.querySelector('[data-field="gpa"]').textContent = data.gpa.toFixed(2);
  container.querySelector('[data-field="total_credit_hours"]').textContent = data.total_credit_hours;
  container.querySelector('[data-field="total_grade_points"]').textContent = data.total_grade_points;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
