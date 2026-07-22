/**
 * Credit card payoff calculator wiring. Reuses formatCurrency and
 * apiErrorMessage from calculator.js.
 */
function formatMonths(totalMonths) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} mo`;
  if (months === 0) return `${years} yr`;
  return `${years} yr ${months} mo`;
}

function initCreditCardCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  window.addEventListener("currencychange", () => {
    if (lastResult) renderCreditCardResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      balance: Number(form.balance.value),
      annual_rate: Number(form.annual_rate.value),
      monthly_payment: Number(form.monthly_payment.value),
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
      renderCreditCardResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate";
    }
  });
}

function renderCreditCardResults(container, data) {
  container.querySelector('[data-field="months_to_payoff"]').textContent = formatMonths(data.months_to_payoff);
  container.querySelector('[data-field="total_interest"]').textContent = formatCurrency(data.total_interest);
  container.querySelector('[data-field="total_paid"]').textContent = formatCurrency(data.total_paid);

  const tbody = container.querySelector("tbody");
  if (tbody) {
    tbody.innerHTML = "";
    const fragment = document.createDocumentFragment();
    data.schedule.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${row.month}</td>
        <td>${formatCurrency(row.payment)}</td>
        <td>${formatCurrency(row.principal_component)}</td>
        <td>${formatCurrency(row.interest_component)}</td>
        <td>${formatCurrency(row.balance)}</td>
      `;
      fragment.appendChild(tr);
    });
    tbody.appendChild(fragment);
  }

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
