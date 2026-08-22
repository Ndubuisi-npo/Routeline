<template>
  <div class="space-y-6">
    <label class="block space-y-2 text-[16px] font-bold">
      <span>Branches</span>
      <span class="grid grid-cols-[1fr_84px] gap-2.5">
        <input v-model="branchInput" type="text" placeholder="e.g. Jibowu Terminal, Lagos" :class="inputClass" />
        <button type="button" class="h-[52px] cursor-pointer rounded-[9px] border border-[#dfdfdf] bg-white text-[16px] font-bold" @click="addBranch">
          + Add
        </button>
      </span>
    </label>

    <div class="space-y-2">
      <p class="text-[16px] font-bold">Type of operations</p>
      <div class="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        <button
          v-for="type in operationTypes"
          :key="type"
          type="button"
          class="h-[42px] rounded-[9px] border text-[16px] font-bold"
          :class="form.operationsType === type ? 'border-[#111] bg-white' : 'border-[#dfdfdf] bg-white'"
          @click="form.operationsType = type">
          {{ type }}
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-[14px] md:grid-cols-2">
      <label class="space-y-2 text-[16px] font-bold">
        <span>Number of terminals</span>
        <input v-model="form.terminals" type="text" placeholder="Approximate" :class="inputClass" />
      </label>
      <label class="space-y-2 text-[16px] font-bold">
        <span>Number of vehicles</span>
        <input v-model="form.vehicles" type="text" placeholder="Approximate" :class="inputClass" />
      </label>
    </div>

    <label class="block space-y-2 text-[16px] font-bold">
      <span>Department hierarchy</span>
      <span class="grid grid-cols-[1fr_84px] gap-2.5">
        <input v-model="hierarchyInput" type="text" placeholder="e.g. Operations, Finance, Fleet" :class="inputClass" />
        <button type="button" class="h-[52px] cursor-pointer rounded-[9px] border border-[#dfdfdf] bg-white text-[16px] font-bold" @click="addHierarchy">
          + Add
        </button>
      </span>
    </label>

    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <p class="text-[16px] font-bold">States of operation</p>
        <p class="text-[15px] text-[#3f3f3f]">{{ form.states.length }} selected</p>
      </div>
      <div class="flex flex-wrap gap-2 rounded-[9px] border border-[#dfdfdf] bg-white px-4 py-[15px]">
        <button
          v-for="state in states"
          :key="state"
          type="button"
          class="h-8 rounded-[7px] border px-3 text-[14px] font-bold"
          :class="form.states.includes(state) ? 'border-[#138444] bg-[#eef8f2] text-[#138444]' : 'border-[#dfdfdf] bg-white text-black'"
          @click="toggleState(state)">
          {{ state }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ form: Object, states: Array })
const form = props.form
const branchInput = ref('')
const hierarchyInput = ref('')
const operationTypes = ['Intercity', 'Intrastate', 'Both']
const inputClass = 'h-[52px] w-full rounded-[9px] border border-[#dfdfdf] bg-white px-4 text-[18px] font-normal outline-none placeholder:text-[#9fa1a8] focus:border-[#138444] focus:ring-1 focus:ring-[#138444]'

function addBranch() {
  const trimmed = branchInput.value.trim()
  if (trimmed) {
    form.branches.push(trimmed)
    branchInput.value = ''
  }
}

function addHierarchy() {
  const trimmed = hierarchyInput.value.trim()
  if (trimmed) {
    form.departmentHierarchy.push(trimmed)
    hierarchyInput.value = ''
  }
}

function toggleState(state) {
  const index = form.states.indexOf(state)
  if (index === -1) {
    form.states.push(state)
  } else {
    form.states.splice(index, 1)
  }
}
</script>
