/**
 * Currency converter wiring. Independent of the site-wide currency
 * preference in the header — this page has its own from/to selects, since
 * conversion is a distinct task from "what currency should results display
 * in". Reuses apiErrorMessage from calculator.js and SUPPORTED_CURRENCIES
 * from currencies.js.
 */
function populateCurrencySelect(select, defaultCode) {
  select.innerHTML = "";
  SUPPORTED_CURRENCIES.forEach(({ code, name }) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = `${code} — ${name}`;
    option.selected = code === defaultCode;
    select.appendChild(option);
  });
}

function initCurrencyConverter({ formId, endpoint }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorEl = form.querySelector(".error-message");
  const resultsEl = document.getElementById(`${formId}-results`);
  const submitBtn = form.querySelector('button[type="submit"]');
  const swapBtn = form.querySelector("[data-swap]");
  const fromSelect = form.querySelector('select[name="from_currency"]');
  const toSelect = form.querySelector('select[name="to_currency"]');

  populateCurrencySelect(fromSelect, "USD");
  populateCurrencySelect(toSelect, "INR");

  swapBtn.addEventListener("click", () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const amount = Number(form.amount.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    submitBtn.disabled = true;
    submitBtn.textContent = "Converting…";

    try {
      const url = `${endpoint}?amount=${amount}&from=${from}&to=${to}`;
      const response = await fetch(url);

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(apiErrorMessage(body));
      }

      const data = await response.json();
      renderConversionResult(resultsEl, data);
    } catch (err) {
      errorEl.textContent = err.message;
      resultsEl.classList.remove("is-visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Convert";
    }
  });
}

function renderConversionResult(container, data) {
  let convertedFormatted;
  try {
    convertedFormatted = new Intl.NumberFormat(navigator.language || "en-US", {
      style: "currency",
      currency: data.to_currency,
      maximumFractionDigits: 2,
    }).format(data.converted);
  } catch {
    convertedFormatted = `${data.to_currency} ${data.converted}`;
  }

  container.querySelector('[data-field="converted"]').textContent = convertedFormatted;
  container.querySelector(
    '[data-field="rate"]'
  ).textContent = `1 ${data.from_currency} = ${data.rate} ${data.to_currency}`;

  container.classList.add("is-visible");
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
