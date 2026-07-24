<template>
  <div class="home-container">
    <!-- Header Branded -->
    <header class="app-header">
      <div class="brand-logo">
        <span class="logo-moov">Moov</span>
        <span class="logo-money">Money</span>
      </div>
      <div class="app-badge">Staging Template</div>
    </header>

    <main class="app-content">
      <!-- User Profile Panel -->
      <section class="card glass-card profile-card">
        <div class="profile-avatar">
          <van-icon name="user-o" size="24" />
        </div>
        <div class="profile-info">
          <div class="greeting-title">Bienvenue</div>
          <div v-if="loadingUser" class="loading-wrapper">
            <van-loading size="20px" color="#ff6b00">Chargement du profil...</van-loading>
          </div>
          <div v-else class="user-phone">
            {{ formatPhone(phoneNumber) || 'Utilisateur (Mock Mode)' }}
          </div>
        </div>
      </section>

      <!-- Payment Settings Card -->
      <section class="card glass-card payment-card">
        <h2 class="section-title">
          <van-icon name="balance-pay" /> Initialiser un Paiement
        </h2>
        
        <van-form @submit="handleCheckout" class="payment-form">
          <van-field
            v-model="paymentTitle"
            name="title"
            label="Description"
            placeholder="Ex: Achat de tickets"
            :rules="[{ required: true, message: 'Description obligatoire' }]"
            class="custom-field"
          />
          
          <van-field
            v-model="paymentAmount"
            name="amount"
            label="Montant (XOF)"
            type="digit"
            placeholder="Entrez le montant"
            :rules="[{ required: true, message: 'Montant obligatoire' }]"
            class="custom-field"
          />

          <!-- Quick Select Amounts -->
          <div class="quick-amounts">
            <button 
              type="button" 
              v-for="amt in [100, 500, 1000]" 
              :key="amt"
              :class="['amt-btn', { active: Number(paymentAmount) === amt }]"
              @click="paymentAmount = String(amt)"
            >
              {{ amt }} F
            </button>
          </div>

          <div class="pay-btn-wrapper">
            <van-button 
              round 
              block 
              type="primary" 
              native-type="submit" 
              :loading="paying" 
              loading-text="Négociation..."
              class="btn-pay"
            >
              Payer avec Moov Money
            </van-button>
          </div>
        </van-form>
      </section>

      <!-- Transaction History Card -->
      <section class="card glass-card history-card">
        <h2 class="section-title">
          <van-icon name="list-switching" /> Historique des Paiements
        </h2>
        
        <div v-if="paymentHistory.transactions.length === 0" class="no-history">
          Aucun historique de paiement disponible.
        </div>
        <div v-else class="history-list">
          <div 
            v-for="tx in paymentHistory.transactions" 
            :key="tx.id" 
            :class="['history-item', tx.status]"
          >
            <div class="tx-header">
              <span class="tx-id">{{ tx.id }}</span>
              <span class="tx-date">{{ formatDate(tx.date) }}</span>
            </div>
            <div class="tx-body">
              <span class="tx-amount">{{ tx.amount }} XOF</span>
              <span :class="['tx-status-badge', tx.status]">
                {{ tx.status === 'completed' ? 'Succès' : 'Échec' }}
              </span>
            </div>
            <div v-if="tx.reason" class="tx-reason">
              Motif : {{ tx.reason }}
            </div>
            <div v-if="tx.provider_ref" class="tx-ref">
              Réf : {{ tx.provider_ref }}
            </div>
          </div>
        </div>
      </section>

    </main>
  </div>
</template>

<script>
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Toast } from 'vant'
import service from '../services/miniAppService'
import logger from '../sdk/logger'

export default {
  name: 'Home',
  setup() {
    const router = useRouter()

    // States
    const loadingUser = ref(true)
    const paying = ref(false)
    const phoneNumber = ref('')
    const paymentAmount = ref('100')
    const paymentTitle = ref('Achat de test Hello App')
    const paymentHistory = ref({ transactions: [] })

    // Format date for history display
    const formatDate = (isoString) => {
      if (!isoString) return ''
      try {
        const date = new Date(isoString)
        return date.toLocaleString('fr-FR', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      } catch (e) {
        return isoString
      }
    }

    // Format phone for nice UI rendering
    const formatPhone = (phone) => {
      if (!phone) return ''
      if (phone.length === 10) {
        return `+225 ${phone.slice(0, 2)} ${phone.slice(2, 4)} ${phone.slice(4, 6)} ${phone.slice(6, 8)} ${phone.slice(8)}`
      }
      if (phone.startsWith('+225') && phone.length === 14) {
        return phone
      }
      if (phone.startsWith('225') && phone.length === 13) {
        return `+${phone.slice(0, 3)} ${phone.slice(3, 5)} ${phone.slice(5, 7)} ${phone.slice(7, 9)} ${phone.slice(9, 11)} ${phone.slice(11)}`
      }
      return phone
    }

    // Initialize SSO profile
    const initializeUser = async () => {
      loadingUser.value = true
      logger.info('--- INITIALISATION DE L\'APPLICATION ---')
      
      try {
        service.checkSDKAvailability()
        
        // Step 1: Get SSO Token
        const token = await service.getSuperAppToken()
        logger.info(`SSO Token négocié: ${token.substring(0, 15)}...`)

        // Step 2: Fetch profile details from backend using Token
        const userInfo = await service.fetchUserInfo(token)
        phoneNumber.value = userInfo.identifier || userInfo.phoneNumber
        if (!phoneNumber.value && userInfo.open_id) {
          phoneNumber.value = userInfo.open_id
        }

        // Step 3: Load payment history state from Directus (or initialize it)
        const initialState = { transactions: [] }
        const stateKey = `${service.CONFIG.APP_ID}_payment_history`
        paymentHistory.value = await service.getOrInitializeState(phoneNumber.value, stateKey, initialState)
        
        // PostHog session identification
        if (phoneNumber.value) {
          service.analyticsIdentify(phoneNumber.value)
          service.analyticsCapture('superapp_initialized', { success: true })
        }

        logger.info('Application prête. Prête à initier un paiement.')
      } catch (err) {
        logger.error(`Erreur d'initialisation du profil: ${err.message}`)
        service.analyticsCapture('superapp_initialized', { success: false, error: err.message })
        Toast.fail('Échec d\'authentification SSO')
      } finally {
        loadingUser.value = false
      }
    }

    // Handle checkout button press
    const handleCheckout = async () => {
      if (paying.value) return
      paying.value = true
      logger.info('--- DÉBUT TRANSACTION DE PAIEMENT ---')
      
      service.analyticsCapture('payment_initiated', {
        amount: paymentAmount.value,
        title: paymentTitle.value
      })
      
      let orderId = ''
      try {
        // Step 1: Request prepay order from backend
        const orderResponse = await service.placePreOrder(paymentAmount.value, paymentTitle.value)
        const rawRequest = orderResponse.rawRequest
        orderId = orderResponse.merch_order_id

        // Step 2: Trigger Native Payment Screen
        logger.info('Ouverture du guichet de paiement natif...')
        const payResult = await service.startNativePayment(rawRequest)
        
        logger.info('Guichet fermé avec succès. Vérification du paiement...')
        
        // Step 3: Verify order status on backend
        const orderInfo = await service.queryOrderStatus(orderId)
        
        // Save successful transaction to Directus history
        const newTx = {
          id: orderId,
          date: new Date().toISOString(),
          amount: paymentAmount.value,
          status: 'completed',
          provider_ref: orderInfo.trade_no || 'REF-' + Math.floor(Math.random() * 10000),
          quipuxApiResponse: {
            status: 'Paid',
            ticketId: 'TK-' + Math.floor(Math.random() * 1000)
          }
        }
        paymentHistory.value.transactions.unshift(newTx)
        const stateKey = `${service.CONFIG.APP_ID}_payment_history`
        await service.saveState(phoneNumber.value, stateKey, paymentHistory.value).catch(e => {
          logger.error('Failed to save state history to backend', e)
        })

        // Capture PostHog success event
        service.analyticsCapture('payment_completed', {
          orderId,
          amount: paymentAmount.value,
          title: paymentTitle.value,
          tradeNo: orderInfo.trade_no || 'N/A'
        })

        // Cache result for results page display
        localStorage.setItem('hello_app_last_order', JSON.stringify({
          amount: paymentAmount.value,
          title: paymentTitle.value,
          orderId: orderId,
          status: orderInfo.status || 'SUCCESS',
          tradeNo: orderInfo.trade_no || 'N/A',
          time: orderInfo.payment_time || new Date().toLocaleString()
        }))

        Toast.success('Paiement Effectué !')
        logger.info('Paiement vérifié avec succès. Redirection...')
        
        // Navigate to result screen
        setTimeout(() => {
          router.push({
            name: 'Result',
            query: {
              status: 'success',
              amount: paymentAmount.value,
              title: paymentTitle.value,
              orderId: orderId
            }
          })
        }, 1000)
      } catch (err) {
        logger.error(`Erreur transaction de paiement: ${err.message}`)
        
        // Capture PostHog failure event
        service.analyticsCapture('payment_failed', {
          orderId: orderId || 'N/A',
          amount: paymentAmount.value,
          error: err.message || 'Transaction annulée'
        })

        // Save failed transaction to Directus history
        if (phoneNumber.value) {
          const failedTx = {
            id: orderId || 'TX_' + Math.floor(Math.random() * 100000),
            date: new Date().toISOString(),
            amount: paymentAmount.value,
            reason: err.message || 'Transaction annulée',
            status: 'failed',
            quipuxApiResponse: {
              status: 'Failed',
              errorCode: 'PAYMENT_FAILED'
            }
          }
          paymentHistory.value.transactions.unshift(failedTx)
          const stateKey = `${service.CONFIG.APP_ID}_payment_history`
          await service.saveState(phoneNumber.value, stateKey, paymentHistory.value).catch(e => {
            logger.error('Failed to save state history for failed order', e)
          })
        }

        // Cache failure result for results page display
        localStorage.setItem('hello_app_last_order', JSON.stringify({
          amount: paymentAmount.value,
          title: paymentTitle.value,
          error: err.message || 'Transaction annulée',
          status: 'FAIL',
          time: new Date().toLocaleString()
        }))

        Toast.fail(err.message || 'Échec du paiement')

        setTimeout(() => {
          router.push({
            name: 'Result',
            query: {
              status: 'fail',
              amount: paymentAmount.value,
              title: paymentTitle.value,
              orderId: orderId || 'N/A'
            }
          })
        }, 1000)
      } finally {
        paying.value = false
      }
    }

    onMounted(() => {
      initializeUser()
    })

    return {
      loadingUser,
      paying,
      phoneNumber,
      paymentAmount,
      paymentTitle,
      paymentHistory,
      formatDate,
      formatPhone,
      handleCheckout
    }
  }
}
</script>

<style scoped>
/* Container Layout */
.home-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 16px;
  box-sizing: border-box;
  background-color: #0b0c10;
}

/* Header design matching premium aesthetics */
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #1a1d26;
}
.brand-logo {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.logo-moov {
  color: #ffffff;
}
.logo-money {
  color: #ff6b00; /* Moov orange */
  margin-left: 4px;
}
.app-badge {
  background-color: rgba(255, 107, 0, 0.15);
  color: #ff6b00;
  border: 1px solid rgba(255, 107, 0, 0.3);
  padding: 4px 10px;
  font-size: 11px;
  border-radius: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

/* Core glassmorphic card design system */
.card {
  border-radius: 16px;
  margin-bottom: 16px;
  border: 1px solid #1a1d26;
  padding: 16px;
  box-sizing: border-box;
}
.glass-card {
  background: rgba(18, 20, 28, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

/* User profile section */
.profile-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: linear-gradient(135deg, rgba(18, 20, 28, 0.9) 0%, rgba(25, 28, 38, 0.7) 100%);
  border-left: 4px solid #ff6b00; /* Orange highlight */
}
.profile-avatar {
  background-color: rgba(255, 107, 0, 0.1);
  color: #ff6b00;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 107, 0, 0.2);
}
.greeting-title {
  color: #8c8d99;
  font-size: 13px;
  font-weight: 500;
}
.user-phone {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin-top: 2px;
}
.loading-wrapper {
  margin-top: 4px;
}

/* Payment Config section */
.payment-card {
  background: rgba(18, 20, 28, 0.85);
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-top: 0;
  margin-bottom: 16px;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-title .van-icon {
  color: #ff6b00;
}
.payment-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.custom-field {
  background-color: rgba(11, 12, 16, 0.6) !important;
  border-radius: 8px;
  border: 1px solid #1a1d26;
  padding: 10px 12px;
  color: #fff !important;
}
.custom-field :deep(.van-field__label) {
  color: #8c8d99;
}
.custom-field :deep(.van-field__control) {
  color: #ffffff;
}

/* Quick amount buttons selector */
.quick-amounts {
  display: flex;
  gap: 10px;
  width: 100%;
}
.amt-btn {
  flex: 1;
  background-color: rgba(37, 40, 54, 0.5);
  border: 1px solid #1a1d26;
  color: #8c8d99;
  border-radius: 8px;
  padding: 8px 0;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}
.amt-btn:hover {
  background-color: rgba(37, 40, 54, 0.8);
  color: #fff;
}
.amt-btn.active {
  background-color: rgba(255, 107, 0, 0.15);
  border-color: #ff6b00;
  color: #ff6b00;
  box-shadow: 0 0 10px rgba(255, 107, 0, 0.25);
}
.pay-btn-wrapper {
  margin-top: 8px;
}
.btn-pay {
  background: linear-gradient(135deg, #ff8c00 0%, #ff6b00 100%) !important;
  border: none !important;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.35) !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  height: 44px !important;
}
.btn-pay:active {
  transform: scale(0.98);
}

/* History card styling */
.history-card {
  background: rgba(18, 20, 28, 0.85);
}
.no-history {
  color: #8c8d99;
  font-size: 13px;
  text-align: center;
  padding: 20px 0;
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 250px;
  overflow-y: auto;
  padding-right: 4px;
}
/* Custom scrollbar for history card list */
.history-list::-webkit-scrollbar {
  width: 4px;
}
.history-list::-webkit-scrollbar-thumb {
  background: rgba(255, 107, 0, 0.2);
  border-radius: 2px;
}
.history-item {
  background-color: rgba(37, 40, 54, 0.3);
  border: 1px solid #1c2030;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.history-item.completed {
  border-left: 3px solid #00e676; /* Green highlight for success */
}
.history-item.failed {
  border-left: 3px solid #ff1744; /* Red highlight for failure */
}
.tx-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #8c8d99;
}
.tx-id {
  font-family: monospace;
  font-weight: 600;
}
.tx-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.tx-amount {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}
.tx-status-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 4px;
}
.tx-status-badge.completed {
  background-color: rgba(0, 230, 118, 0.1);
  color: #00e676;
}
.tx-status-badge.failed {
  background-color: rgba(255, 23, 68, 0.1);
  color: #ff1744;
}
.tx-reason {
  font-size: 11px;
  color: #ff1744;
  background-color: rgba(255, 23, 68, 0.05);
  padding: 4px 8px;
  border-radius: 4px;
}
.tx-ref {
  font-size: 11px;
  color: #8c8d99;
  font-style: italic;
}


</style>
