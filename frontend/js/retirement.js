/**
 * Retirement calculator wiring. Reuses formatCurrency and apiErrorMessage
 * from calculator.js.
 */
function initRetirementCalculator({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  let lastResult = null;

  window.addEventListener("currencychange", () => {
    if (lastResult) renderRetirementResults(resultsEl, lastResult);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const payload = {
      current_age: Number(form.current_age.value),
      retirement_age: Number(form.retirement_age.value),
      life_expectancy: Number(form.life_expectancy.value),
      current_savings: Number(form.current_savings.value || 0),
      monthly_contribution: Number(form.monthly_contribution.value || 0),
      pre_retirement_return: Number(form.pre_retirement_return.value),
      post_retirement_return: Number(form.post_retirement_return.value),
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
      renderRetirementResults(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Calculate";
    }
  });
}

function renderRetirementResults(container, data) {
  container.querySelector('[data-field="projected_corpus"]').textContent = formatCurrency(data.projected_corpus);
  container.querySelector('[data-field="estimated_monthly_pension"]').textContent = formatCurrency(
    data.estimated_monthly_pension
  );
  container.querySelector('[data-field="years_in_retirement"]').textContent = `${data.years_in_retirement} years`;
  container.querySelector('[data-field="total_contributions"]').textContent = formatCurrency(
    data.total_contributions
  );
  container.querySelector('[data-field="total_growth"]').textContent = formatCurrency(data.total_growth);
  container.querySelector('[data-field="years_to_retirement"]').textContent = `${data.years_to_retirement} years`;

  const tbody = container.querySelector("tbody");
  if (tbody) {
    tbody.innerHTML = "";
    const fragment = document.createDocumentFragment();
    data.schedule.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.year}</td><td>${row.age}</td><td>${formatCurrency(row.balance)}</td>`;
      fragment.appendChild(tr);
    });
    tbody.appendChild(fragment);
  }

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
