<script setup>
import { Pencil, Trash2 } from '@lucide/vue'
import SlideOver from '../ui/SlideOver.vue'
import SelectFilter from '../ui/SelectFilter.vue'
import { ROUTE_STATUSES, routeLabel } from '../../lib/routes'
import { formatMoney } from '../../utils/money'
import { formatDay, formatDuration } from '../../utils/datetime'
import { ghostButtonClass } from '../../utils/styles'

defineProps({ route: { type: Object, required: true }, canManage: Boolean, busy: Boolean })
defineEmits(['close', 'edit', 'remove', 'status'])
</script>

<template>
  <SlideOver :title="routeLabel(route)" :subtitle="`${route.distance_km} km · ${formatDuration(route.estimated_duration_minutes)}`" @close="$emit('close')">
    <div class="p-6 space-y-8">
      <div v-if="canManage" class="flex items-center justify-between gap-4">
        <span class="text-xs font-semibold text-[#0C0A09]">Route status</span>
        <div class="w-44">
          <SelectFilter label="Route status" :model-value="route.status" :options="ROUTE_STATUSES.map((s) => ({ value: s.id, label: s.label }))" @update:model-value="(v) => v !== route.status && $emit('status', v)" />
        </div>
      </div>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09] mb-3">Stops</h3>
        <ol class="relative border-l border-[#E7E5E4] ml-1.5 space-y-4">
          <li class="pl-5 relative">
            <span class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white bg-[#0C0A09]" />
            <p class="text-sm font-semibold text-[#0C0A09]">{{ route.origin_terminal?.title }}</p>
            <p class="text-[11px] text-[#57534E]">{{ route.origin_terminal?.city }} · Origin</p>
          </li>
          <li v-for="s in route.stopovers" :key="s.id || s.sequence" class="pl-5 relative">
            <span class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white bg-[#A8A29E]" />
            <p class="text-sm text-[#0C0A09]">{{ s.terminal?.title || s.city }}</p>
            <p class="text-[11px] text-[#57534E]">{{ s.terminal?.city || s.city }} · {{ s.stop_duration_minutes }} min stop</p>
          </li>
          <li class="pl-5 relative">
            <span class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white bg-[#0C0A09]" />
            <p class="text-sm font-semibold text-[#0C0A09]">{{ route.destination_terminal?.title }}</p>
            <p class="text-[11px] text-[#57534E]">{{ route.destination_terminal?.city }} · Destination</p>
          </li>
        </ol>
      </section>

      <section>
        <h3 class="text-sm font-bold text-[#0C0A09] mb-3">Fare table</h3>
        <table class="w-full text-sm border border-[#E7E5E4] rounded-lg overflow-hidden">
          <thead>
            <tr class="text-left text-xs text-[#57534E] bg-[#FAFAF9]">
              <th class="px-4 py-2 font-medium">Fare type</th>
              <th class="px-4 py-2 font-medium">Effective</th>
              <th class="px-4 py-2 font-medium text-right">Price</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F5F5F4]">
            <tr v-if="!route.prices.length"><td colspan="3" class="px-4 py-4 text-center text-xs text-[#57534E]">No fares set.</td></tr>
            <tr v-for="p in route.prices" :key="p.id || p.fare_type + p.effective_from">
              <td class="px-4 py-2.5 capitalize text-[#0C0A09]">{{ p.fare_type }}</td>
              <td class="px-4 py-2.5 text-[#57534E] text-xs">{{ formatDay(p.effective_from) }} – {{ p.effective_to ? formatDay(p.effective_to) : 'open' }}</td>
              <td class="px-4 py-2.5 text-right font-semibold tabular-nums">{{ formatMoney(p.price, p.currency) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="text-[11px] text-[#57534E] mt-2">Each departure snapshots the standard fare when it is published, so later changes don't affect tickets already sold.</p>
      </section>
    </div>
    <template v-if="canManage" #footer>
      <button :class="[ghostButtonClass, '!text-[#DC2626] hover:!bg-[#FEE2E2]']" :disabled="busy" @click="$emit('remove')"><Trash2 class="w-3.5 h-3.5" />Delete route</button>
      <button :class="ghostButtonClass" :disabled="busy" @click="$emit('edit')"><Pencil class="w-3.5 h-3.5" />Edit route</button>
    </template>
  </SlideOver>
</template>
