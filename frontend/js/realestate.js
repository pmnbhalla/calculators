/**
 * Real estate ROI / rental yield calculator wiring. Reuses submitJsonForm
 * and apiErrorMessage from calculator.js. Not currency-formatted since it
 * mixes percentages with amounts; the amount fields use formatCurrency,
 * percentage fields are shown as plain numbers.
 */
function initRealEstateRoiCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;
  const resultsEl = document.getElementById(`${formId}-results`);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitJsonForm(
      form,
      endpoint,
      () => ({
        purchase_price: Number(form.purchase_price.value),
        down_payment: Number(form.down_payment.value || 0),
        closing_costs: Number(form.closing_costs.value || 0),
        annual_rent: Number(form.annual_rent.value),
        annual_expenses: Number(form.annual_expenses.value || 0),
        annual_rate: Number(form.annual_rate.value || 0),
        loan_term_years: Number(form.loan_term_years.value || 0),
      }),
      (data) => renderRealEstateRoiResults(resultsEl, data),
      "Calculate"
    ).then((ok) => {
      if (!ok) resultsEl.classList.remove("is-visible");
    });
  });
}

function renderRealEstateRoiResults(container, data) {
  container.querySelector('[data-field="cap_rate_percent"]').textContent = `${data.cap_rate_percent}%`;
  container.querySelector('[data-field="gross_yield_percent"]').textContent = `${data.gross_yield_percent}%`;
  container.querySelector(
    '[data-field="cash_on_cash_return_percent"]'
  ).textContent = `${data.cash_on_cash_return_percent}%`;
  container.querySelector('[data-field="noi"]').textContent = formatCurrency(data.noi);
  container.querySelector('[data-field="annual_mortgage_payment"]').textContent = formatCurrency(
    data.annual_mortgage_payment
  );
  container.querySelector('[data-field="annual_cash_flow"]').textContent = formatCurrency(data.annual_cash_flow);
  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
