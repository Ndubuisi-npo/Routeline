import { createRouter, createWebHistory } from 'vue-router'
import { useSessionStore } from '../stores/session'
import { FEATURES } from '../config'

const page = (id, path, loader, extra = {}) => ({
  path,
  name: id,
  component: loader,
  meta: { requiresAuth: true, page: id, ...extra }
})

const routes = [
  { path: '/', redirect: '/dashboard' },

  // --- auth screens (layout: AuthLayout) ---
  {
    path: '/login',
    component: () => import('../layouts/AuthLayout.vue'),
    children: [
      { path: '', name: 'login', component: () => import('../pages/auth/LoginPage.vue'), meta: { guestOnly: true } },
      ...(FEATURES.passwordReset
        ? [{ path: '/forgot-password', name: 'forgot-password', component: () => import('../pages/auth/ForgotPasswordPage.vue'), meta: { guestOnly: true } }]
        : []),
      ...(FEATURES.mfa ? [{ path: '/verify', name: 'mfa', component: () => import('../pages/auth/MfaPage.vue') }] : []),
      ...(FEATURES.staffActivation
        ? [{ path: '/activate', name: 'activate', component: () => import('../pages/auth/ActivateAccountPage.vue'), meta: { guestOnly: true } }]
        : [])
    ]
  },
  { path: '/onboard', name: 'onboard', component: () => import('../pages/auth/CompanyOnboardingPage.vue'), meta: { guestOnly: true } },

  // --- public booking site and customer account (no staff login) ---
  { path: '/book', name: 'book', component: () => import('../pages/public/PublicBookingPage.vue') },
  { path: '/book/pay-callback', name: 'pay-callback', component: () => import('../pages/public/PublicBookingPage.vue'), props: { callback: true } },

  // --- staff dashboard (layout: AppShell) ---
  {
    path: '/',
    component: () => import('../layouts/AppShell.vue'),
    meta: { requiresAuth: true },
    children: [
      page('dashboard', '/dashboard', () => import('../pages/DashboardPage.vue')),
      page('tickets', '/tickets', () => import('../pages/TicketsPage.vue')),
      page('fleet', '/fleet', () => import('../pages/FleetPage.vue')),
      page('drivers', '/drivers', () => import('../pages/DriversPage.vue')),
      page('routes', '/routes', () => import('../pages/RoutesPage.vue')),
      page('terminals', '/terminals', () => import('../pages/TerminalsPage.vue')),
      page('staff', '/staffs', () => import('../pages/StaffPage.vue')),
      page('reports', '/reports', () => import('../pages/ReportsPage.vue')),
      page('settings', '/settings', () => import('../pages/SettingsPage.vue'))
    ]
  },

  // Old URLs and anything unknown
  { path: '/staff', redirect: '/staffs' },
  { path: '/parcels', redirect: '/dashboard' },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const session = useSessionStore()

  if (to.meta.guestOnly && session.isAuthenticated) {
    return { name: session.firstAllowedPage }
  }

  const needsAuth = to.matched.some((r) => r.meta.requiresAuth)
  if (needsAuth && !session.isAuthenticated) {
    return { name: 'login', query: to.fullPath !== '/dashboard' ? { redirect: to.fullPath } : undefined }
  }

  const pageId = to.meta.page
  if (pageId && !session.canSee(pageId)) {
    return { name: session.firstAllowedPage }
  }
})

export default router
