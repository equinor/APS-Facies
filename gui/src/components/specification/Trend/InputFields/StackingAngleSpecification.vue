<template>
  <div class="d-flex flex-column ga-2">
    <stacking-angle
      :value="value"
      @update:error="(e: boolean) => (invalid.angle = e)"
    />
    <labeled-field label="Stacking direction" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <item-selection
          v-bind="fieldAttrs"
          v-model="stackingDirection"
          :items="availableStackingDirection"
          :constraints="{ required: true }"
          @update:error="(e: boolean) => (invalid.type = e)"
        />
      </template>
    </labeled-field>
  </div>
</template>

<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import type { StackingDirectionType } from '@/utils/domain/gaussianRandomField/trend'

import StackingAngle from './StackingAngle.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import ItemSelection from '@/components/selection/dropdown/ItemSelection.vue'
import { ref, computed, onBeforeUnmount, watch } from 'vue'
import { useConstantsOptionsStackingStore } from '@/stores/constants/options'

interface Invalid {
  angle: boolean
  type: boolean
}

const props = defineProps<{ value: GaussianRandomField }>()
const emit = defineEmits<{
  (event: 'update:error', error: boolean): void
}>()

const invalid = ref<Invalid>({
  angle: false,
  type: false,
})

const availableStackingDirection = computed(
  () => useConstantsOptionsStackingStore().available,
)

const stackingDirection = computed({
  get: () => props.value.trend.stackingDirection,
  set: (value: StackingDirectionType) =>
    (props.value.trend.stackingDirection = value),
})

watch(
  invalid,
  ({ angle, type }: Invalid) => emit('update:error', angle || type),
  { deep: true },
)

// A field that is hidden while invalid must not keep its parent invalid
onBeforeUnmount(() => emit('update:error', false))
</script>
