<template>
  <div class="d-flex flex-column ga-3 px-2 pb-2">
    <labeled-field label="Gaussian Fields to be used">
      <template #default="{ fieldAttrs }">
        <v-select
          v-bind="fieldAttrs"
          v-model="selected"
          :items="available"
          multiple
        />
      </template>
    </labeled-field>
    <div class="d-flex flex-wrap justify-space-around">
      <template v-for="([field, other], index) in combinations" :key="index">
        <cross-plot
          v-if="field.simulated && other.simulated"
          class="ma-2"
          :value="[field, other]"
        />
        <v-progress-circular v-else class="ma-2" :size="70" indeterminate />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import type { ID } from '@/utils/domain/types'

import CrossPlot from './index.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'
import { ref, computed, watch, onBeforeMount } from 'vue'
import type { ListItem } from '@/utils/typing'

const props = defineProps<{ value: GaussianRandomField[] }>()
const fieldStore = useGaussianRandomFieldStore()

const selected = ref<ID[]>([])
const available = computed<ListItem<ID>[]>(() =>
  props.value.map((field) => ({
    value: field.id,
    title: field.name,
  })),
)

const combinations = computed<[GaussianRandomField, GaussianRandomField][]>(
  () => {
    const pairs: [GaussianRandomField, GaussianRandomField][] = []
    const available = selected.value.map(
      (id) => fieldStore.identifiedAvailable[id],
    )
    if (!available) return pairs
    for (let i = 0; i < available.length; i++) {
      for (let j = i + 1; j < available.length; j++) {
        pairs.push([available[i]!, available[j]!])
      }
    }
    return pairs
  },
)

watch(selected, (value: ID[]) => fieldStore.updateSimulations(value), {
  deep: true,
})

watch(
  available,
  (value: ListItem<ID>[]) => {
    if (
      selected.value.some(
        (selectedItem) =>
          !value.find((availableItem) => availableItem.value === selectedItem),
      )
    ) {
      // That is, if there is some selected value that is no longer available
      selected.value = available.value
        .filter((availableItem) =>
          selected.value.some(
            (selectedItem) => selectedItem === availableItem.value,
          ),
        )
        .map((el) => el.value) as ID[]
    }
  },
  { deep: true },
)

onBeforeMount(() => {
  if (selected.value.length === 0 && props.value.length >= 2) {
    props.value.slice(0, 2).forEach((field) => selected.value.push(field.id))
  }
})
</script>
