const number = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0
});
const pct = value => value.toFixed(2) + "%";
const get = id => document.getElementById(id);
const caseLinks = [...document.querySelectorAll("[data-case]")];

function conversion(device) {
  const labels = ["Session → product view", "Product view → cart", "Cart → checkout", "Checkout → purchase"];
  const rows = funnel[device].map(([total, converted], index) => ({
  label: labels[index], value: 100 * (total - converted) / total,
  count: number.format(total - converted) + " of " + number.format(total) + " sessions without the next event"
}));
  const [checkout, purchased] = funnel[device][3];
  const checkoutLoss = checkout - purchased;
  const mainFinding = number.format(checkoutLoss) + " of " + number.format(checkout) +
    " checkout sessions (" + pct(100 * checkoutLoss / checkout) + ") had no recorded purchase.";
  const context = {
    "All devices": " Product view to cart lost a larger share (80.30%). I’d start with checkout because 6,261 sessions reached a late stage without a recorded purchase.",
    Desktop: " Desktop had the most incomplete checkouts and the highest drop-off rate. I’d compare checkout layouts and traffic sources to see whether the experience or visitor mix helps explain the gap.",
    Mobile: " Mobile had the lowest drop-off rate, but 2,481 checkout sessions still had no recorded purchase. I’d look for form errors or payment failures in those sessions.",
    Tablet: " Tablet had 240 checkout starts. I’d check whether the pattern holds over a longer period before prioritizing a tablet-specific fix."
  };
  return {
    heading: "Session drop-off by step", rows, max: 100, format: "percent", highlight: 3,
    stats: [["Checkout starts", number.format(checkout)], ["Without purchase", number.format(checkoutLoss)], ["Checkout drop-off", pct(rows[3].value)]],
    finding: mainFinding + context[device],
    summary: {
      "All devices": "6,261 checkout sessions had no recorded purchase. I’d start there because these shoppers were already close to buying.",
      Desktop: "Desktop had the highest checkout drop-off rate and the most incomplete checkouts.",
      Mobile: "Mobile had the lowest checkout drop-off rate.",
      Tablet: "Tablet’s checkout drop-off rate was close to desktop’s, on just 240 starts."
    }[device],
    check: "I’d verify event order, then compare exits around shipping-cost disclosure, form errors, and payment failures where those events are tracked. That would help me choose which explanation to test.",
    action: "If exits cluster around shipping costs, I’d randomly assign shoppers to the current checkout or one that shows estimated shipping costs earlier.",
    measure: "I’d set the smallest worthwhile lift in checkout completion before launch, then use the confidence interval to judge whether the test supports that lift. I’d monitor revenue per assigned shopper as a guardrail."
  };
}

function retention(cohort) {
  const [size, ...active] = cohorts[cohort];
  const rows = active.map((count, index) => ({
    label: "Week " + (index + 1), value: 100 * count / size,
    count: number.format(count) + " of " + number.format(size) + " cohort users active"
  }));
  return {
    heading: "Weekly return rate", rows, max: 8, format: "percent", highlight: 0,
    stats: [["Cohort size", number.format(size)], ["Week-one returners", number.format(active[0])], ["Week-one return rate", pct(rows[0].value)]],
    summary: {
      "Nov 9, 2020": "This cohort had the highest return rate in weeks one and four.",
      "Nov 23, 2020": "This cohort had the lowest week-four return rate, at 0.76%.",
      "Dec 7, 2020": "The largest cohort had the fewest week-one returners."
    }[cohort],
    finding: {
  "Nov 9, 2020": "This cohort had the highest return rate in both week one (6.68%) and week four (2.46%). I’d use it as a benchmark to see what later visitors did differently on their first visit.",
  "Nov 23, 2020": "Week-one retention was in the middle at 5.08%, but by week four it was the lowest of the three cohorts at 0.76%. I’d check weeks two and three to see when this group started falling behind.",
  "Dec 7, 2020": "This was the largest cohort, yet it had the fewest visitors return in week one: 947 out of 28,545 (3.32%). I’d check what changed in where those visitors came from and what they did on their first visit."
}[cohort],
    check: "For root-cause analysis, I’d use BigQuery SQL to compare return rates within each channel. If the gap remains, I’d check first-visit product views, add-to-cart rates, and feature rollouts.",
    action: "If traffic mix explains the gap, I’d review December campaigns. If fewer visitors reach product pages within the same channel, I’d review the landing pages and collect Voice of Customer feedback.",
    measure: "If feedback points to product discovery, I’d A/B test clearer product categories. I’d measure next-week return rate and keep first-visit purchase rate as a guardrail."
  };
}

function performance(metric) {
  const {rows, ...report} = kpis[metric];
  const revenue = report.format === "dollars";
  const display = revenue ? value => dollars.format(value) : value => number.format(value);
  const prior = rows[0][1];
  const latest = rows[1][1];
  return {
    ...report,
    stats: [["November", display(prior)], ["December", display(latest)], ["Recorded change", "+" + ((latest / prior - 1) * 100).toFixed(1) + "%"]],
    summary: revenue
      ? "More orders outweighed a drop in average revenue per order from $73.90 to $68.65."
      : "Recorded orders rose 83.1%. Early November purchase activity warrants a tracking check.",
    rows: rows.map(([label, value]) => ({label, value})),
    highlight: rows.length - 1
  };
}

const briefs = {
  conversion: [
    "Where can we recover the most purchases?",
    "BigQuery SQL and Tableau. Compared the rate and volume of drop-offs by device.",
    "If fees drive exits, test showing them earlier. Track checkout completion and revenue per shopper."
  ],
  retention: [
    "Why did fewer December visitors come back?",
    "BigQuery SQL and four-week cohort analysis.",
    "Check traffic mix first. If product discovery is the issue, test clearer categories. Track return rate and first-visit purchases."
  ],
  performance: [
    "Did revenue change because of order volume or spend per order?",
    "BigQuery SQL and revenue decomposition.",
    "Verify November tracking before acting. Track orders and revenue per order together."
  ]
};

const cases = {
  conversion: {
    title: "56.37% checkout drop-off · Where I’d investigate first",
    source: ga4, filter: "Device", defaultOption: "All devices", options: Object.keys(funnel), report: conversion,
    method: "For each step, I divided sessions without the next event by sessions with the starting event. The events are counted within the same visit. Timestamp order is a follow-up check.",
    links: [["Device funnel SQL", repo + "SQL/08_funnel_by_device.sql"], ["Device export", repo + "data/funnel_by_device.csv.csv"], ["Overall drop-off export", repo + "data/stage_dropoff.csv.csv"], ["Tableau dashboard", repo + "Dashboards/Funnel.png"]]
  },
  retention: {
    title: "6.68% vs. 3.32% · Why did fewer visitors return?",
    source: ga4, filter: "First observed week", defaultOption: "Nov 9, 2020", options: Object.keys(cohorts), report: retention,
    method: "I grouped users by their first observed week and measured the share who came back in each of the next four weeks. Customer feedback is a proposed follow-up.",
    links: [["Cohort SQL", repo + "SQL/06_cohort_retention.sql"], ["Cohort export", repo + "data/cohort_retention.csv.csv"]]
  },
  performance: {
    title: "Revenue rose 70.1% · What drove the increase?",
    source: ga4, filter: "Metric", defaultOption: "Gross purchase revenue", options: Object.keys(kpis), report: performance,
    method: "This case sums the daily GA4 export for November and December 2020. November has 30 days and December has 31. Nov 1–10 had 368 sessions with a purchase event and zero valid orders. Holding November revenue per order fixed, higher order volume added about $77,298 to recorded revenue and the lower average offset about $12,096.",
    links: [["Daily KPI SQL", repo + "SQL/07_overview_daily.sql"], ["Daily GA4 export", repo + "data/overview_daily.csv.csv"]]
  }
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showResult(caseId, option) {
  const report = cases[caseId].report(option);
  const chart = element("div", "", "chart");
  const stats = element("dl", "", "chart-stats");
  for (const [label, value] of report.stats) {
    const stat = element("div");
    stat.append(element("dt", label), element("dd", value));
    stats.append(stat);
  }
  chart.append(stats, element("h4", report.heading));
  report.rows.forEach(({label, value, count}, index) => {
    const row = element("div", "", index === report.highlight ? "bar-row highlight" : "bar-row");
    const labelRow = element("div", "", "bar-label");
    const valueText = {percent: pct, dollars: value => dollars.format(value), number: value => number.format(value)};
    labelRow.append(element("span", label), element("strong", valueText[report.format](value)));
    const track = element("div", "", "track");
    track.setAttribute("aria-hidden", "true");
    const fill = element("span", "", "fill");
    fill.style.width = 100 * value / report.max + "%";
    track.append(fill);
    row.append(labelRow, track);
    if (count) row.append(element("span", count, "metric-count"));
    chart.append(row);
  });
  const decision = element("div", "", "decision");
  const [problem, approach, impact] = briefs[caseId];
  const deviceOnly = caseId === "conversion" && option !== "All devices";
  const sections = deviceOnly ? [["Key Finding", report.finding]] : [
    ["Problem", problem],
    ["Approach / Tools", approach],
    ["Key Finding", report.summary],
    ["Decision & success metric", impact]
  ];
  for (const [heading, description] of sections) {
    const line = element("p", "", "brief-line");
    line.append(element("strong", heading + "."), document.createTextNode(" " + description));
    decision.append(line);
  }
  get("result").replaceChildren(chart, decision);
  showMethod(caseId, report, deviceOnly);
}

function showMethod(caseId, report, deviceOnly) {
  const method = get("method");
  const selected = cases[caseId];
  method.replaceChildren(element("p", selected.method));
  if (!deviceOnly) {
    for (const [heading, description] of [
      ["What the data shows", report.finding],
      ["What I’d verify", report.check],
      ["What I’d do", report.action],
      ["How I’d measure success", report.measure]
    ]) {
      const paragraph = element("p");
      paragraph.append(element("strong", heading + "."), document.createTextNode(" " + description));
      method.append(paragraph);
    }
  }
  for (const [label, href] of selected.links) {
    const link = element("a", label);
    link.href = href;
    const paragraph = element("p");
    paragraph.append(link);
    method.append(paragraph);
  }
}

let activeCase;

function route() {
  const hash = window.location.hash.slice(1);
  const requestedCase = Object.hasOwn(cases, hash);
  if (!requestedCase && activeCase) return;
  const caseId = requestedCase ? hash : "conversion";
  const selected = cases[caseId];
  if (activeCase !== caseId) {
    activeCase = caseId;
    get("case-source").textContent = selected.source;
    get("case-title").textContent = selected.title;
    get("case-description").textContent = {
      conversion: "Compare devices and see why I’d investigate checkout first.",
      retention: "Compare return rates for three groups of first-time observed visitors.",
      performance: "Compare November and December revenue and orders."
    }[caseId];
    get("filter-label").textContent = selected.filter;
    for (const link of caseLinks) {
      if (link.dataset.case === caseId) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const controls = get("filters");
    const buttons = selected.options.map(option => {
      const button = element("button", option);
      button.type = "button";
      button.setAttribute("aria-pressed", String(option === selected.defaultOption));
      button.addEventListener("click", () => {
        for (const control of controls.children) control.setAttribute("aria-pressed", String(control === button));
        showResult(caseId, option);
      });
      return button;
    });
    controls.replaceChildren(...buttons);
    get("method").parentElement.open = false;
    showResult(caseId, selected.defaultOption);
  }
  if (requestedCase) {
    get("case-title").focus({preventScroll: true});
    get("case").scrollIntoView();
  }
}

for (const link of document.querySelectorAll(".case-links a, .hero-data a")) {
  link.addEventListener("click", () => {
    if (window.location.hash === link.hash) route();
  });
}
window.addEventListener("hashchange", route);
route();
