/**
 * Health & fitness calculator wiring. Reuses apiErrorMessage from
 * calculator.js. These results are plain numbers/units (kg, kcal, %), not
 * currency, so formatCurrency is deliberately not used here.
 *
 * Unit toggle: a single Metric/Imperial toggle relabels the shared input
 * fields (rather than duplicating a field per unit system) and converts to
 * metric on submit, since the backend only deals in cm/kg.
 */
const IN_TO_CM = 2.54;
const LB_TO_KG = 0.453592;

const UNIT_LABELS = {
  height: { metric: "Height (cm)", imperial: "Height (in)" },
  weight: { metric: "Weight (kg)", imperial: "Weight (lb)" },
  neck: { metric: "Neck (cm)", imperial: "Neck (in)" },
  waist: { metric: "Waist (cm)", imperial: "Waist (in)" },
  hip: { metric: "Hip (cm)", imperial: "Hip (in)" },
};

function wireUnitToggle(form) {
  const buttons = form.querySelectorAll("[data-unit-system]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const system = btn.dataset.unitSystem;
      form.querySelectorAll("[data-unit-label]").forEach((label) => {
        const key = label.dataset.unitLabel;
        if (UNIT_LABELS[key]) label.textContent = UNIT_LABELS[key][system];
      });
    });
  });
}

function activeUnitSystem(form) {
  const btn = form.querySelector('[data-unit-system][aria-pressed="true"]');
  return btn ? btn.dataset.unitSystem : "metric";
}

function toCm(value, system) {
  return system === "imperial" ? Number(value) * IN_TO_CM : Number(value);
}

function toKg(value, system) {
  return system === "imperial" ? Number(value) * LB_TO_KG : Number(value);
}

async function submitHealthForm(form, endpoint, buildPayload, onSuccess, submitLabel) {
  const errorEl = form.querySelector(".error-message");
  const submitBtn = form.querySelector('button[type="submit"]');
  errorEl.textContent = "";
  submitBtn.disabled = true;
  submitBtn.textContent = "Calculating…";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload()),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(apiErrorMessage(body));
    }

    onSuccess(await response.json());
  } catch (err) {
    errorEl.textContent = err.message;
    return false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = submitLabel;
  }
  return true;
}

// ---------------------------------------------------------------------------
// BMI
// ---------------------------------------------------------------------------

function initBmiCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggle(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    submitHealthForm(
      form,
      endpoint,
      () => ({
        height_cm: toCm(form.height.value, system),
        weight_kg: toKg(form.weight.value, system),
      }),
      (data) => renderBmiResults(resultsEl, data),
      "Calculate BMI"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderBmiResults(container, data) {
  container.querySelector('[data-field="bmi"]').textContent = data.bmi.toFixed(1);
  container.querySelector('[data-field="category"]').textContent = data.category;
  container.querySelector(
    '[data-field="healthy_range"]'
  ).textContent = `${data.healthy_weight_min_kg} – ${data.healthy_weight_max_kg} kg`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Calorie / TDEE
// ---------------------------------------------------------------------------

function initTdeeCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggle(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    submitHealthForm(
      form,
      endpoint,
      () => ({
        age: Number(form.age.value),
        sex: form.sex.value,
        height_cm: toCm(form.height.value, system),
        weight_kg: toKg(form.weight.value, system),
        activity_level: form.activity_level.value,
      }),
      (data) => renderTdeeResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderTdeeResults(container, data) {
  const kcal = (n) => `${n.toLocaleString()} kcal`;
  container.querySelector('[data-field="tdee"]').textContent = kcal(data.tdee) + "/day";
  container.querySelector('[data-field="bmr"]').textContent = kcal(data.bmr) + "/day";
  container.querySelector('[data-field="mild_loss"]').textContent = kcal(data.mild_loss_calories);
  container.querySelector('[data-field="loss"]').textContent = kcal(data.loss_calories);
  container.querySelector('[data-field="mild_gain"]').textContent = kcal(data.mild_gain_calories);
  container.querySelector('[data-field="gain"]').textContent = kcal(data.gain_calories);
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Pregnancy due date
// ---------------------------------------------------------------------------

function initPregnancyCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitHealthForm(
      form,
      endpoint,
      () => ({
        last_period_date: form.last_period_date.value,
        cycle_length: Number(form.cycle_length.value || 28),
      }),
      (data) => renderPregnancyResults(resultsEl, data),
      "Calculate due date"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderPregnancyResults(container, data) {
  const dueDate = new Date(`${data.due_date}T00:00:00`);
  const formatted = dueDate.toLocaleDateString(navigator.language || "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  container.querySelector('[data-field="due_date"]').textContent = formatted;
  container.querySelector(
    '[data-field="gestational_age"]'
  ).textContent = `${data.gestational_weeks}w ${data.gestational_days}d`;
  container.querySelector('[data-field="trimester"]').textContent = `Trimester ${data.trimester}`;
  container.querySelector('[data-field="days_remaining"]').textContent = `${data.days_remaining} days`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Body fat percentage
// ---------------------------------------------------------------------------

function initBodyFatCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  const hipField = form.querySelector("[data-hip-field]");
  wireUnitToggle(form);

  function syncHipVisibility() {
    hipField.style.display = form.sex.value === "female" ? "" : "none";
  }
  form.sex.addEventListener("change", syncHipVisibility);
  syncHipVisibility();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    submitHealthForm(
      form,
      endpoint,
      () => ({
        sex: form.sex.value,
        height_cm: toCm(form.height.value, system),
        neck_cm: toCm(form.neck.value, system),
        waist_cm: toCm(form.waist.value, system),
        hip_cm: form.sex.value === "female" ? toCm(form.hip.value, system) : null,
      }),
      (data) => renderBodyFatResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderBodyFatResults(container, data) {
  container.querySelector('[data-field="body_fat_percent"]').textContent = `${data.body_fat_percent}%`;
  container.querySelector('[data-field="category"]').textContent = data.category;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------------------------------------------------------------------------
// Water intake
// ---------------------------------------------------------------------------

function initWaterIntakeCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);
  wireUnitToggle(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const system = activeUnitSystem(form);
    submitHealthForm(
      form,
      endpoint,
      () => ({
        weight_kg: toKg(form.weight.value, system),
        exercise_minutes: Number(form.exercise_minutes.value || 0),
        climate: form.climate.value,
      }),
      (data) => renderWaterIntakeResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderWaterIntakeResults(container, data) {
  container.querySelector('[data-field="daily_water_liters"]').textContent = `${data.daily_water_liters} L`;
  container.querySelector('[data-field="daily_water_ml"]').textContent = `${data.daily_water_ml.toLocaleString()} ml`;
  container.querySelector('[data-field="daily_water_cups"]').textContent = `${data.daily_water_cups} cups`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
