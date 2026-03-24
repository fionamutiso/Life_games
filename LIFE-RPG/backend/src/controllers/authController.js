const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const { User } = require("../models/User");
const { computeLevelFromTotalXp } = require("../utils/gameMath");

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

const RegisterSchema = z.object({
  email: z.string().trim().email(),
  username: z.string().trim().min(2).max(30),
  password: z.string().min(8).max(72),
  timezoneOffsetMinutes: z.number().int().optional(),
});

async function register(req, res, next) {
  try {
    const input = RegisterSchema.parse(req.body);
    const email = input.email.toLowerCase();

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already in use" });

    const passwordHash = await bcrypt.hash(input.password, 12);
    const { level, levelXp, nextLevelXp } = computeLevelFromTotalXp(0);

    const user = await User.create({
      email,
      username: input.username,
      passwordHash,
      totalXp: 0,
      level,
      levelXp,
      nextLevelXp,
      settings: {
        timezoneOffsetMinutes: input.timezoneOffsetMinutes ?? 0,
        remindersEnabled: true,
      },
      avatar: { theme: "rose", accent: "#ff6fae", badgeFrame: "none", unlockedThemes: ["rose"] },
    });

    const token = signToken(user._id.toString());
    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
      },
    });
  } catch (err) {
    next(err);
  }
}

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  timezoneOffsetMinutes: z.number().int().optional(),
});

async function login(req, res, next) {
  try {
    const input = LoginSchema.parse(req.body);
    const email = input.email.toLowerCase();

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    if (typeof input.timezoneOffsetMinutes === "number") {
      user.settings.timezoneOffsetMinutes = input.timezoneOffsetMinutes;
      await user.save();
    }

    const token = signToken(user._id.toString());
    res.json({
      token,
      user: { id: user._id, email: user.email, username: user.username },
    });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };

