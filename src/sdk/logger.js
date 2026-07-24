/**
 * Structured Logging Module for Moov Money SDK and Apps
 * Supports standard log levels (NONE, ERROR, WARN, INFO, DEBUG, TRACE)
 */

const LOG_LEVELS = {
  NONE: 0,
  ERROR: 1,
  WARN: 2,
  INFO: 3,
  DEBUG: 4,
  TRACE: 5
};

// Retrieve environment-defined log level, fallback to TRACE in dev, ERROR in prod
const envLogLevel = import.meta.env.VITE_LOG_LEVEL;
const CURRENT_LEVEL = envLogLevel && LOG_LEVELS[envLogLevel.toUpperCase()] !== undefined
  ? LOG_LEVELS[envLogLevel.toUpperCase()]
  : (import.meta.env.DEV ? LOG_LEVELS.TRACE : LOG_LEVELS.ERROR);

class Logger {
  constructor(prefix = 'MOOV-APP') {
    this.prefix = prefix;
  }

  formatMessage(levelName, message) {
    const timestamp = new Date().toISOString();
    return `[${timestamp}][${this.prefix}][${levelName}] ${message}`;
  }

  error(message, errorObj = '') {
    if (CURRENT_LEVEL >= LOG_LEVELS.ERROR) {
      console.error(this.formatMessage('ERROR', message), errorObj);
    }
  }

  warn(message, data = '') {
    if (CURRENT_LEVEL >= LOG_LEVELS.WARN) {
      console.warn(this.formatMessage('WARN', message), data);
    }
  }

  info(message, data = '') {
    if (CURRENT_LEVEL >= LOG_LEVELS.INFO) {
      console.info(this.formatMessage('INFO', message), data);
    }
  }

  debug(message, data = '') {
    if (CURRENT_LEVEL >= LOG_LEVELS.DEBUG) {
      console.log(this.formatMessage('DEBUG', message), data);
    }
  }

  trace(message, data = '') {
    if (CURRENT_LEVEL >= LOG_LEVELS.TRACE) {
      console.log(this.formatMessage('TRACE', message), data);
    }
  }
}

export const logger = new Logger();
export default logger;
