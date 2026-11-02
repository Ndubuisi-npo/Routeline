import { defineStore } from 'pinia'
import { STAFF_TOKEN_KEY, STAFF_SESSION_KEY, PLAN_KEY } from '../config'
import { getStaffToken, setToken, clearToken } from '../api/http'
import * as authApi from '../api/auth'
import { resolveAccess, PAGE_ORDER } from '../utils/permissions'
import { initials } from '../utils/bookings'

function loadSaved() {
  try {
    const raw = localStorage.getItem(STAFF_SESSION_KEY) || sessionStorage.getItem(STAFF_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveSession(payload, persist) {
  try {
    localStorage.removeItem(STAFF_SESSION_KEY)
    sessionStorage.removeItem(STAFF_SESSION_KEY)
    ;(persist ? localStorage : sessionStorage).setItem(STAFF_SESSION_KEY, JSON.stringify(payload))
  } catch {
    /* storage unavailable */
  }
}

function clearSaved() {
  try {
    localStorage.removeItem(STAFF_SESSION_KEY)
    sessionStorage.removeItem(STAFF_SESSION_KEY)
  } catch {
    /* ignore */
  }
}

/**
 * The signed-in staff member. The API has no "who am I" endpoint, so the user and
 * company returned by /api/login are kept next to the token.
 */
export const useSessionStore = defineStore('session', {
  state: () => {
    const saved = getStaffToken() ? loadSaved() : null
    return {
      token: getStaffToken(),
      user: saved?.user || null,
      company: saved?.company || saved?.user?.company || null,
      plan: localStorage.getItem(PLAN_KEY) || ''
    }
  },

  getters: {
    isAuthenticated: (s) => Boolean(s.token),
    access: (s) => resolveAccess(s.user),
    roleLabel() {
      return this.access.label
    },
    ownSalesOnly() {
      return Boolean(this.access.ownSalesOnly)
    },
    userInitials: (s) => initials(s.user?.name),
    brandName: (s) => s.company?.brand_name || s.company?.company_name || 'Your company',
    /** Returns a function: can('bookings.sell') */
    can() {
      return (action) => this.access.actions.includes(action)
    },
    canSee() {
      return (page) => this.access.pages.includes(page)
    },
    canSeeTab() {
      return (tab) => this.access.tabs.includes(tab)
    },
    firstAllowedPage() {
      return PAGE_ORDER.find((p) => this.access.pages.includes(p)) || 'settings'
    }
  },

  actions: {
    /** Signs in with email and password. `remember` keeps the session across browser restarts. */
    async signIn({ email, password, remember = false }) {
      const { token, user } = await authApi.login({ email, password })
      if (!token) throw new Error('The server did not return a session token.')
      this.applySession({ token, user, remember })
      return user
    },

    /**
     * Registers a company then signs the new administrator in. The register
     * response in the spec carries no token, so a login follows it.
     */
    async registerCompany(values, { plan } = {}) {
      const res = await authApi.registerCompany(values)
      if (plan) this.setPlan(plan)
      if (res.token) {
        this.applySession({ token: res.token, user: res.user, remember: true })
        return res.user
      }
      return this.signIn({ email: values.email, password: values.password, remember: true })
    },

    applySession({ token, user, remember }) {
      setToken(STAFF_TOKEN_KEY, token, remember)
      this.token = token
      this.user = user
      this.company = user?.company || null
      saveSession({ user, company: this.company }, remember)
    },

    setPlan(plan) {
      this.plan = plan
      try {
        localStorage.setItem(PLAN_KEY, plan)
      } catch {
        /* ignore */
      }
    },

    /** Revokes the token on the server (best effort) and clears local state. */
    async signOut() {
      try {
        if (this.token) await authApi.logout()
      } catch {
        /* the token may already be invalid; clear locally regardless */
      }
      this.clearLocal()
    },

    clearLocal() {
      clearToken(STAFF_TOKEN_KEY)
      clearSaved()
      this.token = null
      this.user = null
      this.company = null
    }
  }
})
