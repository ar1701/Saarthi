const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 32,
    },
    displayName: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
    },
    preferredLanguage: {
      type: String,
      default: "English",
    },
    xp: {
      type: Number,
      default: 0,
    },
    streak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    lastStudyDate: {
      type: Date,
      default: null,
    },
    badges: {
      type: [String],
      default: [],
    },
    stats: {
      chatsSent: { type: Number, default: 0 },
      doubtsSolved: { type: Number, default: 0 },
      quizzesCompleted: { type: Number, default: 0 },
      flashcardsReviewed: { type: Number, default: 0 },
      notesUploaded: { type: Number, default: 0 },
    },
    dailyMission: {
      dateKey: { type: String, default: null },
      acceptedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function () {
  const level = Math.floor(this.xp / 200) + 1;
  const levelProgress = this.xp % 200;
  return {
    id: this._id,
    username: this.username,
    displayName: this.displayName || this.username,
    email: this.email,
    phone: this.phone,
    role: this.role,
    preferredLanguage: this.preferredLanguage,
    xp: this.xp,
    level,
    levelProgress,
    streak: this.streak,
    longestStreak: this.longestStreak,
    badges: this.badges,
    stats: this.stats,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
