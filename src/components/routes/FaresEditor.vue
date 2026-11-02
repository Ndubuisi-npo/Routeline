<script setup>
import { Plus, Trash2 } from '@lucide/vue'
import { emptyPrice } from '../../lib/routes'
import { fieldClass, fieldErrorClass, secondaryButtonClass } from '../../utils/styles'

/** rows: [{ fare_type, price, currency, effective_from, effective_to }]. errors: { [index]: message } */
const props = defineProps({
  modelValue: { type: Array, required: true },
  errors: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue'])

const update = (rows) => emit('update:modelValue', rows)
const add = () => {
  const hasStandard = props.modelValue.some((p) => p.fare_type === 'standard')
  update([...props.modelValue, { ...emptyPrice(), fare_type: hasStandard ? '' : 'standard' }])
}
const remove = (i) => update(props.modelValue.filter((_, x) => x !== i))
const patch = (i, key, value) => update(props.modelValue.map((r, x) => (x === i ? { ...r, [key]: value } : r)))
const label = 'block text-[10px] font-semibold uppercase tracking-wider text-[#57534E] mb-1'
</script>

<template>
  <div>
    <datalist id="fare-types">
      <option value="standard" />
      <option value="child" />
      <option value="student" />
      <option value="vip" />
    </datalist>
    <p v-if="!modelValue.length" class="text-xs text-[#57534E] mb-2">No fares yet. Add a standard fare so trips can be priced.</p>
    <ul class="space-y-3">
      <li v-for="(row, i) in modelValue" :key="i" class="p-3 bg-[#FAFAF9] border border-[#E7E5E4] rounded-lg" :class="errors[i] ? 'border-[#DC2626]' : ''">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label :class="label">Fare type</label>
            <input :value="row.fare_type" list="fare-types" type="text" :class="[fieldClass, 'capitalize']" placeholder="standard" @input="patch(i, 'fare_type', $event.target.value.trim().toLowerCase())" />
          </div>
          <div>
            <label :class="label">Price ({{ row.currency || 'NGN' }})</label>
            <input :value="row.price" type="number" min="0" step="50" :class="[fieldClass, 'tabular-nums']" placeholder="5000" @input="patch(i, 'price', $event.target.value)" />
          </div>
          <div>
            <label :class="label">Effective from</label>
            <input :value="row.effective_from" type="date" :class="fieldClass" @input="patch(i, 'effective_from', $event.target.value)" />
          </div>
          <div>
            <label :class="label">Until (optional)</label>
            <input :value="row.effective_to" type="date" :class="fieldClass" @input="patch(i, 'effective_to', $event.target.value)" />
          </div>
        </div>
        <div class="flex items-center justify-between mt-2">
          <p v-if="errors[i]" class="text-[11px] text-[#DC2626]">{{ errors[i] }}</p>
          <span v-else />
          <button type="button" class="text-[11px] font-semibold text-[#DC2626] hover:text-[#B91C1C] flex items-center gap-1 cursor-pointer" @click="remove(i)"><Trash2 class="w-3 h-3" />Remove</button>
        </div>
      </li>
    </ul>
    <button type="button" :class="[secondaryButtonClass, 'mt-3 !py-1.5 !text-xs']" @click="add"><Plus class="w-3.5 h-3.5" />Add fare</button>
  </div>
</template>
