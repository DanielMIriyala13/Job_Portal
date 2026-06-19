export const errorHandler = (err, req, res, next) => {
  console.error("Global Error Handler:", err.stack || err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || "An unexpected server error occurred.";

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};
