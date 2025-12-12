// utils/logger.js
const { createLogger, format, transports } = require('winston');
const path = require('path');
const fs = require('fs');

const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.printf(({ timestamp, level, message, meta }) => {
      const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
      return `${timestamp} [${level}] ${message}${metaStr}`;
    })
  ),
  transports: [
    new transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    new transports.File({ filename: path.join(logDir, 'user-counsellor.log'), level: 'info' }),
    new transports.File({ filename: path.join(logDir, 'admin.log'), level: 'info' })
  ],
  exitOnError: false
});

// Additionally console transport in non-production
if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({ format: format.simple() }));
}

// Helpers: route-based logging
const logUserCounsellor = (message, meta) => {
  logger.info(message, { meta, filename: 'user-counsellor.log' });
};
const logAdmin = (message, meta) => {
  logger.info(message, { meta, filename: 'admin.log' });
};

module.exports = { logger, logUserCounsellor, logAdmin };
