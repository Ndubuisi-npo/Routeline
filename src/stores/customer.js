import { defineStore } from 'pinia'
import { CUSTOMER_TOKEN_KEY } from '../config'
import { getCustomerToken, setToken, clearToken } from '../api/http'
import * as customerApi from '../api/customer'

/** The signed-in passenger. Kept entirely separate from the staff session and token. */
export const useCustomerStore = defineStore('customer', {
  state: () => ({
    token: getCustomerToken(),
    customer: null,
    restored: false
  }),

  getters: {
    isSignedIn: (s) => Boolean(s.token && s.customer),
    firstName: (s) => (s.customer ? s.customer.name.split(' ')[0] : '')
  },

  actions: {
    /** Re-loads the customer behind a stored token (GET /api/customer/me). Call once on app load. */
    async restore() {
      if (this.restored) return
      this.restored = true
      if (!this.token) return
      try {
        this.customer = await customerApi.getCustomerMe()
      } catch {
        this.clearLocal()
      }
    },

    async signIn({ phone, password }) {
      const { token, customer } = await customerApi.loginCustomer({ phone, password })
      this.apply(token, customer)
      return customer
    },

    async signUp({ name, phone, email, password }) {
      const { token, customer } = await customerApi.registerCustomer({ name, phone, email, password })
      this.apply(token, customer)
      return customer
    },

    apply(token, customer) {
      setToken(CUSTOMER_TOKEN_KEY, token, true)
      this.token = token
      this.customer = customer
    },

    async signOut() {
      try {
        if (this.token) await customerApi.logoutCustomer()
      } catch {
        /* ignore */
      }
      this.clearLocal()
    },

    clearLocal() {
      clearToken(CUSTOMER_TOKEN_KEY)
      this.token = null
      this.customer = null
    }
  }
})
