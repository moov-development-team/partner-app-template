import logger from './logger'

/**
 * Moov Money Partner Super App SDK
 * Encapsulates native JSSDK wrappers and secure backend proxy calls
 */
export class SuperAppSDK {
  constructor(config = {}) {
    this.superAppId = config.superAppId || ''
    this.appKey = config.appKey || ''
    this.appSecret = config.appSecret || ''
    this.apiUrl = config.apiUrl || ''
    this.apiKey = config.apiKey || ''
    this.shortCode = config.shortCode || ''
  }

  /**
   * Check if the native Super App JS-SDK bridge is available in the webview context
   * @returns {boolean} True if SDK is available
   */
  checkSDKAvailability() {
    const isAvailable = !!(window && window.ma && window.ma.callNativeAPI)
    logger.debug(`Super App SDK check: ${isAvailable ? 'AVAILABLE' : 'NOT FOUND (mock mode active)'}`)
    return isAvailable
  }

  /**
   * Get Super App SSO Token
   * Wrapper around native window.ma.callNativeAPI('gethwssostring')
   * @param {string} [mockToken='mock_super_app_token_999'] - Jeton Mock fallback for browser dev environment
   * @returns {Promise<string>} SSO Token
   */
  getSuperAppToken(mockToken = 'mock_super_app_token_999') {
    logger.debug('Requesting Single Sign-On (SSO) token from Super App container...', {
      merchantAppId: this.superAppId
    })

    return new Promise((resolve, reject) => {
      // If not running inside the Super App container, fallback to a development mock token
      if (!window.ma || !window.ma.callNativeAPI) {
        logger.info('Super App container not found, returning mock token.')
        resolve(mockToken)
        return
      }

      window.ma.callNativeAPI(
        'gethwssostring',
        { merchantAppId: this.superAppId },
        // Success Callback
        (res) => {
          logger.info('SSO token received successfully from container.', res)
          if (res && res.xm_string_callback_key) {
            resolve(res.xm_string_callback_key)
          } else {
            logger.error('Missing xm_string_callback_key in native response', res)
            reject(new Error('Invalid token response structure from container'))
          }
        },
        // Failure Callback
        (err) => {
          logger.error('Failed to fetch SSO token from native container', err)
          reject(err)
        }
      )
    })
  }

  /**
   * Trigger the native payment screen
   * Wrapper around window.ma.native('startPay')
   * @param {string} rawRequest - Query string containing the signed prepay order parameters
   * @returns {Promise<object>} Pay result response
   */
  startNativePayment(rawRequest) {
    logger.debug('Invoking native payment screen via startPay...', { rawRequest })

    return new Promise((resolve, reject) => {
      if (!window.ma || !window.ma.native) {
        logger.debug('SDK startPay not available, simulating successful mock payment in 1.5s...')
        setTimeout(() => {
          resolve({ resultCode: '1', resultDesc: 'Mock payment success' })
        }, 1500)
        return
      }

      window.ma.native('startPay', { rawRequest })
        .then((res) => {
          logger.debug('Native payment popup closed/returned status.', res)
          // resultCode "1" indicates successful completion of payment flow
          if (res && res.resultCode === '1') {
            resolve(res)
          } else {
            logger.warn('Payment flow closed with non-successful result code.', res)
            reject(new Error(res.resultMessage || res.resultDesc || 'Payment cancelled or failed'))
          }
        })
        .catch((err) => {
          logger.error('Exception thrown during native payment invocation', err)
          const errMsg = err?.resultMessage || err?.resultDesc || err?.message || 'Payment invocation failed'
          reject(new Error(errMsg))
        })
    })
  }

  /**
   * Internal helper to make HTTP requests to the backend proxy
   * @private
   */
  async apiRequest(endpoint, payload) {
    const url = `${this.apiUrl}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      'apikey': this.apiKey,
      'X-APP-Key': this.appKey,
      'X-APP-Secret': this.appSecret,
      'X-Super-App-Id': this.superAppId
    }

    if (this.shortCode) {
      headers['X-Merch-Code'] = this.shortCode
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    })

    const data = await response.json()
    if (!response.ok || !data.success) {
      logger.error(`Backend API ${endpoint} returned error response:`, {
        statusCode: response.status,
        responsePayload: data
      })
      throw new Error(data.message || `HTTP ${response.status}`)
    }

    return data
  }

  /**
   * Resolve user profile details using the Super App SSO Jeton
   * @param {string} superAppToken - SSO token returned by gethwssostring
   * @returns {Promise<object>} Resolved user info profile (contains MSISDN)
   */
  async fetchUserInfo(superAppToken) {
    logger.info('Fetching subscriber profile from backend user-info...')
    try {
      const data = await this.apiRequest('/api/v1/payment/user-info', { superAppToken })
      logger.info('Subscriber profile resolved successfully.', data.userInfo)
      return data.userInfo
    } catch (err) {
      logger.error('Failed to fetch user profile from backend', { errorMsg: err.message })
      throw err
    }
  }

  /**
   * Place a pre-order on the gateway (creates prepay_id and signs it on the backend)
   * @param {string|number} amount - Recharge/Payment amount in XOF
   * @param {string} title - Description of the item purchased
   * @returns {Promise<object>} Order response containing the rawRequest string and merch_order_id
   */
  async placePreOrder(amount, title) {
    // Sanitize title to remove gateway-forbidden characters (like hyphens, brackets, special symbols)
    const cleanTitle = title.replace(/[~`!#$%^()\-+=|/<>?;:"\[\]{}\\&]/g, ' ').trim()

    logger.info(`Creating prepay order of ${amount} XOF for "${cleanTitle}"...`)
    try {
      const data = await this.apiRequest('/api/v1/payment/order', {
        total_amount: String(amount),
        title: cleanTitle,
        trade_type: 'Checkout',
        trans_currency: 'XOF'
      })
      logger.info('Prepay order registered and signed successfully.', {
        prepay_id: data.prepay_id,
        merch_order_id: data.merch_order_id
      })
      return data
    } catch (err) {
      logger.error('Failed to place prepay order', { errorMsg: err.message })
      throw err
    }
  }

  /**
   * Query final transaction status of an order on the platform
   * @param {string} merchOrderId - Merchant Order ID
   * @returns {Promise<object>} Order status info
   */
  async queryOrderStatus(merchOrderId) {
    logger.info(`Verifying payment status for order ${merchOrderId}...`)
    try {
      const data = await this.apiRequest('/api/v1/payment/query-order', {
        merch_order_id: merchOrderId
      })
      logger.info('Transaction verification completed.', data.orderInfo)
      return data.orderInfo
    } catch (err) {
      logger.error('Transaction verification failed', { errorMsg: err.message })
      throw err
    }
  }
}
