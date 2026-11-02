<script setup>
import { ArrowDown, ArrowUp, Plus, Trash2 } from '@lucide/vue'
import { fieldClass, fieldErrorClass, secondaryButtonClass } from '../../utils/styles'

/** rows: [{ terminal_id, stop_duration_minutes }] in travel order. errors: { [index]: message } */
const props = defineProps({
  modelValue: { type: Array, required: true },
  terminals: { type: Array, default: () => [] },
  errors: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue'])

const update = (rows) => emit('update:modelValue', rows)
const add = () => update([...props.modelValue, { terminal_id: '', stop_duration_minutes: 10 }])
const remove = (i) => update(props.modelValue.filter((_, x) => x !== i))
const patch = (i, key, value) => update(props.modelValue.map((r, x) => (x === i ? { ...r, [key]: value } : r)))
function move(i, d) {
  const rows = [...props.modelValue]
  const j = i + d
  if (j < 0 || j >= rows.length) return
  ;[rows[i], rows[j]] = [rows[j], rows[i]]
  update(rows)
}
</script>

<template>
  <div>
    <p v-if="!modelValue.length" class="text-xs text-[#57534E] mb-2">Direct route: no stopovers.</p>
    <ol class="space-y-2">
      <li v-for="(row, i) in modelValue" :key="i">
        <div class="flex items-center gap-2">
          <span class="w-5 h-5 rounded-full bg-[#F5F5F4] text-[#57534E] text-[10px] font-bold flex items-center justify-center flex-shrink-0">{{ i + 1 }}</span>
          <select :value="row.terminal_id" :class="[fieldClass, errors[i] ? fieldErrorClass : '', 'flex-1 min-w-0']" :aria-label="`Stopover ${i + 1} terminal`" @change="patch(i, 'terminal_id', $event.target.value)">
            <option value="">Choose terminal</option>
            <option v-for="t in terminals" :key="t.id" :value="t.id">{{ t.title }} · {{ t.city }}</option>
          </select>
          <div class="flex items-center gap-1 flex-shrink-0">
            <input :value="row.stop_duration_minutes" type="number" min="0" :class="[fieldClass, 'w-16 text-right']" :aria-label="`Stopover ${i + 1} minutes`" @input="patch(i, 'stop_duration_minutes', $event.target.value)" />
            <span class="text-[11px] text-[#57534E]">min</span>
          </div>
          <div class="flex items-center flex-shrink-0">
            <button type="button" class="p-1 rounded hover:bg-[#F5F5F4] text-[#A8A29E] hover:text-[#0C0A09] disabled:opacity-30 cursor-pointer" :disabled="i === 0" aria-label="Move up" @click="move(i, -1)"><ArrowUp class="w-3.5 h-3.5" /></button>
            <button type="button" class="p-1 rounded hover:bg-[#F5F5F4] text-[#A8A29E] hover:text-[#0C0A09] disabled:opacity-30 cursor-pointer" :disabled="i === modelValue.length - 1" aria-label="Move down" @click="move(i, 1)"><ArrowDown class="w-3.5 h-3.5" /></button>
            <button type="button" class="p-1 rounded hover:bg-[#FEE2E2] text-[#A8A29E] hover:text-[#DC2626] cursor-pointer" aria-label="Remove stopover" @click="remove(i)"><Trash2 class="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <p v-if="errors[i]" class="text-[11px] text-[#DC2626] mt-1 ml-7">{{ errors[i] }}</p>
      </li>
    </ol>
    <button type="button" :class="[secondaryButtonClass, 'mt-3 !py-1.5 !text-xs']" @click="add"><Plus class="w-3.5 h-3.5" />Add stopover</button>
  </div>
</template>
