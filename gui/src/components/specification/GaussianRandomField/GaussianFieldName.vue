<template>
  <v-text-field
    v-model="fieldName"
    :error-messages="errors"
    variant="underlined"
    @click.stop
    @update:model-value="v.fieldName.$touch()"
    @blur="v.fieldName.$touch()"
  />
</template>
<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import type { Optional } from '@/utils/typing'
import { ref, computed, watch, onMounted } from 'vue'
import useVuelidate from '@vuelidate/core'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'
import { required } from '@vuelidate/validators'
import { useInvalidation } from '@/utils/invalidation'

type Props = { value: GaussianRandomField }
const props = defineProps<Props>()
const fieldStore = useGaussianRandomFieldStore()

const fieldName = ref<Optional<string>>(null)

const fields = computed<GaussianRandomField[]>(() => fieldStore.selected)
const name = computed(() => props.value.name)

const validators = {
  fieldName: {
    required,
    isUnique: (value: Optional<string>) => {
      const current = props.value.id
      return !fields.value.some(
        ({ name, id }: GaussianRandomField) => name === value && id !== current,
      )
    },
  },
}
const v = useVuelidate(validators, { fieldName })
useInvalidation(v)

const errorMessages: Record<string, string> = {
  required: 'Is required',
  isUnique: 'Must be unique',
}
// '$errors' is empty until the field has been touched
const errors = computed<string[]>(() =>
  v.value.fieldName.$errors.map(
    (error) => errorMessages[error.$validator] ?? (error.$message as string),
  ),
)

watch(fieldName, (value: Optional<string>) => {
  if (value && v.value.fieldName && !v.value.fieldName.$invalid) {
    props.value.name = value
  }
})

onMounted(() => {
  fieldName.value = name.value
})
</script>
