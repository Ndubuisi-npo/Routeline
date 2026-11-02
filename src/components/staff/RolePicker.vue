<script setup>
import { computed } from 'vue'
import { Check, Shield } from '@lucide/vue'
import { ROLES } from '../../lib/roles'

/** Multi-select of permission slugs (the API stores one or more slugs per staff member). */
const props = defineProps({ modelValue: { type: Array, default: () => [] } })
const emit = defineEmits(['update:modelValue'])

const selected = computed(() => ROLES.filter((r) => props.modelValue.includes(r.slug)))
const unknown = computed(() => props.modelValue.filter((s) => !ROLES.some((r) => r.slug === s)))

function toggle(slug) {
  const next = props.modelValue.includes(slug) ? props.modelValue.filter((s) => s !== slug) : [...props.modelValue, slug]
  emit('update:modelValue', next)
}
</script>

<template>
  <div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <button
        v-for="r in ROLES"
        :key="r.id"
        type="button"
        class="text-left p-3 rounded-lg border transition-all cursor-pointer"
        :class="modelValue.includes(r.slug) ? 'border-[#0C0A09] bg-[#FAFAF9] ring-2 ring-[#0C0A09]/10' : 'border-[#E7E5E4] bg-white hover:border-[#0C0A09]/30'"
        :aria-pressed="modelValue.includes(r.slug)"
        @click="toggle(r.slug)"
      >
        <div class="flex items-center justify-between mb-0.5">
          <p class="text-xs font-bold text-[#0C0A09]">{{ r.name }}</p>
          <div v-if="modelValue.includes(r.slug)" class="w-3.5 h-3.5 rounded-full bg-[#0C0A09] flex items-center justify-center">
            <Check class="w-2.5 h-2.5 text-white" :stroke-width="3" />
          </div>
        </div>
        <p class="text-[11px] text-[#57534E] leading-snug">{{ r.shortDescription }}</p>
      </button>
    </div>
    <p v-if="unknown.length" class="text-[11px] text-[#57534E] mt-2">Also holds: {{ unknown.join(', ') }} (kept as is).</p>

    <div v-for="role in selected" :key="role.id" class="mt-3 p-4 bg-[#FAFAF9] border border-[#E7E5E4] rounded-lg">
      <div class="flex items-start gap-2 mb-3">
        <Shield class="w-4 h-4 text-[#0C0A09] mt-0.5 flex-shrink-0" />
        <div class="min-w-0">
          <p class="text-xs font-bold text-[#0C0A09]">{{ role.name }} permissions</p>
          <p class="text-[11px] text-[#57534E] mt-0.5 leading-snug">{{ role.summary }}</p>
        </div>
      </div>
      <ul class="space-y-2 pl-6">
        <li v-for="p in role.permissions" :key="p.label" class="flex items-start gap-2">
          <Check class="w-3 h-3 text-[#15803D] mt-1 flex-shrink-0" :stroke-width="3" />
          <div class="min-w-0">
            <p class="text-[11px] font-semibold text-[#0C0A09]">{{ p.label }}</p>
            <p class="text-[11px] text-[#57534E] leading-snug">{{ p.description }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
