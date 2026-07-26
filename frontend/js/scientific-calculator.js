/**
 * Scientific & graphing calculator. Entirely client-side -- there's no
 * "formula" to protect server-side here, it's a general expression
 * evaluator, so unlike every other tool on this site it does no API calls.
 *
 * Expressions are evaluated with a small hand-written recursive-descent
 * parser rather than eval(), both to keep a free "x" variable available for
 * graphing and to avoid running arbitrary JS from a text field.
 */
const CALC_FUNCTIONS = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  log: Math.log10,
  ln: Math.log,
};
const CALC_CONSTANTS = { pi: Math.PI, e: Math.E };

function tokenizeExpression(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        num += expr[i];
        i += 1;
      }
      tokens.push({ type: "NUMBER", value: parseFloat(num) });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        ident += expr[i];
        i += 1;
      }
      tokens.push({ type: "IDENT", value: ident });
      continue;
    }
    if ("+-*/^()".includes(ch)) {
      tokens.push({ type: ch });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

function evaluateExpression(expr, variables = {}) {
  const tokens = tokenizeExpression(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = (type) => {
    const t = tokens[pos];
    if (!t || (type && t.type !== type)) throw new Error("Unexpected end of expression");
    pos += 1;
    return t;
  };

  function parseExpr() {
    let value = parseTerm();
    while (peek() && (peek().type === "+" || peek().type === "-")) {
      const op = consume().type;
      const rhs = parseTerm();
      value = op === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (peek() && (peek().type === "*" || peek().type === "/")) {
      const op = consume().type;
      const rhs = parseFactor();
      value = op === "*" ? value * rhs : value / rhs;
    }
    return value;
  }

  function parseFactor() {
    const value = parseUnary();
    if (peek() && peek().type === "^") {
      consume();
      return Math.pow(value, parseFactor());
    }
    return value;
  }

  function parseUnary() {
    if (peek() && peek().type === "-") {
      consume();
      return -parseUnary();
    }
    if (peek() && peek().type === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error("Unexpected end of expression");
    if (t.type === "NUMBER") {
      consume();
      return t.value;
    }
    if (t.type === "(") {
      consume();
      const value = parseExpr();
      consume(")");
      return value;
    }
    if (t.type === "IDENT") {
      consume();
      const name = t.value.toLowerCase();
      if (peek() && peek().type === "(") {
        consume();
        const arg = parseExpr();
        consume(")");
        if (!CALC_FUNCTIONS[name]) throw new Error(`Unknown function "${name}"`);
        return CALC_FUNCTIONS[name](arg);
      }
      if (name in CALC_CONSTANTS) return CALC_CONSTANTS[name];
      if (variables && name in variables) return variables[name];
      throw new Error(`Unknown identifier "${name}"`);
    }
    throw new Error(`Unexpected token`);
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error("Unexpected trailing input");
  if (Number.isNaN(result)) throw new Error("Not a number");
  return result;
}

function formatCalcResult(value) {
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "-∞";
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded);
}

function initScientificCalculator({ formId }) {
  const root = document.getElementById(formId);
  if (!root) return;

  const modeButtons = root.querySelectorAll("[data-calc-mode]");
  const calcPanel = root.querySelector('[data-calc-panel="calculator"]');
  const graphPanel = root.querySelector('[data-calc-panel="grapher"]');

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const mode = btn.dataset.calcMode;
      calcPanel.style.display = mode === "calculator" ? "" : "none";
      graphPanel.style.display = mode === "grapher" ? "" : "none";
    });
  });

  initCalculatorKeypad(calcPanel);
  initFunctionGrapher(graphPanel);
}

function initCalculatorKeypad(panel) {
  const display = panel.querySelector("[data-calc-display]");
  const errorEl = panel.querySelector("[data-calc-error]");
  let expression = "";

  function render() {
    display.textContent = expression || "0";
  }

  panel.querySelectorAll("[data-calc-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.calcKey;
      errorEl.textContent = "";

      if (key === "clear") {
        expression = "";
      } else if (key === "back") {
        expression = expression.slice(0, -1);
      } else if (key === "equals") {
        try {
          const result = evaluateExpression(expression);
          expression = formatCalcResult(result);
        } catch (err) {
          errorEl.textContent = err.message;
        }
      } else {
        expression += key;
      }
      render();
    });
  });

  render();
}

function initFunctionGrapher(panel) {
  const form = panel.querySelector("form");
  const errorEl = panel.querySelector("[data-calc-error]");
  const svg = panel.querySelector("[data-graph-svg]");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const expr = form.expression.value.trim();
    const xMin = Number(form.x_min.value);
    const xMax = Number(form.x_max.value);

    if (!expr) {
      errorEl.textContent = "Enter a function of x, e.g. sin(x)";
      return;
    }
    if (xMax <= xMin) {
      errorEl.textContent = "Max x must be greater than min x.";
      return;
    }

    const samples = 300;
    const points = [];
    for (let i = 0; i <= samples; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / samples;
      try {
        const y = evaluateExpression(expr, { x });
        if (Number.isFinite(y)) points.push({ x, y });
      } catch (err) {
        errorEl.textContent = err.message;
        return;
      }
    }

    if (points.length < 2) {
      errorEl.textContent = "Couldn't plot this function over the given range.";
      return;
    }

    renderGraph(svg, points, xMin, xMax);
  });
}

function renderGraph(svg, points, xMin, xMax) {
  const width = 600;
  const height = 320;
  const padding = 30;

  const yValues = points.map((p) => p.y);
  let yMin = Math.min(...yValues);
  let yMax = Math.max(...yValues);
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  }
  const yPad = (yMax - yMin) * 0.1;
  yMin -= yPad;
  yMax += yPad;

  const toSvgX = (x) => padding + ((x - xMin) / (xMax - xMin)) * (width - 2 * padding);
  const toSvgY = (y) => height - padding - ((y - yMin) / (yMax - yMin)) * (height - 2 * padding);

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${toSvgX(p.x).toFixed(2)},${toSvgY(p.y).toFixed(2)}`).join(" ");

  const parts = [`<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`];
  parts.push(
    `<rect x="0" y="0" width="${width}" height="${height}" fill="none" stroke="var(--color-border)" stroke-width="1"/>`
  );

  if (yMin < 0 && yMax > 0) {
    const zeroY = toSvgY(0).toFixed(2);
    parts.push(`<line x1="${padding}" y1="${zeroY}" x2="${width - padding}" y2="${zeroY}" stroke="var(--color-border)" stroke-width="1"/>`);
  }
  if (xMin < 0 && xMax > 0) {
    const zeroX = toSvgX(0).toFixed(2);
    parts.push(`<line x1="${zeroX}" y1="${padding}" x2="${zeroX}" y2="${height - padding}" stroke="var(--color-border)" stroke-width="1"/>`);
  }

  parts.push(`<path d="${path}" fill="none" stroke="var(--color-primary)" stroke-width="2"/>`);
  parts.push("</svg>");

  svg.innerHTML = parts.join("");
}
