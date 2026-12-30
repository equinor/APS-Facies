<template>
  <div class="d-flex flex-column ga-2">
    <labeled-field label="Origin type" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <v-select
          v-bind="fieldAttrs"
          v-model="originType"
          :items="availableOriginTypes"
        />
      </template>
    </labeled-field>
    <origin-x
      :value="value"
      :origin-type="originType"
      coordinate-axis="x"
      @update:error="(e: boolean) => (invalid.x = e)"
    />
    <origin-y
      :value="value"
      :origin-type="originType"
      coordinate-axis="y"
      @update:error="(e: boolean) => (invalid.y = e)"
    />
    <origin-z
      v-if="!isEllipticCone"
      :value="value"
      :origin-type="originType"
      coordinate-axis="z"
      @update:error="(e: boolean) => (invalid.z = e)"
    />
  </div>
</template>

<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import type { OriginType } from '@/utils/domain/gaussianRandomField/trend'
import OriginCoordinate from './Coordinate.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import { ref, computed, onBeforeUnmount, watch } from 'vue'
import { useConstantsOptionsOriginStore } from '@/stores/constants/options'

const OriginX = OriginCoordinate
const OriginY = OriginCoordinate
const OriginZ = OriginCoordinate

interface Invalid {
  x: boolean
  y: boolean
  z: boolean
}

const props = defineProps<{ value: GaussianRandomField }>()
const emit = defineEmits<{
  (event: 'update:error', error: boolean): void
}>()

const invalid = ref<Invalid>({
  x: false,
  y: false,
  z: false,
})

const availableOriginTypes = computed(
  () => useConstantsOptionsOriginStore().available,
)
const isEllipticCone = computed(() => props.value.trend.type === 'ELLIPTIC_CONE')
const originType = computed({
  get: () => props.value.trend.origin.type,
  set: (value: OriginType) => (props.value.trend.origin.type = value),
})

watch(
  invalid,
  ({ x, y, z }: Invalid) =>
    emit('update:error', x || y || (!isEllipticCone.value && z)),
  { deep: true },
)

// A field that is hidden while invalid must not keep its parent invalid
onBeforeUnmount(() => emit('update:error', false))
</script>
