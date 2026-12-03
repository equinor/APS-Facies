<!-- Hidden unless FMU updates are enabled, and the value can be made updatable -->
<template>
  <v-checkbox-btn
    v-if="shown"
    v-tooltip.bottom="'Toggle whether this should be updatable in FMU'"
    :model-value="updatable"
    :disabled="disabled"
    :aria-label="`Make ${label} updatable in FMU`"
    density="compact"
    class="flex-grow-0"
    @update:model-value="toggle"
  />
</template>

<script setup lang="ts">
import type { MaybeFmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'
import FmuUpdatableValue, {
  isFmuUpdatableValue,
} from '@/utils/domain/bases/fmuUpdatable'
import { computed } from 'vue'
import { useFmuOptionStore } from '@/stores/fmu/options'

const props = withDefaults(
  defineProps<{
    modelValue: MaybeFmuUpdatable | null
    label: string
    disabled?: boolean
  }>(),
  { disabled: false },
)
const emit = defineEmits<{
  (event: 'update:model-value', value: FmuUpdatableValue): void
}>()

const fmuOptionStore = useFmuOptionStore()

const shown = computed(
  () => fmuOptionStore.fmuUpdatable && isFmuUpdatableValue(props.modelValue),
)
const updatable = computed(
  () => isFmuUpdatableValue(props.modelValue) && props.modelValue.updatable,
)

function toggle(checked: boolean): void {
  if (!isFmuUpdatableValue(props.modelValue)) return
  emit(
    'update:model-value',
    new FmuUpdatableValue(props.modelValue.value, checked),
  )
}
</script>
