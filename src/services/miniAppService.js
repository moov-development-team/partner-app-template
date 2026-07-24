import { SuperAppSDK } from '../sdk/superApp'
import { Catalog } from '../sdk/catalog'
import { ClaimService } from '../sdk/claimService'
import { Analytics } from '../sdk/analytics'

// ============================================================================
// CONFIGURATION & INITIALIZATION
// ============================================================================
export const CONFIG = {
  SUPER_APP_ID: import.meta.env.VITE_SUPER_APP_ID,
  APP_KEY: import.meta.env.VITE_PAYMENT_APP_KEY,
  APP_SECRET: import.meta.env.VITE_API_SECRET,
  API_URL: import.meta.env.VITE_API_FABRIC_URL,
  API_KEY: import.meta.env.VITE_API_KEY,
  SHORT_CODE: import.meta.env.VITE_PAYMENT_SHORT_CODE,
  POSTHOG_TOKEN: import.meta.env.VITE_POSTHOG_PROJECT_TOKEN,
  POSTHOG_HOST: import.meta.env.VITE_POSTHOG_HOST,
  APP_ID: import.meta.env.VITE_APP_ID || 'partner-template-app'
}

// Instantiate the SDK clients
const sdkInstance = new SuperAppSDK({
  superAppId: CONFIG.SUPER_APP_ID,
  appKey: CONFIG.APP_KEY,
  appSecret: CONFIG.APP_SECRET,
  apiUrl: CONFIG.API_URL,
  apiKey: CONFIG.API_KEY,
  shortCode: CONFIG.SHORT_CODE
})

const catalogInstance = new Catalog({
  apiUrl: CONFIG.API_URL,
  apiKey: CONFIG.API_KEY
})

const claimServiceInstance = new ClaimService({
  apiUrl: CONFIG.API_URL,
  apiKey: CONFIG.API_KEY
})

const analyticsInstance = new Analytics({
  token: CONFIG.POSTHOG_TOKEN,
  host: CONFIG.POSTHOG_HOST,
  appName: CONFIG.APP_ID
})

// ============================================================================
// EXPORTS FOR BACKWARD COMPATIBILITY & STATE MANAGEMENT
// ============================================================================

/**
 * Check if native JS-SDK bridge is available
 */
export function checkSDKAvailability() {
  return sdkInstance.checkSDKAvailability()
}

/**
 * Get Super App SSO Token
 */
export function getSuperAppToken(mockToken) {
  return sdkInstance.getSuperAppToken(mockToken)
}

/**
 * Trigger native payment screen
 */
export function startNativePayment(rawRequest) {
  return sdkInstance.startNativePayment(rawRequest)
}

/**
 * Resolve user profile details using the Super App SSO Jeton
 */
export function fetchUserInfo(superAppToken) {
  return sdkInstance.fetchUserInfo(superAppToken)
}

/**
 * Place a pre-order on the gateway
 */
export function placePreOrder(amount, title) {
  return sdkInstance.placePreOrder(amount, title)
}

/**
 * Query final transaction status of an order
 */
export function queryOrderStatus(merchOrderId) {
  return sdkInstance.queryOrderStatus(merchOrderId)
}

/**
 * Load state from Directus
 */
export function loadState(userId, key) {
  return catalogInstance.loadState(userId, key)
}

/**
 * Save state to Directus
 */
export function saveState(userId, key, value) {
  return catalogInstance.saveState(userId, key, value)
}

/**
 * Load state or initialize with a default value if missing
 */
export function getOrInitializeState(userId, key, initialValue) {
  return catalogInstance.getOrInitializeState(userId, key, initialValue)
}

/**
 * Submit post-transaction claim verification (Moov Claim)
 */
export function createClaim(transactionId, connectorId, beneficiary, metadata) {
  return claimServiceInstance.createClaim(transactionId, connectorId, beneficiary, metadata)
}

/**
 * Identify user on PostHog
 */
export function analyticsIdentify(userId, properties) {
  return analyticsInstance.identify(userId, properties)
}

/**
 * Capture event on PostHog
 */
export function analyticsCapture(eventName, properties) {
  return analyticsInstance.capture(eventName, properties)
}

/**
 * Capture exception on PostHog
 */
export function analyticsCaptureException(error) {
  return analyticsInstance.captureException(error)
}

export default {
  CONFIG,
  sdkInstance,
  catalogInstance,
  claimServiceInstance,
  analyticsInstance,
  checkSDKAvailability,
  getSuperAppToken,
  startNativePayment,
  fetchUserInfo,
  placePreOrder,
  queryOrderStatus,
  loadState,
  saveState,
  getOrInitializeState,
  createClaim,
  analyticsIdentify,
  analyticsCapture,
  analyticsCaptureException
}