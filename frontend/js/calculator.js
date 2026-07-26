/**
 * Generic EMI calculator wiring: reads the form, calls the backend API,
 * and renders the response. No loan math lives here on purpose —
 * all calculation happens server-side.
 */
function formatCurrency(value) {
  const currency = (typeof getStoredCurrency === "function" && getStoredCurrency()) || "USD";
  try {
    return new Intl.NumberFormat(navigator.language || "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    // Unlikely: an unrecognized currency code slipped through.
    return `${currency} ${Math.round(value).toLocaleString()}`;
  }
}

function wireTenureToggle(form) {
  const unitButtons = form.querySelectorAll("[data-tenure-unit]");
  const tenureUnitInput = form.querySelector('input[name="tenure_unit"]');
  unitButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      unitButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      tenureUnitInput.value = btn.dataset.tenureUnit;
    });
  });
}

function apiErrorMessage(body) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return "Please check your inputs and try again.";
}

function renderScheduleTable(tbody, schedule) {
  if (!tbody) return;
  tbody.innerHTML = "";
  const fragment = document.createDocumentFragment();
  schedule.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.month}</td>
      <td>${formatCurrency(row.principal_component)}</td>
      <td>${formatCurrency(row.interest_component)}</td>
      <td>${formatCurrency(row.balance)}</td>
    `;
    fragment.appendChild(tr);
  });
  tbody.appendChild(fragment);
}

/**
 * Generic "submit a form as JSON, show errors, restore the button label"
 * helper for calculators whose form fields don't map 1:1 onto the request
 * body (health & everyday calculators build a custom payload object).
 */
async function submitJsonForm(form, endpoint, buildPayload, onSuccess, submitLabel) {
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
    return true;
  } catch (err) {
    errorEl.textContent = err.message;
    return false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = submitLabel;
  }
}

/**
 * Generic Metric/Imperial toggle: relabels fields tagged [data-unit-label]
 * using a per-page label map, rather than duplicating a field per unit
 * system. Each category defines its own label map (different fields need
 * relabeling on a health page vs. a construction page).
 */
function wireUnitToggleWithLabels(form, labelMap) {
  const buttons = form.querySelectorAll("[data-unit-system]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const system = btn.dataset.unitSystem;
      form.querySelectorAll("[data-unit-label]").forEach((label) => {
        const key = label.dataset.unitLabel;
        if (labelMap[key]) label.textContent = labelMap[key][system];
      });
    });
  });
}

function activeUnitSystem(form) {
  const btn = form.querySelector('[data-unit-system][aria-pressed="true"]');
  return btn ? btn.dataset.unitSystem : "metric";
}

function initEmiCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const tenureUnitInput = form.querySelector('input[name="tenure_unit"]');
  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  wireTenureToggle(form);

  window.addEventListener("currencychange", () => {
    if (lastResult) renderResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      principal: Number(form.principal.value),
      annual_rate: Number(form.annual_rate.value),
      tenure: Number(form.tenure.value),
      tenure_unit: tenureUnitInput.value,
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Calculating…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(apiErrorMessage(body));
      }

      const data = await response.json();
      lastResult = data;
      renderResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate EMI";
    }
  });
}

function renderResults(container, data) {
  container.querySelector('[data-field="emi"]').textContent = formatCurrency(data.emi);
  container.querySelector('[data-field="total_interest"]').textContent = formatCurrency(data.total_interest);
  container.querySelector('[data-field="total_payment"]').textContent = formatCurrency(data.total_payment);

  renderScheduleTable(container.querySelector("tbody"), data.schedule);

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
