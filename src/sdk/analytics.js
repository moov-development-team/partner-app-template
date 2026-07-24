import posthog from 'posthog-js'
import logger from './logger'

/**
 * Moov Money SDK Analytics Class (PostHog Integration)
 * Handles telemetry capture, user identification, and exception tracking.
 */
export class Analytics {
  constructor(config = {}) {
    this.token = config.token || ''
    this.host = config.host || 'https://eu.i.posthog.com'
    this.appName = config.appName || 'partner-template-app'
    this.init()
  }

  /**
   * Initialize PostHog SDK
   */
  init() {
    if (!this.token) {
      logger.warn('PostHog initialization skipped: Project Token is missing or empty.')
      return
    }

    try {
      posthog.init(this.token, {
        api_host: this.host,
        defaults: '2026-01-30',
        loaded: () => {
          logger.info('PostHog SDK loaded and initialized successfully.')
        }
      })

      posthog.register({
        app_name: this.appName
      })
    } catch (err) {
      logger.error('Failed to initialize PostHog SDK', err)
    }
  }

  /**
   * Identify the session with a unique subscriber identity (MSISDN)
   * @param {string} userId - Subscriber phone number
   * @param {object} [properties] - Optional user attributes
   */
  identify(userId, properties = {}) {
    if (!this.token) return
    try {
      logger.debug(`Identifying user on PostHog: ${userId}`, properties)
      posthog.identify(userId, properties)
    } catch (err) {
      logger.error('PostHog identify call failed', err)
    }
  }

  /**
   * Capture a custom telemetry business event
   * @param {string} eventName - Name of the tracked action
   * @param {object} [properties] - Custom event metadata properties
   */
  capture(eventName, properties = {}) {
    if (!this.token) return
    try {
      logger.debug(`Capturing PostHog event: ${eventName}`, properties)
      posthog.capture(eventName, properties)
    } catch (err) {
      logger.error(`PostHog capture failed for event "${eventName}"`, err)
    }
  }

  /**
   * Log an exception/error payload to PostHog
   * @param {Error} error - Javascript Error instance
   */
  captureException(error) {
    if (!this.token) return
    try {
      logger.debug('Capturing exception on PostHog', { errorMsg: error.message })
      posthog.captureException(error)
    } catch (err) {
      logger.error('PostHog captureException failed', err)
    }
  }
}
