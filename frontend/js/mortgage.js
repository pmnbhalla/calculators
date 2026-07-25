/**
 * Mortgage calculator wiring. Reuses the shared tenure-toggle, currency
 * formatting, schedule-table, and error-parsing helpers from calculator.js.
 */
function initMortgageCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const tenureUnitInput = form.querySelector('input[name="tenure_unit"]');
  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  wireTenureToggle(form);

  window.addEventListener("currencychange", () => {
    if (lastResult) renderMortgageResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      home_price: Number(form.home_price.value),
      down_payment: Number(form.down_payment.value),
      annual_rate: Number(form.annual_rate.value),
      tenure: Number(form.tenure.value),
      tenure_unit: tenureUnitInput.value,
      annual_property_tax: Number(form.annual_property_tax.value || 0),
      annual_home_insurance: Number(form.annual_home_insurance.value || 0),
      monthly_pmi: Number(form.monthly_pmi.value || 0),
      monthly_hoa: Number(form.monthly_hoa.value || 0),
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
      renderMortgageResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate payment";
    }
  });
}

function renderMortgageResults(container, data) {
  container.querySelector('[data-field="total_monthly_payment"]').textContent = formatCurrency(
    data.total_monthly_payment
  );
  container.querySelector('[data-field="principal_interest"]').textContent = formatCurrency(data.emi);
  container.querySelector('[data-field="property_tax"]').textContent = formatCurrency(data.monthly_property_tax);
  container.querySelector('[data-field="home_insurance"]').textContent = formatCurrency(data.monthly_home_insurance);
  container.querySelector('[data-field="pmi"]').textContent = formatCurrency(data.monthly_pmi);
  container.querySelector('[data-field="hoa"]').textContent = formatCurrency(data.monthly_hoa);
  container.querySelector('[data-field="loan_amount"]').textContent = formatCurrency(data.loan_amount);
  container.querySelector('[data-field="down_payment_percent"]').textContent = `${data.down_payment_percent}%`;
  container.querySelector('[data-field="total_interest"]').textContent = formatCurrency(data.total_interest);

  renderScheduleTable(container.querySelector("tbody"), data.schedule);

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
