<!--
  A numeric field as a row of settings; its label, the toggle for making it
  updatable in FMU (when it can be), and the field itself.

  Anything else is passed on to the numeric field
-->
<template>
  <labeled-field :label="label" position="start" fixed-width>
    <template #prepend>
      <fmu-updatable-toggle
        :model-value="modelValue"
        :label="label"
        @update:model-value="update"
      />
    </template>
    <template #default="{ fieldAttrs }">
      <numeric-field
        v-bind="{ ...$attrs, ...fieldAttrs }"
        :model-value="modelValue"
        label=""
        variant="outlined"
        class="numeric-field"
        @update:model-value="update"
      />
    </template>
  </labeled-field>
</template>

<script setup lang="ts">
import type { MaybeFmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'

import LabeledField from '@/components/baseComponents/LabeledField.vue'
import FmuUpdatableToggle from '@/components/selection/FmuUpdatableToggle.vue'
import NumericField from '@/components/selection/NumericField.vue'

defineOptions({ inheritAttrs: false })

defineProps<{
  modelValue: MaybeFmuUpdatable | null
  label: string
}>()
const emit = defineEmits<{
  (event: 'update:model-value', value: MaybeFmuUpdatable): void
}>()

function update(value: MaybeFmuUpdatable): void {
  emit('update:model-value', value)
}
</script>
