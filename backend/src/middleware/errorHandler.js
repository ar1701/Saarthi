function notFoundHandler(req, res) {
  res.status(404).json({
    error: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error("[Saarthi Error]", err.message);

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File is too large. Please upload a smaller file." });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({ error: `An account with that ${field} already exists.` });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid resource identifier." });
  }

  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    error: statusCode >= 500
      ? err.publicMessage || err.message || "Internal server error. Please try again."
      : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
