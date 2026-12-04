<template>
  <v-select
    :model-value="props.modelValue"
    :items="items"
    :label="label"
    :error-messages="errors"
    variant="underlined"
    @blur="v.$touch()"
    @update:model-value="(e: T) => $emit('update:model-value', e)"
  />
</template>

<script setup lang="ts" generic="T">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { requiredIf } from '@vuelidate/validators'
import { useInvalidation } from '@/utils/invalidation'

type Props = {
  modelValue: T
  items: T[]
  constraints: { required: boolean }
  label?: string
}
const props = withDefaults(defineProps<Props>(), { label: '' })

const emit = defineEmits<{
  (event: 'update:model-value', value: T): void
  (event: 'update:error', error: boolean): void
}>()

const vuelidateRules = computed(() => ({
  modelValue: {
    required: requiredIf(props.constraints.required),
    legalChoice: (value: T) => props.items.includes(value),
  },
}))
const v = useVuelidate(vuelidateRules, props)
useInvalidation(v)

const errorMessages: Record<string, string> = {
  required: 'Is required',
  legalChoice: 'Illegal choice',
}
// '$errors' is empty until the field has been touched
const errors = computed<string[]>(() =>
  v.value.$errors.map(
    (error) => errorMessages[error.$validator] ?? (error.$message as string),
  ),
)

watch(v, () => {
  emit('update:error', v.value.$invalid)
})

// A field that is hidden while invalid must not keep its parent invalid
onBeforeUnmount(() => emit('update:error', false))
</script>
