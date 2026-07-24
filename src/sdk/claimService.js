import logger from './logger'

/**
 * Moov Money SDK Claim Service Class
 * Manages post-transaction claim submission to execute protected/sensitive fulfillment actions
 * (e.g. ticket delivery, credentials unlocking) after ledger verification.
 */
export class ClaimService {
  constructor(config = {}) {
    this.apiUrl = config.apiUrl || ''
    this.apiKey = config.apiKey || ''
  }

  /**
   * Submit a post-transaction claim to verify the ledger entry and trigger fulfillment
   * @param {string} transactionId - The transaction/order ID to verify
   * @param {string} connectorId - The target connector name to handle delivery (e.g. "hello-moov", "pretix-ticketing")
   * @param {string} beneficiary - The payer/beneficiary MSISDN phone number (e.g. "+2250100000676")
   * @param {object} [metadata={}] - Custom metadata configuration required by the connector
   * @returns {Promise<object>} The fulfillment result returned by the connector
   */
  async createClaim(transactionId, connectorId, beneficiary, metadata = {}) {
    const url = `${this.apiUrl}/api/v1/claims`

    logger.info(`Submitting claim for transaction ${transactionId} via connector "${connectorId}"...`)
    logger.debug('Claim request details:', { url, connectorId, beneficiary, metadata })

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.apiKey,
          'Host': 'api.moovmoney.ci'
        },
        body: JSON.stringify({
          transactionId,
          connectorId,
          beneficiary,
          metadata
        })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        logger.error('Claim verification API returned error response:', {
          statusCode: response.status,
          responsePayload: data
        })
        throw new Error(data.error || data.message || `HTTP error ${response.status}`)
      }

      logger.info('Transaction claim successfully validated and fulfilled.', data.fulfillment)
      return data
    } catch (err) {
      logger.error('Transaction claim submission failed', { errorMsg: err.message })
      throw err
    }
  }
}
