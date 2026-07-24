import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import service from './services/miniAppService'

// Import Vant UI and its global stylesheets
import Vant from 'vant'
import 'vant/lib/index.css'

const app = createApp(App)

// Global error handler linked to PostHog
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err, info)
  service.analyticsCaptureException(err)
}

app.use(router)
app.use(Vant)

app.mount('#app')
