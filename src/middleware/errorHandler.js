export const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.name}: ${err.message}`);
  const status = err.$metadata?.httpStatusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
};
