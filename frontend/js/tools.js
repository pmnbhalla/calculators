/**
 * Registry of every calculator on the site, plus a small inline-SVG icon set.
 * Drives the hub grid and the "More calculators" section on every page, so
 * adding a new tool is a one-line registry entry rather than editing markup
 * on every page. `category` is the top-level section (Finance & Money,
 * Health & Fitness, ...); `group` is a finer-grained label within it.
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
  scale:
    '<rect x="3" y="13" width="18" height="8" rx="2"/><circle cx="12" cy="17" r="1.5"/><path d="M8 13a4 4 0 0 1 8 0"/>',
  flame:
    '<path d="M12 21c4 0 7-2.5 7-6.5 0-3-2-5-3-6 .3 2-1 3-2 2 .5-3-1-5-3-6-.5 3-3 4-4 7-1 2-1 4 0 6 .5 1 2 3.5 5 3.5z"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  ruler:
    '<rect x="3" y="7" width="18" height="10" rx="2"/><line x1="7" y1="7" x2="7" y2="11"/><line x1="11" y1="7" x2="11" y2="11"/><line x1="15" y1="7" x2="15" y2="11"/><line x1="19" y1="7" x2="19" y2="11"/>',
  droplet:
    '<path d="M12 3c4 5 7 8.5 7 12a7 7 0 0 1-14 0c0-3.5 3-7 7-12z"/>',
  graduationCap:
    '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1 3 3 6 3s6-2 6-3v-5"/>',
  barChart:
    '<line x1="6" y1="20" x2="6" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="14"/>',
  box:
    '<path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M3 7l9 5 9-5"/><path d="M12 12v9"/>',
  paintRoller:
    '<rect x="3" y="4" width="14" height="6" rx="1"/><line x1="8" y1="10" x2="8" y2="14"/><rect x="6" y="14" width="4" height="7" rx="1"/>',
  grid:
    '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  briefcase:
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="2" y1="13" x2="22" y2="13"/>',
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
    category: "Finance & Money",
    group: "Loans & EMI",
  },
  {
    slug: "home-loan-emi",
    title: "Home Loan EMI",
    description: "Estimate your monthly home loan installment and see how much interest you'll pay over time.",
    href: "/home-loan-emi-calculator.html",
    icon: "home",
    category: "Finance & Money",
    group: "Loans & EMI",
  },
  {
    slug: "personal-loan-emi",
    title: "Personal Loan EMI",
    description: "Estimate your monthly personal loan installment based on amount, interest rate, and tenure.",
    href: "/personal-loan-emi-calculator.html",
    icon: "cash",
    category: "Finance & Money",
    group: "Loans & EMI",
  },
  {
    slug: "mortgage",
    title: "Mortgage Calculator",
    description: "Estimate your full monthly mortgage payment including taxes, insurance, PMI, and HOA.",
    href: "/mortgage-calculator.html",
    icon: "percentBadge",
    category: "Finance & Money",
    group: "Loans & EMI",
  },
  {
    slug: "compound-interest",
    title: "Compound Interest",
    description: "See how a lump-sum investment grows over time with your choice of compounding frequency.",
    href: "/compound-interest-calculator.html",
    icon: "trendingUp",
    category: "Finance & Money",
    group: "Investing & Retirement",
  },
  {
    slug: "sip",
    title: "SIP Calculator",
    description: "Estimate the future value of a monthly systematic investment plan.",
    href: "/sip-calculator.html",
    icon: "repeat",
    category: "Finance & Money",
    group: "Investing & Retirement",
  },
  {
    slug: "retirement",
    title: "Retirement Calculator",
    description: "Project your retirement corpus and estimate a sustainable monthly pension.",
    href: "/retirement-calculator.html",
    icon: "piggyBank",
    category: "Finance & Money",
    group: "Investing & Retirement",
  },
  {
    slug: "currency-converter",
    title: "Currency Converter",
    description: "Convert between currencies using live exchange rates.",
    href: "/currency-converter.html",
    icon: "swap",
    category: "Finance & Money",
    group: "Everyday",
  },
  {
    slug: "credit-card-payoff",
    title: "Credit Card Payoff",
    description: "Find out how long it takes to pay off your credit card balance and how much interest you'll pay.",
    href: "/credit-card-payoff-calculator.html",
    icon: "creditCard",
    category: "Finance & Money",
    group: "Loans & EMI",
  },
  {
    slug: "bmi",
    title: "BMI Calculator",
    description: "Calculate your Body Mass Index and see which weight category it falls into.",
    href: "/bmi-calculator.html",
    icon: "scale",
    category: "Health & Fitness",
    group: "Health & Fitness",
  },
  {
    slug: "calorie-tdee",
    title: "Calorie / TDEE Calculator",
    description: "Estimate your daily calorie needs based on your body stats and activity level.",
    href: "/calorie-tdee-calculator.html",
    icon: "flame",
    category: "Health & Fitness",
    group: "Health & Fitness",
  },
  {
    slug: "pregnancy-due-date",
    title: "Pregnancy Due Date",
    description: "Estimate your due date and current gestational age from your last menstrual period.",
    href: "/pregnancy-due-date-calculator.html",
    icon: "calendar",
    category: "Health & Fitness",
    group: "Health & Fitness",
  },
  {
    slug: "body-fat",
    title: "Body Fat Percentage",
    description: "Estimate your body fat percentage using the US Navy circumference method.",
    href: "/body-fat-calculator.html",
    icon: "ruler",
    category: "Health & Fitness",
    group: "Health & Fitness",
  },
  {
    slug: "water-intake",
    title: "Water Intake Calculator",
    description: "Estimate your recommended daily water intake based on weight and activity.",
    href: "/water-intake-calculator.html",
    icon: "droplet",
    category: "Health & Fitness",
    group: "Health & Fitness",
  },
  {
    slug: "percentage",
    title: "Percentage Calculator",
    description: "Calculate percent of a value, what percent one value is of another, or percentage change.",
    href: "/percentage-calculator.html",
    icon: "percentBadge",
    category: "Everyday & Utility",
    group: "Everyday & Utility",
  },
  {
    slug: "age",
    title: "Age Calculator",
    description: "Calculate your exact age in years, months, and days from your date of birth.",
    href: "/age-calculator.html",
    icon: "calendar",
    category: "Everyday & Utility",
    group: "Everyday & Utility",
  },
  {
    slug: "date-diff",
    title: "Date Difference Calculator",
    description: "Calculate the exact difference in years, months, and days between two dates.",
    href: "/date-difference-calculator.html",
    icon: "calendar",
    category: "Everyday & Utility",
    group: "Everyday & Utility",
  },
  {
    slug: "unit-converter",
    title: "Unit Converter",
    description: "Convert between length, weight, and temperature units instantly.",
    href: "/unit-converter.html",
    icon: "swap",
    category: "Everyday & Utility",
    group: "Everyday & Utility",
  },
  {
    slug: "gpa",
    title: "GPA Calculator",
    description: "Calculate your weighted GPA from your course grades and credit hours.",
    href: "/gpa-calculator.html",
    icon: "graduationCap",
    category: "Everyday & Utility",
    group: "Everyday & Utility",
  },
  {
    slug: "cgpa",
    title: "CGPA Calculator",
    description: "Calculate your cumulative GPA across multiple semesters, weighted by credit hours.",
    href: "/cgpa-calculator.html",
    icon: "graduationCap",
    category: "Education & Student",
    group: "Education & Student",
  },
  {
    slug: "scientific-calculator",
    title: "Scientific & Graphing Calculator",
    description: "A free scientific calculator with trig, log, and exponent functions, plus a graphing mode.",
    href: "/scientific-calculator.html",
    icon: "calculator",
    category: "Education & Student",
    group: "Education & Student",
  },
  {
    slug: "statistics",
    title: "Statistics Calculator",
    description: "Calculate mean, median, mode, standard deviation, or fit a linear regression line.",
    href: "/statistics-calculator.html",
    icon: "barChart",
    category: "Education & Student",
    group: "Education & Student",
  },
  {
    slug: "concrete",
    title: "Concrete Calculator",
    description: "Estimate the concrete volume and number of bags needed for a slab or footing.",
    href: "/concrete-calculator.html",
    icon: "box",
    category: "Niche & Professional",
    group: "Construction & Materials",
  },
  {
    slug: "paint",
    title: "Paint Calculator",
    description: "Estimate how much paint you need based on wall area, coats, and coverage rate.",
    href: "/paint-calculator.html",
    icon: "paintRoller",
    category: "Niche & Professional",
    group: "Construction & Materials",
  },
  {
    slug: "tile",
    title: "Tile Calculator",
    description: "Estimate how many tiles and boxes you need for a room, including wastage.",
    href: "/tile-calculator.html",
    icon: "grid",
    category: "Niche & Professional",
    group: "Construction & Materials",
  },
  {
    slug: "real-estate-roi",
    title: "Real Estate ROI Calculator",
    description: "Calculate gross/net rental yield, cap rate, and cash-on-cash return on a rental property.",
    href: "/real-estate-roi-calculator.html",
    icon: "home",
    category: "Niche & Professional",
    group: "Real Estate",
  },
  {
    slug: "break-even",
    title: "Break-Even Calculator",
    description: "Calculate how many units you need to sell to cover your fixed costs.",
    href: "/break-even-calculator.html",
    icon: "target",
    category: "Niche & Professional",
    group: "Business",
  },
  {
    slug: "margin",
    title: "Margin Calculator",
    description: "Calculate profit margin and markup from cost and revenue.",
    href: "/margin-calculator.html",
    icon: "percentBadge",
    category: "Niche & Professional",
    group: "Business",
  },
  {
    slug: "payroll",
    title: "Payroll Calculator",
    description: "Calculate gross-to-net pay from hourly rate, overtime, and deductions.",
    href: "/payroll-calculator.html",
    icon: "briefcase",
    category: "Niche & Professional",
    group: "Business",
  },
];

function toolTileHtml(tool) {
  return `
    <a class="tool-card" href="${tool.href}">
      ${toolIconSvg(tool.icon)}
      <h2>${tool.title}</h2>
      <p class="visually-hidden">${tool.description}</p>
    </a>`;
}

/**
 * Renders a flat grid, defaulting to tools in the same category as the
 * excluded (current-page) tool -- pass `category` explicitly to override.
 */
function renderToolGrid(container, { exclude, category } = {}) {
  if (!container) return;
  const currentTool = CALCULATOR_TOOLS.find((tool) => tool.slug === exclude);
  const targetCategory = category || currentTool?.category;
  const tools = CALCULATOR_TOOLS.filter(
    (tool) => tool.slug !== exclude && (!targetCategory || tool.category === targetCategory)
  );
  container.innerHTML = tools.map(toolTileHtml).join("");
}

/** Renders every tool grouped under a heading per category. */
function renderGroupedToolGrid(container) {
  if (!container) return;
  const categories = [...new Set(CALCULATOR_TOOLS.map((tool) => tool.category))];
  container.innerHTML = categories
    .map((category) => {
      const tools = CALCULATOR_TOOLS.filter((tool) => tool.category === category);
      return `
        <h2 class="section-label">${category}</h2>
        <div class="tool-card-grid">${tools.map(toolTileHtml).join("")}</div>`;
    })
    .join("");
}
