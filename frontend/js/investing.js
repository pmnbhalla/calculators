/**
 * Compound interest & SIP calculator wiring. Reuses formatCurrency and
 * apiErrorMessage from calculator.js; renders a yearly (not monthly)
 * growth table since that's the useful granularity for multi-year
 * investment horizons.
 */
function initCompoundInterestCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  window.addEventListener("currencychange", () => {
    if (lastResult) renderCompoundInterestResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      principal: Number(form.principal.value),
      annual_rate: Number(form.annual_rate.value),
      years: Number(form.years.value),
      compounds_per_year: Number(form.compounds_per_year.value),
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
      renderCompoundInterestResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate";
    }
  });
}

function renderCompoundInterestResults(container, data) {
  container.querySelector('[data-field="future_value"]').textContent = formatCurrency(data.future_value);
  container.querySelector('[data-field="total_interest"]').textContent = formatCurrency(data.total_interest);
  container.querySelector('[data-field="principal"]').textContent = formatCurrency(data.principal);

  const tbody = container.querySelector("tbody");
  if (tbody) {
    tbody.innerHTML = "";
    const fragment = document.createDocumentFragment();
    data.schedule.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.year}</td><td>${formatCurrency(row.balance)}</td>`;
      fragment.appendChild(tr);
    });
    tbody.appendChild(fragment);
  }

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initSipCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  window.addEventListener("currencychange", () => {
    if (lastResult) renderSipResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      monthly_investment: Number(form.monthly_investment.value),
      annual_rate: Number(form.annual_rate.value),
      years: Number(form.years.value),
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
      renderSipResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate";
    }
  });
}

function renderSipResults(container, data) {
  container.querySelector('[data-field="future_value"]').textContent = formatCurrency(data.future_value);
  container.querySelector('[data-field="total_invested"]').textContent = formatCurrency(data.total_invested);
  container.querySelector('[data-field="total_gains"]').textContent = formatCurrency(data.total_gains);

  const tbody = container.querySelector("tbody");
  if (tbody) {
    tbody.innerHTML = "";
    const fragment = document.createDocumentFragment();
    data.schedule.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.year}</td><td>${formatCurrency(row.invested)}</td><td>${formatCurrency(row.balance)}</td>`;
      fragment.appendChild(tr);
    });
    tbody.appendChild(fragment);
  }

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
