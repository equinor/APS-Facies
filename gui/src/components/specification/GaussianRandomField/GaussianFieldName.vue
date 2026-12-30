<template>
  <v-text-field
    v-model="fieldName"
    :error-messages="errors"
    variant="plain"
    placeholder="Name"
    class="field-name text-subtitle-2 font-weight-bold"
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

<style lang="scss" scoped>
// Reads as a title, but reveals that it can be edited when hovered or focused
.field-name :deep(.v-field) {
  --v-field-padding-start: 8px;
  --v-field-padding-end: 8px;
  // Vuetify sets the size of a field itself, ignoring 'text-subtitle-2'
  font-size: inherit;
  transition: background-color 0.2s;
}

.field-name:hover :deep(.v-field),
.field-name:focus-within :deep(.v-field) {
  background-color: rgba(var(--v-theme-on-surface), var(--v-hover-opacity));
}
</style>
