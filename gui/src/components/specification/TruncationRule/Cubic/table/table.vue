<template>
  <table class="settings-table w-100 text-body-2">
    <tbody>
      <tr v-for="polygon in polygons" :key="polygon.id">
        <th scope="row" class="settings-table__narrow font-weight-regular">
          {{ levelName(polygon) }}
        </th>
        <td class="facies-column">
          <labeled-field
            :label="`Facies of polygon ${levelName(polygon)}`"
            hide-label
          >
            <template #default="{ fieldAttrs }">
              <background-facies-specification
                v-bind="fieldAttrs"
                :value="polygon"
                :rule="value"
              />
            </template>
          </labeled-field>
        </td>
        <!-- Always present, so the facies column keeps its width -->
        <td class="settings-table__numeric">
          <labeled-field
            v-if="hasMultipleFaciesSpecified"
            v-tooltip.bottom="PROBABILITY_FRACTION_HELP"
            :label="`Probability fraction of polygon ${levelName(polygon)}`"
            hide-label
            class="fraction-field ml-auto"
          >
            <template #default="{ fieldAttrs }">
              <polygon-fraction-field
                v-bind="fieldAttrs"
                :value="polygon"
                :rule="value"
              />
            </template>
          </labeled-field>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import BackgroundFaciesSpecification from '@/components/specification/Facies/background.vue'
import PolygonFractionField from '@/components/selection/PolygonFractionField.vue'
import { PROBABILITY_FRACTION_HELP } from '@/components/specification/TruncationRule/helpTexts'

import type { CubicPolygon } from '@/utils/domain'
import type Cubic from '@/utils/domain/truncationRule/cubic'
import { hasFaciesSpecifiedForMultiplePolygons } from '@/utils/queries'
import { computed } from 'vue'

const props = defineProps<{ value: Cubic }>()

const polygons = computed<CubicPolygon[]>(() => props.value.backgroundPolygons)
const hasMultipleFaciesSpecified = computed(() =>
  hasFaciesSpecifiedForMultiplePolygons(polygons.value),
)

function levelName(polygon: CubicPolygon): string {
  return polygon.level.filter((level) => level !== 0).join('.')
}
</script>

<style lang="scss" scoped>
.facies-column {
  width: var(--settings-field-width);
}

.fraction-field {
  width: 6.5rem;
}
</style>
