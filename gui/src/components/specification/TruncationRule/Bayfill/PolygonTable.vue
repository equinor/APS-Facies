<template>
  <table class="settings-table w-100 text-body-2">
    <thead class="text-no-wrap">
      <tr>
        <th scope="col" class="settings-table__narrow">Polygon</th>
        <th scope="col">Facies</th>
        <th scope="col">Slant factor</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="polygon in polygons" :key="polygon.id">
        <th scope="row" class="settings-table__narrow font-weight-regular">
          {{ polygon.name }}
        </th>
        <td>
          <labeled-field :label="`Facies of ${polygon.name}`" hide-label>
            <template #default="{ fieldAttrs }">
              <facies-specification
                v-bind="fieldAttrs"
                :value="polygon"
                :rule="value"
                :disable="isFaciesUsed(polygon)"
                clearable
              />
            </template>
          </labeled-field>
        </td>
        <td class="settings-table__numeric">
          <div v-if="!!polygon.slantFactor" class="d-flex align-center ga-1">
            <fmu-updatable-toggle
              :model-value="polygon.slantFactor"
              :label="`Slant factor of ${polygon.name}`"
              @update:model-value="(factor) => updateFactor(polygon, factor)"
            />
            <labeled-field
              :label="`Slant factor of ${polygon.name}`"
              hide-label
              class="slant-factor flex-grow-1"
            >
              <template #default="{ fieldAttrs }">
                <fraction-field
                  v-bind="fieldAttrs"
                  :model-value="polygon.slantFactor"
                  variant="outlined"
                  @update:model-value="(factor) => updateFactor(polygon, factor)"
                />
              </template>
            </labeled-field>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import FractionField from '@/components/selection/FractionField.vue'
import FmuUpdatableToggle from '@/components/selection/FmuUpdatableToggle.vue'
import FaciesSpecification from '@/components/specification/Facies/index.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'

import type { Bayfill, BayfillPolygon, Facies } from '@/utils/domain'
import { computed } from 'vue'
import type { FmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'
import FmuUpdatableValue from '@/utils/domain/bases/fmuUpdatable'
import { requireSlantFactor } from '@/utils/domain/polygon/bayfill'

const props = defineProps<{ value: Bayfill }>()

const polygons = computed(() => props.value?.backgroundPolygons ?? [])

function isFaciesUsed(polygon: BayfillPolygon): (facies: Facies) => boolean {
  const otherPolygons = props.value.backgroundPolygons.filter(
    ({ name }): boolean => name !== polygon.name,
  )
  return (facies: Facies): boolean =>
    otherPolygons.filter((polygon) => facies === polygon.facies).length > 0
}

function updateFactor(
  item: BayfillPolygon,
  value: number | FmuUpdatable | null,
): void {
  if (requireSlantFactor(item.name)) {
    if (typeof value === 'number') {
      value = new FmuUpdatableValue(value)
    }
    item.slantFactor = value
  }
}
</script>

<style lang="scss" scoped>
// Room for the value, also next to the checkbox for FMU in a narrow window
.slant-factor {
  min-width: 3.5rem;
}
</style>
