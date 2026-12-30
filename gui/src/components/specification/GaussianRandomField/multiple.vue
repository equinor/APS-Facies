<template>
  <div class="d-flex flex-column ga-3 px-2 pb-2">
    <cross-section />
    <action-button block @click="addField">Add Gaussian field</action-button>
    <field-card
      v-for="field in fields"
      :key="field.id"
      :value="field"
      @remove="deleteField(field)"
    />
    <confirmation-dialog ref="deleteDialog" />
  </div>
</template>

<script setup lang="ts">
import ActionButton from '@/components/baseComponents/ActionButton.vue'
import ConfirmationDialog from '@/components/specification/GaussianRandomField/ConfirmationDialog.vue'
import CrossSection from '@/components/specification/GaussianRandomField/CrossSection.vue'
import FieldCard from '@/components/specification/GaussianRandomField/FieldCard.vue'

import type { GaussianRandomField as Field } from '@/utils/domain'
import { computed, ref } from 'vue'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'

const fieldStore = useGaussianRandomFieldStore()

const deleteDialog = ref<InstanceType<typeof ConfirmationDialog> | null>(null)

const fields = computed<Field[]>(() => fieldStore.selected)

function addField(): void {
  fieldStore.addEmptyField()
}

async function deleteField(field: Field): Promise<void> {
  const confirmed = await deleteDialog.value?.open(
    'Are you sure?',
    `This will delete the Gaussian random field '${field.name}'`,
  )
  if (confirmed) fieldStore.remove(field)
}
</script>
