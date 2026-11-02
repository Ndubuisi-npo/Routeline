import { defineStore } from 'pinia'

let nextId = 1

export const useToastStore = defineStore('toast', {
  state: () => ({ items: [] }),
  actions: {
    push(message, tone = 'success') {
      const id = nextId++
      this.items = [...this.items.slice(-2), { id, message, tone }]
      setTimeout(() => this.dismiss(id), 4500)
    },
    dismiss(id) {
      this.items = this.items.filter((t) => t.id !== id)
    }
  }
})

/** toast('Saved'), toast('Something failed', 'error'), toast('FYI', 'info') */
export function useToast() {
  const store = useToastStore()
  return (message, tone = 'success') => store.push(message, tone)
}
