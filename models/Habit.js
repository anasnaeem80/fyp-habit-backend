const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Habit name is required"],
    trim: true,
    maxlength: [100, "Habit name cannot exceed 100 characters"],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, "Description cannot exceed 500 characters"],
  },
  category: {
    type: String,
    enum: [
      "Wellness",
      "Fitness",
      "Learning",
      "Productivity",
      "Social",
      "Other",
    ],
    default: "Wellness",
  },
  color: {
    type: String,
    default: "bg-blue-500",
  },
  frequency: {
    type: String,
    enum: ["daily", "weekly", "monthly"],
    default: "daily",
  },
  goal: {
    type: Number,
    min: [1, "Goal must be at least 1"],
    max: [7, "Goal cannot exceed 7"],
    default: 7,
  },
  completion: {
    type: [Boolean],
    default: Array(7).fill(false),
  },
  currentStreak: {
    type: Number,
    default: 0,
    min: 0,
  },
  longestStreak: {
    type: Number,
    default: 0,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  archived: {
    type: Boolean,
    default: false,
  },
});

// Update timestamp before saving
habitSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate completion percentage virtual
habitSchema.virtual("completionRate").get(function () {
  if (this.completion.length === 0) return 0;
  const completed = this.completion.filter(Boolean).length;
  return Math.round((completed / this.completion.length) * 100);
});

const Habit = mongoose.model("Habit", habitSchema);
module.exports = Habit;
