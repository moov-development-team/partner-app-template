<template>
  <div class="result-container">
    <!-- Header Branded -->
    <header class="app-header">
      <div class="brand-logo">
        <span class="logo-moov">Moov</span>
        <span class="logo-money">Money</span>
      </div>
      <div class="app-badge">Staging Template</div>
    </header>

    <main class="app-content">
      <!-- Status Card -->
      <section v-if="order" class="card glass-card outcome-card">
        <!-- Success State -->
        <div v-if="order.status === 'SUCCESS'" class="status-icon success">
          <van-icon name="checked" />
        </div>
        <!-- Failure State -->
        <div v-else class="status-icon failure">
          <van-icon name="clear" />
        </div>

        <h1 class="outcome-title">
          {{ order.status === 'SUCCESS' ? 'Paiement Réussi !' : 'Échec du Paiement' }}
        </h1>
        
        <div class="outcome-amount">
          <span class="amount-val">{{ order.amount }}</span>
          <span class="amount-cur">XOF</span>
        </div>

        <p class="outcome-title-desc">{{ order.title }}</p>

        <!-- Receipt Table -->
        <van-cell-group inset class="receipt-group">
          <van-cell 
            v-if="order.status === 'SUCCESS'" 
            title="ID Transaction" 
            :value="order.tradeNo" 
            class="receipt-cell" 
          />
          <van-cell 
            title="ID Commande" 
            :value="order.orderId || 'N/A'" 
            class="receipt-cell" 
          />
          <van-cell 
            title="Date & Heure" 
            :value="order.time" 
            class="receipt-cell" 
          />
          <van-cell 
            v-if="order.status === 'FAIL'" 
            title="Motif de l'erreur" 
            :value="order.error" 
            class="receipt-cell error-cell" 
          />
        </van-cell-group>

        <!-- Call to Action -->
        <div class="action-wrapper">
          <van-button 
            round 
            block 
            type="primary" 
            @click="goBack" 
            class="btn-return"
          >
            Retour à l'accueil
          </van-button>
        </div>
      </section>
      
      <section v-else class="card glass-card empty-state">
        <van-icon name="info-o" size="48px" />
        <p>Aucune transaction récente enregistrée.</p>
        <van-button round type="primary" @click="goBack">Aller à l'accueil</van-button>
      </section>
    </main>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'Result',
  setup() {
    const router = useRouter()
    const order = ref(null)

    const goBack = () => {
      router.push({ name: 'Home' })
    }

    onMounted(() => {
      // Load last transaction result cached in localStorage
      const cached = localStorage.getItem('hello_app_last_order')
      if (cached) {
        order.value = JSON.parse(cached)
      }
    })

    return {
      order,
      goBack
    }
  }
}
</script>

<style scoped>
.result-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 16px;
  box-sizing: border-box;
  background-color: #0b0c10;
}

/* Header */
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
  color: #ff6b00;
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

/* Card layout */
.card {
  border-radius: 16px;
  margin-bottom: 16px;
  border: 1px solid #1a1d26;
  padding: 24px 16px;
  box-sizing: border-box;
  text-align: center;
}
.glass-card {
  background: rgba(18, 20, 28, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

.outcome-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Success / Failure status icon anims */
.status-icon {
  width: 72px;
  height: 72px;
  font-size: 72px;
  line-height: 1;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.status-icon.success {
  color: #32cd32; /* Lime green success */
  filter: drop-shadow(0 0 10px rgba(50, 205, 50, 0.4));
}
.status-icon.failure {
  color: #ff4500; /* Red failure */
  filter: drop-shadow(0 0 10px rgba(255, 69, 0, 0.4));
}

.outcome-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #ffffff;
}

.outcome-title-desc {
  font-size: 14px;
  color: #8c8d99;
  margin: 0 0 24px 0;
  font-weight: 500;
}

.outcome-amount {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 12px;
}
.amount-val {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
}
.amount-cur {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b00;
}

/* Receipt items table style */
.receipt-group {
  width: 100%;
  margin-bottom: 28px;
  background-color: transparent !important;
}
.receipt-cell {
  background-color: rgba(11, 12, 16, 0.5) !important;
  border-bottom: 1px solid #141722;
  color: #fff !important;
  padding: 12px 16px !important;
}
.receipt-cell:first-child {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}
.receipt-cell:last-child {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  border-bottom: none;
}
.receipt-cell :deep(.van-cell__title) {
  color: #8c8d99;
  text-align: left;
  font-size: 13px;
}
.receipt-cell :deep(.van-cell__value) {
  color: #ffffff;
  font-weight: 500;
  font-size: 13px;
}
.error-cell :deep(.van-cell__value) {
  color: #ff4500;
}

.action-wrapper {
  width: 100%;
}
.btn-return {
  background: linear-gradient(135deg, #252836 0%, #1e202b 100%) !important;
  border: 1px solid #ff6b00 !important; /* Glow accent outline */
  color: #ff6b00 !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  height: 44px !important;
  box-shadow: 0 4px 10px rgba(255, 107, 0, 0.1) !important;
}
.btn-return:active {
  transform: scale(0.98);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #8c8d99;
}
.empty-state .van-button {
  background: #ff6b00 !important;
  border: none !important;
  font-weight: 600;
}
</style>
