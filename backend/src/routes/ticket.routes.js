const express = require("express");
const { body, query } = require("express-validator");
const {
  createTicket,
  getTickets,
  regenerateAi,
} = require("../controllers/ticket.controller");
const { protect, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

// Checks the whole value, so arrays are refused rather than checked item by item
const isText = (value) => typeof value === "string";

router.use(protect);

router.get(
  "/",
  [
    query("category")
      .optional()
      .custom(isText)
      .bail()
      .isIn(["Billing", "Technical Support", "General Inquiry"]),
    query("sentiment").optional().custom(isText).bail().isIn(["Angry", "Neutral", "Happy"]),
    query("priority").optional().custom(isText).bail().isIn(["High", "Medium", "Low"]),
  ],
  getTickets,
);

router.post(
  "/",
  [
    body("title").custom(isText).bail().trim().isLength({ min: 5, max: 160 }),
    body("description").custom(isText).bail().trim().isLength({ min: 10, max: 5000 }),
  ],
  createTicket,
);

router.post("/:id/regenerate-ai", requireRole("admin"), regenerateAi);

module.exports = router;
