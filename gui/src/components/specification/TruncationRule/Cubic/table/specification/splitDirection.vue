<template>
  <labeled-field label="Split direction" position="start" fixed-width>
    <template #default="{ fieldAttrs }">
      <v-select
        v-bind="fieldAttrs"
        v-model="splitDirection"
        :items="directions"
      />
    </template>
  </labeled-field>
</template>

<script setup lang="ts">
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import { type Cubic, Direction } from '@/utils/domain'
import { computed } from 'vue'
import type { OrientationString } from '@/utils/domain/truncationRule/cubic/direction'
import type { ListItem } from '@/utils/typing'

const props = defineProps<{ value: Cubic }>()

const directions: ListItem<OrientationString>[] = [
  { title: 'Vertical', value: 'V' },
  { title: 'Horizontal', value: 'H' },
]

const splitDirection = computed<OrientationString>({
  get: () => props.value.direction.specification,
  set: (value: OrientationString) =>
    (props.value.direction = new Direction(value)),
})
</script>
