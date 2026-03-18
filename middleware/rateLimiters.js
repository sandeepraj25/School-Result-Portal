const rateLimit = require('express-rate-limit');

const studentSearchLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
  max: Number(process.env.RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { studentSearchLimiter };
