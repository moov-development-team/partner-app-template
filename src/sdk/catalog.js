import logger from './logger'

/**
 * Moov Money SDK Catalog Class
 * Manages state persistence and synchronization (e.g. transaction history, user preferences) 
 * stored in Directus via the backend API.
 */
export class Catalog {
  constructor(config = {}) {
    this.apiUrl = config.apiUrl || ''
    this.apiKey = config.apiKey || ''
  }

  /**
   * Load persisted state/config from the backend
   * @param {string} userId - Subscriber MSISDN (e.g. "+2250100000676")
   * @param {string} key - Configuration key identifier (e.g. "payment_history")
   * @returns {Promise<object|null>} The parsed state object value, or null if not found
   */
  async loadState(userId, key) {
    const encodedUserId = encodeURIComponent(userId)
    const encodedKey = encodeURIComponent(key)
    const url = `${this.apiUrl}/api/v1/state/load?userId=${encodedUserId}&key=${encodedKey}`

    logger.info(`Loading state from Directus for user ${userId}, key "${key}"...`)

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'apikey': this.apiKey,
          'Host': 'api.moovmoney.ci',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          logger.info(`State key "${key}" not found for user ${userId}.`)
          return null
        }
        throw new Error(`HTTP error ${response.status}`)
      }

      const data = await response.json()
      if (data && data.success) {
        logger.info(`State loaded successfully for key "${key}".`)
        return data.value
      }
      return null
    } catch (err) {
      logger.error(`Failed to load state for key "${key}"`, { errorMsg: err.message })
      throw err
    }
  }

  /**
   * Save or update state/config on the backend
   * @param {string} userId - Subscriber MSISDN (e.g. "+2250100000676")
   * @param {string} key - Configuration key identifier (e.g. "payment_history")
   * @param {object} value - State content payload to save
   * @returns {Promise<boolean>} True if saved successfully
   */
  async saveState(userId, key, value) {
    const url = `${this.apiUrl}/api/v1/state/save`

    logger.info(`Saving state to Directus for user ${userId}, key "${key}"...`)

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.apiKey,
          'Host': 'api.moovmoney.ci'
        },
        body: JSON.stringify({
          userId,
          key,
          value
        })
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        logger.error(`Failed to save state on backend:`, {
          statusCode: response.status,
          responsePayload: data
        })
        throw new Error(data.message || `HTTP error ${response.status}`)
      }

      logger.info(`State saved successfully for key "${key}".`)
      return true
    } catch (err) {
      logger.error(`Failed to save state for key "${key}"`, { errorMsg: err.message })
      throw err
    }
  }

  /**
   * Load state, or initialize with initial value and save if it does not exist
   * @param {string} userId - Subscriber MSISDN
   * @param {string} key - Configuration key identifier
   * @param {object} initialValue - Fallback default configuration structure
   * @returns {Promise<object>} The loaded or newly initialized configuration state
   */
  async getOrInitializeState(userId, key, initialValue) {
    try {
      const existingState = await this.loadState(userId, key)
      if (existingState !== null && existingState !== undefined) {
        return existingState
      }

      logger.info(`State key "${key}" not found. Initializing with default config...`)
      await this.saveState(userId, key, initialValue)
      return initialValue
    } catch (err) {
      logger.warn(`Failed in getOrInitializeState for key "${key}", falling back to offline defaults.`, { errorMsg: err.message })
      return initialValue
    }
  }
}
