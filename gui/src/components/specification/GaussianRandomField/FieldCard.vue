<template>
  <v-card variant="outlined" rounded="lg" class="field-card">
    <div class="d-flex align-center px-1 pt-1">
      <labeled-field label="Name" hide-label class="flex-grow-1">
        <template #default="{ fieldAttrs }">
          <gaussian-field-name v-bind="fieldAttrs" :value="value" />
        </template>
      </labeled-field>
      <v-btn
        icon="$remove"
        variant="text"
        size="small"
        density="comfortable"
        :aria-label="`Remove ${value.name}`"
        @click="emit('remove')"
      />
    </div>
    <gaussian-random-field :value="value" />
  </v-card>
</template>

<script setup lang="ts">
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import GaussianFieldName from './GaussianFieldName.vue'
import GaussianRandomField from './index.vue'

import type { GaussianRandomField as Field } from '@/utils/domain'

defineProps<{ value: Field }>()
const emit = defineEmits<{
  (event: 'remove'): void
}>()
</script>

<style lang="scss" scoped>
.field-card {
  border-color: rgba(var(--v-border-color), 0.22);
}
</style>
