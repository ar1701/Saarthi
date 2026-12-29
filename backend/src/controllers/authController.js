const bcrypt = require("bcryptjs");
const { z } = require("zod");
const User = require("../models/User");
const Profile = require("../models/Profile");
const { signToken, setAuthCookie, clearAuthCookie } = require("../middleware/auth");

const signupSchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters").max(32),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().optional().default(""),
  displayName: z.string().trim().optional().default(""),
  password: z.string().min(6, "Password must be at least 6 characters"),
  preferredLanguage: z.string().trim().optional().default("English"),
});

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username or email is required"),
  password: z.string().min(1, "Password is required"),
});

async function signup(req, res, next) {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const { username, email, phone, displayName, password, preferredLanguage } = parsed.data;
    const normalizedUsername = username.toLowerCase();
    const normalizedEmail = email.toLowerCase();

    const existing = await User.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    });
    if (existing) {
      return res.status(409).json({
        error:
          existing.username === normalizedUsername
            ? "That username is already taken."
            : "An account with that email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      username: normalizedUsername,
      displayName: displayName || username,
      email: normalizedEmail,
      phone,
      passwordHash,
      preferredLanguage,
    });

    await Profile.create({ user: user._id });

    const token = signToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      user: user.toSafeObject(),
      token,
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const identifier = parsed.data.username.toLowerCase();
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ error: "Invalid username/email or password." });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid username/email or password." });
    }

    const token = signToken(user._id);
    setAuthCookie(res, token);

    return res.json({
      user: user.toSafeObject(),
      token,
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res) {
  clearAuthCookie(res);
  return res.json({ message: "Logged out successfully." });
}

async function me(req, res, next) {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    return res.json({
      user: req.user.toSafeObject(),
      profile: profile || null,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { displayName, phone, preferredLanguage, bio, grade, school, subjects, goals } = req.body;

    if (displayName !== undefined) req.user.displayName = String(displayName).trim();
    if (phone !== undefined) req.user.phone = String(phone).trim();
    if (preferredLanguage !== undefined) req.user.preferredLanguage = String(preferredLanguage).trim();
    await req.user.save();

    const parsedSubjects = Array.isArray(subjects)
      ? subjects
      : typeof subjects === "string"
      ? subjects.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          bio: bio !== undefined ? String(bio) : "",
          grade: grade !== undefined ? String(grade) : "",
          school: school !== undefined ? String(school) : "",
          subjects: parsedSubjects,
          goals: goals !== undefined ? String(goals) : "",
        },
      },
      { new: true, upsert: true }
    );

    return res.json({
      user: req.user.toSafeObject(),
      profile,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { signup, login, logout, me, updateProfile };
