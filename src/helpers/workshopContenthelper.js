const mongoose = require("mongoose");
const Workshop = require("../models/workshop");

const AGE_RANGES = ["6-12", "13-19"];
const PLAN_MONTHS = [1, 3, 6];
const MAX_WEEKS = 24;

const badRequest = (message) =>
  Object.assign(new Error(message), { statusCode: 400 });

const clean = (value) => (typeof value === "string" ? value.trim() : "");

const cleanList = (list) =>
  Array.isArray(list) ? list.map(clean).filter(Boolean) : [];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeVideos = (videos, label) => {
  if (!Array.isArray(videos)) return [];
  return videos.map((video) => {
    const title = clean(video?.title);
    const durationMinutes = Number(video?.durationMinutes);
    if (!title) throw badRequest(`Video title is required in ${label}`);
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1) {
      throw badRequest(`Video duration must be at least 1 minute in ${label}`);
    }
    return { title, durationMinutes, url: clean(video?.url) };
  });
};

const normalizeWeeks = (weeks, label) => {
  if (!Array.isArray(weeks)) return [];
  if (weeks.length > MAX_WEEKS) {
    throw badRequest(`A maximum of ${MAX_WEEKS} weeks is allowed (${label})`);
  }
  return weeks.map((week, index) => {
    const weekLabel = `${label}, week ${index + 1}`;
    const title = clean(week?.title);
    const goal = clean(week?.goal);
    if (!title) throw badRequest(`Week title is required (${weekLabel})`);
    if (!goal) throw badRequest(`Week goal is required (${weekLabel})`);
    return {
      weekNumber: index + 1,
      title,
      goal,
      activities: cleanList(week?.activities),
      materials: cleanList(week?.materials),
      homework: clean(week?.homework),
      videos: normalizeVideos(week?.videos, weekLabel),
    };
  });
};

const normalizeWorkshop = (data = {}) => {
  const name = clean(data.name);
  const subtitle = clean(data.subtitle);
  const logo = clean(data.logo);

  if (!name) throw badRequest("Workshop name is required");
  if (!subtitle) throw badRequest("Subtitle is required");
  if (!logo) throw badRequest("Workshop logo is required");

  // Plans
  if (!Array.isArray(data.plans) || data.plans.length === 0) {
    throw badRequest("At least one plan is required");
  }
  const seenMonths = new Set();
  const plans = data.plans
    .map((plan) => {
      const durationMonths = Number(plan?.durationMonths);
      const price = Number(plan?.price);
      if (!PLAN_MONTHS.includes(durationMonths)) {
        throw badRequest("Plan duration must be 1, 3 or 6 months");
      }
      if (seenMonths.has(durationMonths)) {
        throw badRequest(`Duplicate plan for ${durationMonths} month(s)`);
      }
      if (!Number.isFinite(price) || price <= 0) {
        throw badRequest(
          `Price is required for the ${durationMonths} month plan`,
        );
      }
      seenMonths.add(durationMonths);
      return { durationMonths, price };
    })
    .sort((a, b) => a.durationMonths - b.durationMonths);

  // Age groups
  if (!Array.isArray(data.ageGroups) || data.ageGroups.length === 0) {
    throw badRequest("At least one age group is required");
  }
  const seenAges = new Set();
  const ageGroups = data.ageGroups
    .map((group) => {
      const ageRange = clean(group?.ageRange);
      if (!AGE_RANGES.includes(ageRange)) {
        throw badRequest("Age range must be '6-12' or '13-19'");
      }
      if (seenAges.has(ageRange)) {
        throw badRequest(`Age group ${ageRange} is added more than once`);
      }
      seenAges.add(ageRange);

      const image = clean(group?.image);
      const tagline = clean(group?.tagline);
      const taglineDescription = clean(group?.taglineDescription);
      const about = cleanList(group?.about);

      if (!image)
        throw badRequest(`Image is required for age group ${ageRange}`);
      if (!tagline)
        throw badRequest(`Tagline is required for age group ${ageRange}`);
      if (!taglineDescription) {
        throw badRequest(
          `Tagline description is required for age group ${ageRange}`,
        );
      }
      if (about.length === 0) {
        throw badRequest(
          `At least one "What's it about" paragraph is required for ${ageRange}`,
        );
      }

      return {
        ageRange,
        image,
        tagline,
        taglineDescription,
        about,
        tags: cleanList(group?.tags),
        weeks: normalizeWeeks(group?.weeks, `age group ${ageRange}`),
      };
    })
    .sort(
      (a, b) => AGE_RANGES.indexOf(a.ageRange) - AGE_RANGES.indexOf(b.ageRange),
    );

  return {
    name,
    subtitle,
    logo,
    isActive: data.isActive !== false,
    plans,
    ageGroups,
  };
};

const ensureUniqueName = async (name, excludeId) => {
  const query = { name: new RegExp(`^${escapeRegex(name)}$`, "i") };
  if (excludeId) query._id = { $ne: excludeId };
  const existing = await Workshop.findOne(query).lean();
  if (existing) throw badRequest(`Workshop "${name}" already exists`);
};

const createWorkshop = async (data) => {
  const payload = normalizeWorkshop(data);
  await ensureUniqueName(payload.name);
  return Workshop.create(payload);
};

const updateWorkshop = async (workshopId, data) => {
  if (!mongoose.isValidObjectId(workshopId)) {
    throw badRequest("Invalid workshop id");
  }
  const payload = normalizeWorkshop(data);
  await ensureUniqueName(payload.name, workshopId);
  return Workshop.findByIdAndUpdate(
    workshopId,
    { $set: payload },
    { new: true, runValidators: true },
  );
};

/**
 * Adds perMonth, savePercent and totalWeeks to each plan for the public pages.
 * Example: 3 months at 4999 -> perMonth 1666, savePercent 17
 */
const decoratePlans = (workshop) => {
  const plans = [...(workshop.plans || [])].sort(
    (a, b) => a.durationMonths - b.durationMonths,
  );
  const base = plans.find((plan) => plan.durationMonths === 1);

  return {
    ...workshop,
    plans: plans.map((plan) => {
      const perMonth = Math.round(plan.price / plan.durationMonths);
      const savePercent =
        base && plan.durationMonths > 1
          ? Math.max(0, Math.round((1 - perMonth / base.price) * 100))
          : 0;
      return {
        ...plan,
        perMonth,
        savePercent,
        totalWeeks: plan.durationMonths * 4,
      };
    }),
  };
};

module.exports = {
  AGE_RANGES,
  PLAN_MONTHS,
  normalizeWorkshop,
  createWorkshop,
  updateWorkshop,
  decoratePlans,
};
