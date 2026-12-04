const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    url: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const weekSchema = new mongoose.Schema(
  {
    weekNumber: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    goal: { type: String, required: true, trim: true },
    activities: { type: [String], default: [] }, // "What we will do"
    materials: { type: [String], default: [] }, // "Keep these ready"
    homework: { type: String, default: "", trim: true },
    videos: { type: [videoSchema], default: [] },
  },
  { _id: false },
);

const ageGroupSchema = new mongoose.Schema(
  {
    ageRange: { type: String, enum: ["6-12", "13-19"], required: true },
    image: { type: String, required: true }, // different image per age group
    tagline: { type: String, required: true, trim: true },
    taglineDescription: { type: String, required: true, trim: true },
    about: { type: [String], default: [] }, // "What's it about?" paragraphs
    tags: { type: [String], default: [] }, // Comics, Humour, Drawing
    weeks: { type: [weekSchema], default: [] },
  },
  { _id: false },
);

const planSchema = new mongoose.Schema(
  {
    durationMonths: { type: Number, enum: [1, 3, 6], required: true },
    price: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const workshopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Hasyaras
    subtitle: { type: String, required: true, trim: true }, // Laughter Workshop
    logo: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    plans: { type: [planSchema], default: [] },
    ageGroups: { type: [ageGroupSchema], default: [] },
  },
  { timestamps: true },
);

// Separate collection so old "category" documents are not mixed with the new flat shape
const Workshop = mongoose.model("Workshop", workshopSchema, "workshopcatalog");

module.exports = Workshop;
