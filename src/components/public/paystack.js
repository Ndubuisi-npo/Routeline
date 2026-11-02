// Paystack checkout helpers. No Paystack key is ever in the client: the API's /pay call returns an
// access_code (opened with Paystack's inline popup) and an authorization_url (full-page fallback).
import { startPayment, verifyPayment } from '../../api/publicApi'

const PENDING_KEY = 'citos_pending_payment'
const SCRIPT_SRC = 'https://js.paystack.co/v2/inline.js'
let scriptPromise = null

function loadScript() {
  if (window.PaystackPop) return Promise.resolve(window.PaystackPop)
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const el = document.createElement('script')
      el.src = SCRIPT_SRC
      el.async = true
      el.onload = () => (window.PaystackPop ? resolve(window.PaystackPop) : reject(new Error('Paystack did not load.')))
      el.onerror = () => {
        scriptPromise = null
        reject(new Error('Paystack could not be loaded.'))
      }
      document.head.appendChild(el)
    })
  }
  return scriptPromise
}

export function savePending(data) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(data))
  } catch {
    /* storage unavailable: the callback page then asks for the details instead */
  }
}

export function readPending() {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null')
  } catch {
    return null
  }
}

export function clearPending() {
  try {
    sessionStorage.removeItem(PENDING_KEY)
  } catch {
    /* ignore */
  }
}

/**
 * Starts a payment for a held booking and opens Paystack.
 * Resolves { outcome: 'paid' | 'closed', payment } for the popup. When the popup cannot load it redirects
 * the whole page to Paystack (and the returned promise never settles); /book/pay-callback finishes the job.
 */
export async function startCheckout({ reference, contact, email }) {
  const callback_url = `${window.location.origin}/book/pay-callback`
  const payment = await startPayment(reference, { contact, callback_url })
  savePending({ reference, contact, payment_reference: payment.provider_reference })

  let Pop = null
  try {
    Pop = payment.access_code ? await loadScript() : null
  } catch {
    Pop = null
  }
  if (!Pop) {
    if (payment.authorization_url) {
      window.location.assign(payment.authorization_url)
      return new Promise(() => {})
    }
    throw new Error('Paystack could not be opened. Please try again.')
  }

  return new Promise((resolve) => {
    const popup = new Pop()
    popup.resumeTransaction(payment.access_code, {
      onSuccess: () => resolve({ outcome: 'paid', payment }),
      onCancel: () => resolve({ outcome: 'closed', payment }),
      onError: () => resolve({ outcome: 'closed', payment })
    })
    void email
  })
}

/**
 * Asks the API to check the charge. Maps the outcomes the spec lists to one state:
 * confirmed | pending | released (409: charged but seats freed, refund needed) | unreachable (502 / network) | failed (anything else)
 */
export async function confirmPayment(reference, contact, payment_reference) {
  try {
    const res = await verifyPayment(reference, { contact, payment_reference })
    if (res.booking?.status === 'confirmed') {
      clearPending()
      return { state: 'confirmed', booking: res.booking, message: res.message }
    }
    return { state: 'pending', booking: res.booking, message: res.message }
  } catch (e) {
    if (e?.status === 409) return { state: 'released', error: e }
    if (e?.status === 502 || e?.reason === 'network' || e?.status === 0) return { state: 'unreachable', error: e }
    return { state: 'failed', error: e }
  }
}
