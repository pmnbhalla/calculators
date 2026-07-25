/**
 * Shared currency preference: a manual choice (stored in localStorage) always
 * wins; otherwise we ask the backend to guess from the visitor's IP. Changing
 * currency only changes how amounts are *displayed* (Intl.NumberFormat) —
 * it does not convert values, since the user enters their own local amount.
 */
const CURRENCY_STORAGE_KEY = "preferredCurrency";

function getStoredCurrency() {
  try {
    return localStorage.getItem(CURRENCY_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeCurrency(code) {
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
  } catch {
    // localStorage unavailable (private browsing, etc.) — selection just won't persist.
  }
}

function populateCurrencySelects(selectedCode) {
  document.querySelectorAll("[data-currency-select]").forEach((select) => {
    select.innerHTML = "";
    SUPPORTED_CURRENCIES.forEach(({ code, name }) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = `${code} — ${name}`;
      option.selected = code === selectedCode;
      select.appendChild(option);
    });
  });
}

function applyCurrency(code, { persist }) {
  populateCurrencySelects(code);
  if (persist) storeCurrency(code);
  window.dispatchEvent(new CustomEvent("currencychange", { detail: { currency: code } }));
}

async function detectCurrencyFromLocation() {
  try {
    const response = await fetch("/api/geo/currency");
    if (!response.ok) throw new Error("geo lookup failed");
    const data = await response.json();
    return data.currency || "USD";
  } catch {
    return "USD";
  }
}

async function initCurrencyPicker() {
  const stored = getStoredCurrency();
  const initialCode = stored || "USD";
  applyCurrency(initialCode, { persist: false });

  if (!stored) {
    const detected = await detectCurrencyFromLocation();
    // A manual pick made while the geo lookup was in flight always wins.
    if (!getStoredCurrency()) {
      applyCurrency(detected, { persist: false });
    }
  }

  document.querySelectorAll("[data-currency-select]").forEach((select) => {
    select.addEventListener("change", (event) => {
      applyCurrency(event.target.value, { persist: true });
    });
  });
}

document.addEventListener("DOMContentLoaded", initCurrencyPicker);
