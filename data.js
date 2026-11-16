const project = "https://github.com/rjawale2/ecommerce-analytics";
const repo = project + "/blob/main/";
const ga4 = "Public GA4 e-commerce sample · Nov 2020–Jan 2021";

const funnel = {
  "All devices": [[360129, 77020], [77020, 15173], [15188, 5961], [11106, 4845]],
  Desktop: [[208942, 44819], [44819, 8780], [8790, 3426], [6392, 2748]],
  Mobile: [[143185, 30501], [30501, 6072], [6077, 2405], [4474, 1993]],
  Tablet: [[8002, 1700], [1700, 321], [321, 130], [240, 104]]
};
const cohorts = {
  "Nov 9, 2020": [16232, 1085, 507, 416, 400],
  "Nov 23, 2020": [20072, 1020, 533, 318, 152],
  "Dec 7, 2020": [28545, 947, 270, 194, 298]
};
const kpis = {
  "Gross purchase revenue": {
    heading: "Monthly gross purchase revenue",
    rows: [["November 2020", 92964], ["December 2020", 158166]],
    format: "dollars", max: 175000,
    finding: "Recorded revenue rose 70.1%, from $92,964 to $158,166. Valid orders rose 83.1%, while average revenue per valid order fell from $73.90 to $68.65. Higher order volume drove the recorded increase.",
    check: "I’d reconcile the totals in BigQuery. Nov 1–10 had 368 purchase sessions and zero valid orders.",
    action: "After checking order tracking, I’d compare order volume and revenue per order by product category.",
    measure: "I’d track gross revenue, valid orders, and revenue per order together."
  },
  "Valid orders": {
    heading: "Monthly valid orders",
    rows: [["November 2020", 1258], ["December 2020", 2304]],
    format: "number", max: 2500,
    finding: "Recorded valid orders rose from 1,258 to 2,304. Sessions rose 23.0%, and the share of sessions with a purchase event increased from 1.49% to 1.59%. I’d check order tracking before explaining why the recorded order count grew much faster than traffic.",
    check: "I’d use SQL to check Nov 1–10 purchase events for missing or duplicate transaction IDs.",
    action: "If order tracking explains part of the increase, I’d quantify that first. Then I’d compare sessions and purchase-session rates by acquisition channel to see where shopper behavior changed.",
    measure: "I’d track valid orders and purchase-session rate by channel. I’d also flag days with purchase activity and zero valid orders for review."
  }
};
