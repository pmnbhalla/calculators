/**
 * Business calculator wiring: break-even, margin/markup, payroll. Reuses
 * submitJsonForm, apiErrorMessage, and formatCurrency from calculator.js.
 */
function initBreakEvenCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        fixed_costs: Number(form.fixed_costs.value),
        price_per_unit: Number(form.price_per_unit.value),
        variable_cost_per_unit: Number(form.variable_cost_per_unit.value),
      }),
      (data) => renderBreakEvenResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderBreakEvenResults(container, data) {
  container.querySelector('[data-field="break_even_units"]').textContent = data.break_even_units.toLocaleString();
  container.querySelector('[data-field="break_even_revenue"]').textContent = formatCurrency(
    data.break_even_revenue
  );
  container.querySelector('[data-field="contribution_margin_per_unit"]').textContent = formatCurrency(
    data.contribution_margin_per_unit
  );
  container.querySelector(
    '[data-field="contribution_margin_ratio"]'
  ).textContent = `${data.contribution_margin_ratio}%`;
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initMarginCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        cost: Number(form.cost.value),
        revenue: Number(form.revenue.value),
      }),
      (data) => renderMarginResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderMarginResults(container, data) {
  container.querySelector('[data-field="margin_percent"]').textContent = `${data.margin_percent}%`;
  container.querySelector('[data-field="markup_percent"]').textContent = `${data.markup_percent}%`;
  container.querySelector('[data-field="profit"]').textContent = formatCurrency(data.profit);
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function initPayrollCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        hourly_rate: Number(form.hourly_rate.value),
        regular_hours: Number(form.regular_hours.value),
        overtime_hours: Number(form.overtime_hours.value || 0),
        overtime_multiplier: Number(form.overtime_multiplier.value || 1.5),
        pre_tax_deductions: Number(form.pre_tax_deductions.value || 0),
        withholding_percent: Number(form.withholding_percent.value || 0),
      }),
      (data) => renderPayrollResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderPayrollResults(container, data) {
  container.querySelector('[data-field="net_pay"]').textContent = formatCurrency(data.net_pay);
  container.querySelector('[data-field="gross_pay"]').textContent = formatCurrency(data.gross_pay);
  container.querySelector('[data-field="regular_pay"]').textContent = formatCurrency(data.regular_pay);
  container.querySelector('[data-field="overtime_pay"]').textContent = formatCurrency(data.overtime_pay);
  container.querySelector('[data-field="estimated_withholding"]').textContent = formatCurrency(
    data.estimated_withholding
  );
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
