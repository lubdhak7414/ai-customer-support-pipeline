const express = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const { register, login } = require("../controllers/auth.controller");

const router = express.Router();

// Only failed attempts count
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts, please try again later." },
  }),
);

// Checks the whole value, so arrays are refused rather than checked item by item
const text = (field) =>
  body(field)
    .custom((value) => typeof value === "string")
    .bail();

router.post(
  "/register",
  [
    text("name").trim().isLength({ min: 2, max: 80 }),
    text("email").isEmail().normalizeEmail(),
    text("password").isLength({ min: 8 }),
  ],
  register,
);

router.post(
  "/login",
  [
    text("email").isEmail().normalizeEmail(),
    text("password").isLength({ min: 8 }),
  ],
  login,
);

module.exports = router;
