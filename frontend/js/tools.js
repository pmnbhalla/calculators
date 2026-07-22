/**
 * Registry of every calculator on the site, plus a small inline-SVG icon set.
 * Drives the hub grid and the "More calculators" section on every page, so
 * adding a new tool is a one-line registry entry rather than editing markup
 * on every page.
 */
const TOOL_ICON_PATHS = {
  calculator:
    '<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/><line x1="8" y1="15" x2="8" y2="15.01"/><line x1="12" y1="15" x2="12" y2="15.01"/><line x1="16" y1="15" x2="16" y2="15.01"/><line x1="8" y1="19" x2="8" y2="19.01"/><line x1="12" y1="19" x2="16" y2="19"/>',
  car:
    '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><rect x="3" y="11" width="18" height="6" rx="2"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
  home:
    '<path d="M4 11l8-7 8 7"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>',
  cash:
    '<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="12" cy="12" r="2.5"/><line x1="6" y1="10" x2="6" y2="10.01"/><line x1="18" y1="14" x2="18" y2="14.01"/>',
  percentBadge:
    '<circle cx="12" cy="12" r="9"/><line x1="8" y1="16" x2="16" y2="8"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/>',
  trendingUp:
    '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/>',
  repeat:
    '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  piggyBank:
    '<ellipse cx="12" cy="13" rx="8" ry="6"/><path d="M4 13v3a2 2 0 0 0 2 2h1"/><path d="M20 13v2"/><circle cx="9" cy="12" r="0.75"/><path d="M15 8l2-2 2 1-1 3"/><path d="M9 19v2"/><path d="M15 19v2"/>',
  swap:
    '<path d="M4 7h13"/><path d="M14 4l3 3-3 3"/><path d="M20 17H7"/><path d="M10 14l-3 3 3 3"/>',
  creditCard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/>',
};

function toolIconSvg(name, size = 22) {
  const path = TOOL_ICON_PATHS[name] || TOOL_ICON_PATHS.calculator;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

const CALCULATOR_TOOLS = [
  {
    slug: "car-loan-emi",
    title: "Car Loan EMI",
    description: "Estimate your monthly car loan installment based on price, interest rate, and tenure.",
    href: "/car-loan-emi-calculator.html",
    icon: "car",
    group: "Loans & EMI",
  },
  {
    slug: "home-loan-emi",
    title: "Home Loan EMI",
    description: "Estimate your monthly home loan installment and see how much interest you'll pay over time.",
    href: "/home-loan-emi-calculator.html",
    icon: "home",
    group: "Loans & EMI",
  },
  {
    slug: "personal-loan-emi",
    title: "Personal Loan EMI",
    description: "Estimate your monthly personal loan installment based on amount, interest rate, and tenure.",
    href: "/personal-loan-emi-calculator.html",
    icon: "cash",
    group: "Loans & EMI",
  },
  {
    slug: "mortgage",
    title: "Mortgage Calculator",
    description: "Estimate your full monthly mortgage payment including taxes, insurance, PMI, and HOA.",
    href: "/mortgage-calculator.html",
    icon: "percentBadge",
    group: "Loans & EMI",
  },
  {
    slug: "compound-interest",
    title: "Compound Interest",
    description: "See how a lump-sum investment grows over time with your choice of compounding frequency.",
    href: "/compound-interest-calculator.html",
    icon: "trendingUp",
    group: "Investing & Retirement",
  },
  {
    slug: "sip",
    title: "SIP Calculator",
    description: "Estimate the future value of a monthly systematic investment plan.",
    href: "/sip-calculator.html",
    icon: "repeat",
    group: "Investing & Retirement",
  },
  {
    slug: "retirement",
    title: "Retirement Calculator",
    description: "Project your retirement corpus and estimate a sustainable monthly pension.",
    href: "/retirement-calculator.html",
    icon: "piggyBank",
    group: "Investing & Retirement",
  },
  {
    slug: "currency-converter",
    title: "Currency Converter",
    description: "Convert between currencies using live exchange rates.",
    href: "/currency-converter.html",
    icon: "swap",
    group: "Everyday",
  },
  {
    slug: "credit-card-payoff",
    title: "Credit Card Payoff",
    description: "Find out how long it takes to pay off your credit card balance and how much interest you'll pay.",
    href: "/credit-card-payoff-calculator.html",
    icon: "creditCard",
    group: "Loans & EMI",
  },
];

function renderToolGrid(container, { exclude } = {}) {
  if (!container) return;
  const tools = CALCULATOR_TOOLS.filter((tool) => tool.slug !== exclude);
  container.innerHTML = tools
    .map(
      (tool) => `
    <a class="tool-card" href="${tool.href}">
      ${toolIconSvg(tool.icon)}
      <h2>${tool.title}</h2>
      <p class="visually-hidden">${tool.description}</p>
    </a>`
    )
    .join("");
}
