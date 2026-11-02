import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router'
import { onStaffUnauthorized, onCustomerUnauthorized } from './api/http'
import { useSessionStore } from './stores/session'
import { useCustomerStore } from './stores/customer'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

// An expired or revoked token anywhere sends the user back to sign in.
onStaffUnauthorized(() => {
  const session = useSessionStore()
  if (!session.isAuthenticated) return
  session.clearLocal()
  const here = router.currentRoute.value
  if (here.meta.requiresAuth || here.matched.some((r) => r.meta.requiresAuth)) {
    router.replace({ name: 'login', query: { expired: '1' } })
  }
})
onCustomerUnauthorized(() => useCustomerStore().clearLocal())

app.mount('#app')
