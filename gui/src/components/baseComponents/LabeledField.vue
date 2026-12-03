<template>
  <div :class="{ 'd-flex align-center ga-3': inline }">
    <slot name="prepend" />
    <v-label
      :id="labelId"
      :for="id"
      class="opacity-100 text-high-emphasis"
      :class="labelClass"
    >
      <slot name="label">{{ label }}</slot>
    </v-label>
    <v-defaults-provider :defaults="fieldDefaults">
      <div v-if="fixedWidth" class="fixed-width">
        <slot :field-attrs="fieldAttrs" />
      </div>
      <slot v-else :field-attrs="fieldAttrs" />
    </v-defaults-provider>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label?: string
    position?: 'top' | 'start'
    hideLabel?: boolean
    // Only for 'position="start"', the field shrinks if there is not enough room
    fixedWidth?: boolean
  }>(),
  { label: '', position: 'top', hideLabel: false, fixedWidth: false },
)

const id = useId()
const labelId = `${id}-label`
const inline = computed(() => props.position === 'start')
const labelClass = computed(() => {
  if (props.hideLabel) return 'd-sr-only'
  if (!inline.value) return 'mb-1'
  // Grows, so a fixed-width field is at the end, also with something prepended
  return props.fixedWidth ? 'flex-shrink-0 flex-grow-1' : 'flex-shrink-0'
})

// 'v-select' labels its input 'Open' / 'Close', for the menu it toggles, which
// would otherwise become the accessible name of the field. 'aria-labelledby'
// takes precedence over that, so the visible label is announced instead
const fieldAttrs = {
  id,
  'aria-labelledby': labelId,
}

// Once every component has been redesigned, this can be moved to 'defaults'
const redesignedField = {
  variant: 'outlined',
  rounded: 'lg',
  density: 'compact',
  hideDetails: 'auto',
}
const fieldDefaults = computed(() => {
  const field = inline.value
    ? { ...redesignedField, class: 'flex-grow-1' }
    : redesignedField
  return {
    VSelect: field,
    VCombobox: field,
    VAutocomplete: field,
    VTextField: field,
  }
})
</script>

<style lang="scss" scoped>
:deep(.v-field) {
  --v-input-control-height: 32px;
  --v-field-input-padding-top: 4px;
  --v-field-input-padding-bottom: 4px;
}

.fixed-width {
  flex-basis: var(--settings-field-width);
  min-width: 0;
}

// Vuetify pads these separately from the input, making the field taller
:deep(.v-text-field__prefix),
:deep(.v-text-field__suffix) {
  padding-top: var(--v-field-input-padding-top);
  padding-bottom: var(--v-field-input-padding-bottom);
}
</style>
