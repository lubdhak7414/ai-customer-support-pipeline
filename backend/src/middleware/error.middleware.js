const AppError = require("../utils/AppError");

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, _next) => {
  // 11000: two sign-ups with one email arrived together
  const duplicate = err.code === 11000;
  const statusCode = duplicate ? 409 : err.statusCode || 500;

  if (statusCode >= 500) {
    console.error("Unhandled server error", err);
  }

  res.status(statusCode).json({
    success: false,
    message: duplicate
      ? "Email already in use"
      : (statusCode < 500 && err.message) || "Internal Server Error",
    details: err.details || null,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
