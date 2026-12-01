const Order = require("../../models/Order");
const SessionModel = require("../../models/session.js");

const IST = "Asia/Kolkata";
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_LOCATIONS = 12;

const CATEGORY_META = {
  sessions: {
    label: "One-on-One Sessions",
    color: "#4F46E5",
    unitLabel: "Sessions booked",
  },
  cards: { label: "Cards", color: "#06B6D4", unitLabel: "Units sold" },
  books: { label: "Books", color: "#F59E0B", unitLabel: "Copies sold" },
  combos: { label: "Combos", color: "#EC4899", unitLabel: "Combos sold" },
  toonland: { label: "Toonland", color: "#10B981", unitLabel: "Units sold" },
  subscriptions: {
    label: "Subscriptions",
    color: "#8B5CF6",
    unitLabel: "Plans sold",
  },
  assessments: {
    label: "Assessments",
    color: "#F97316",
    unitLabel: "Assessments sold",
  },
  other: { label: "Other", color: "#94A3B8", unitLabel: "Units sold" },
};

const PRODUCT_TYPE_TO_CATEGORY = {
  session: "sessions",
  cards: "cards",
  book: "books",
  combo: "combos",
  toonland: "toonland",
};

const ORDER_TYPE_TO_CATEGORY = {
  consultancy_purchase: "sessions",
  subscription_purchase: "subscriptions",
  assessment_purchase: "assessments",
  product_purchase: "other",
};

const getMeta = (key) => CATEGORY_META[key] || CATEGORY_META.other;

/* ---------------- Date helpers (IST) ---------------- */

// "YYYY-MM-DD" in IST
const istDayKey = (date) => date.toLocaleDateString("en-CA", { timeZone: IST });

const startOfIstDay = (date) => new Date(`${istDayKey(date)}T00:00:00+05:30`);

const formatDay = (date) =>
  date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: IST,
  });

const formatMonth = (date) =>
  date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: IST,
  });

const parseDays = (value) => {
  const n = parseInt(value, 10);
  if (isNaN(n) || n < 1) return 30;
  return Math.min(n, 365);
};

const getDateRange = (days) => {
  const end = new Date();
  const start = new Date(startOfIstDay(end).getTime() - (days - 1) * DAY_MS);
  const prevStart = new Date(start.getTime() - days * DAY_MS);
  return { start, end, prevStart };
};

// Daily buckets up to 14 days, weekly up to 120 days, monthly after that
const buildTrendBuckets = (start, days) => {
  const mode = days <= 14 ? "day" : days <= 120 ? "week" : "month";
  const buckets = [];
  const indexByKey = new Map();

  if (mode === "week") {
    const count = Math.ceil(days / 7);
    for (let i = 0; i < count; i++) {
      const d = new Date(start.getTime() + i * 7 * DAY_MS);
      buckets.push({ period: `Wk of ${formatDay(d)}`, values: {} });
    }
  } else {
    for (let i = 0; i < days; i++) {
      const d = new Date(start.getTime() + i * DAY_MS);
      const key = mode === "day" ? istDayKey(d) : istDayKey(d).slice(0, 7);
      if (!indexByKey.has(key)) {
        indexByKey.set(key, buckets.length);
        buckets.push({
          period: mode === "day" ? formatDay(d) : formatMonth(d),
          values: {},
        });
      }
    }
  }

  const indexOf = (date) => {
    if (mode === "week") {
      const idx = Math.floor((date.getTime() - start.getTime()) / (7 * DAY_MS));
      return Math.max(0, Math.min(buckets.length - 1, idx));
    }
    const key = mode === "day" ? istDayKey(date) : istDayKey(date).slice(0, 7);
    return indexByKey.get(key);
  };

  return { buckets, indexOf };
};

/* ---------------- Order helpers ---------------- */

const getCategoryKey = (order, item) => {
  if (order.order_type === "consultancy_purchase") return "sessions";
  if (item?.productType && PRODUCT_TYPE_TO_CATEGORY[item.productType]) {
    return PRODUCT_TYPE_TO_CATEGORY[item.productType];
  }
  return ORDER_TYPE_TO_CATEGORY[order.order_type] || "other";
};

// Turns one order into revenue lines (one per item, or one line for sessions / subscriptions)
const buildLines = (order) => {
  const amount = Number(order.amount) || 0;
  const items = Array.isArray(order.items) ? order.items : [];

  if (order.order_type === "consultancy_purchase" || items.length === 0) {
    return [
      {
        category: getCategoryKey(order),
        name: order.productInfo || "Unknown",
        price: amount,
        units: 1,
        revenue: amount,
      },
    ];
  }

  const subtotal = items.reduce(
    (sum, it) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 1),
    0,
  );
  // scale to what was actually paid (coupons / discounts)
  const ratio = subtotal > 0 ? amount / subtotal : 1;

  return items.map((it) => {
    const units = Number(it.quantity) || 1;
    const price = Number(it.price) || 0;
    return {
      category: getCategoryKey(order, it),
      name: it.productName || "Unknown",
      price,
      units,
      revenue: price * units * ratio,
    };
  });
};

const clean = (value) => (typeof value === "string" ? value.trim() : "");

const resolveLocation = (order, sessionState) => {
  const addr = order.shippingAddress || order.billingAddress || {};
  const city = clean(addr.city);
  const state = clean(addr.state) || clean(sessionState);

  if (city || state) {
    return { city: city || state, state: city ? state : "" };
  }

  const userLocation = clean(order.user?.location);
  if (userLocation) return { city: userLocation, state: "" };

  return { city: "Unknown", state: "" };
};

/* ---------------- Controller ---------------- */

const getSalesAnalytics = async (req, res) => {
  try {
    const days = parseDays(req.query.days);
    const { start, end, prevStart } = getDateRange(days);

    // current period + previous period (for growth) in one query
    const orders = await Order.find({
      status: "SUCCESS",
      purchaseDate: { $gte: prevStart, $lte: end },
    })
      .select(
        "user items amount productInfo order_type products purchaseDate shippingAddress billingAddress",
      )
      .populate("user", "location")
      .lean();

    // session state, used as the buyer's location for one-on-one sessions
    const sessionIds = orders
      .filter((o) => o.order_type === "consultancy_purchase")
      .flatMap((o) => (o.products || []).map(String));

    const sessions = sessionIds.length
      ? await SessionModel.find({ _id: { $in: sessionIds } })
          .select("state")
          .lean()
      : [];
    const sessionStateById = new Map(
      sessions.map((s) => [String(s._id), s.state]),
    );

    const { buckets, indexOf } = buildTrendBuckets(start, days);

    const categoryTotals = new Map(); // key -> { revenue, units, prevRevenue }
    const productTotals = new Map(); // "category|name" -> row
    const locationTotals = new Map(); // "city|state" -> row
    const customers = new Set();
    let totalOrders = 0;
    let totalUnits = 0;
    let totalRevenue = 0;

    const getCategoryEntry = (key) => {
      if (!categoryTotals.has(key)) {
        categoryTotals.set(key, { revenue: 0, units: 0, prevRevenue: 0 });
      }
      return categoryTotals.get(key);
    };

    for (const order of orders) {
      const date = new Date(order.purchaseDate);
      const lines = buildLines(order);

      // previous period only feeds the growth figure
      if (date < start) {
        for (const line of lines) {
          getCategoryEntry(line.category).prevRevenue += line.revenue;
        }
        continue;
      }

      const customerId = String(order.user?._id || order.user || "");
      const sessionState =
        order.order_type === "consultancy_purchase"
          ? sessionStateById.get(String(order.products?.[0]))
          : "";
      const loc = resolveLocation(order, sessionState);
      const locKey = `${loc.city}|${loc.state}`.toLowerCase();

      if (!locationTotals.has(locKey)) {
        locationTotals.set(locKey, {
          city: loc.city,
          state: loc.state,
          revenue: 0,
          orders: 0,
          customers: new Set(),
          perCat: {},
        });
      }
      const locEntry = locationTotals.get(locKey);
      locEntry.orders += 1;
      if (customerId) {
        locEntry.customers.add(customerId);
        customers.add(customerId);
      }
      totalOrders += 1;

      const bucketIndex = indexOf(date);

      for (const line of lines) {
        const cat = getCategoryEntry(line.category);
        cat.revenue += line.revenue;
        cat.units += line.units;

        const productKey = `${line.category}|${line.name}`;
        const product = productTotals.get(productKey) || {
          name: line.name,
          category: line.category,
          price: line.price,
          units: 0,
          revenue: 0,
        };
        product.units += line.units;
        product.revenue += line.revenue;
        product.price = line.price;
        productTotals.set(productKey, product);

        locEntry.revenue += line.revenue;
        locEntry.perCat[line.category] =
          (locEntry.perCat[line.category] || 0) + line.revenue;

        if (bucketIndex !== undefined && buckets[bucketIndex]) {
          const values = buckets[bucketIndex].values;
          values[line.category] = (values[line.category] || 0) + line.revenue;
        }

        totalRevenue += line.revenue;
        totalUnits += line.units;
      }
    }

    // categories (only those with sales in this period)
    const categories = [...categoryTotals.entries()]
      .filter(([, v]) => v.revenue > 0)
      .map(([key, v]) => {
        const meta = getMeta(key);
        let growth = null;
        if (v.prevRevenue > 0) {
          growth = ((v.revenue - v.prevRevenue) / v.prevRevenue) * 100;
        }
        return {
          key,
          label: meta.label,
          color: meta.color,
          unitLabel: meta.unitLabel,
          revenue: Math.round(v.revenue),
          units: v.units,
          share: totalRevenue ? (v.revenue / totalRevenue) * 100 : 0,
          growth: growth === null ? null : Math.round(growth * 10) / 10,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);

    const categoryKeys = categories.map((c) => c.key);

    const products = [...productTotals.values()]
      .map((p) => ({ ...p, revenue: Math.round(p.revenue) }))
      .sort((a, b) => b.revenue - a.revenue);

    // locations: top N, the rest merged into "Other locations"
    const sortedLocations = [...locationTotals.values()].sort(
      (a, b) => b.revenue - a.revenue,
    );
    const topLocations = sortedLocations.slice(0, MAX_LOCATIONS);
    const restLocations = sortedLocations.slice(MAX_LOCATIONS);

    if (restLocations.length > 0) {
      const other = {
        city: "Other locations",
        state: "",
        revenue: 0,
        orders: 0,
        customers: new Set(),
        perCat: {},
      };
      for (const loc of restLocations) {
        other.revenue += loc.revenue;
        other.orders += loc.orders;
        loc.customers.forEach((c) => other.customers.add(c));
        for (const [k, v] of Object.entries(loc.perCat)) {
          other.perCat[k] = (other.perCat[k] || 0) + v;
        }
      }
      topLocations.push(other);
    }

    const locations = topLocations.map((l) => {
      const perCat = {};
      for (const key of categoryKeys) {
        perCat[key] = Math.round(l.perCat[key] || 0);
      }
      return {
        city: l.city,
        state: l.state,
        revenue: Math.round(l.revenue),
        orders: l.orders,
        customers: l.customers.size,
        perCat,
      };
    });

    const trend = buckets.map((b) => {
      const row = { period: b.period };
      for (const key of categoryKeys) {
        row[key] = Math.round(b.values[key] || 0);
      }
      return row;
    });

    return res.status(200).json({
      success: true,
      data: {
        periodLabel: `Last ${days} days`,
        days,
        from: start.toISOString(),
        to: end.toISOString(),
        summary: {
          totalRevenue: Math.round(totalRevenue),
          totalOrders,
          totalUnits,
          uniqueCustomers: customers.size,
        },
        categories,
        products,
        locations,
        trend,
      },
    });
  } catch (error) {
    console.error("Error fetching sales analytics:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales analytics",
    });
  }
};

module.exports = { getSalesAnalytics };
