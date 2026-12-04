<template>
  <v-row
    class="fill-height"
    align="center"
    justify="center"
    no-gutters
    :class="_class"
  >
    <v-col :cols="12 - (isFmuUpdatable ? checkboxSize + 1 : 0)" :class="_class">
      <v-text-field
        v-bind="$attrs"
        :class="_class"
        :model-value="fieldValue"
        :error-messages="errors"
        :label="label"
        :suffix="_unit"
        :disabled="disabled"
        :readonly="readonly"
        :hint="hint"
        :persistent-hint="persistentHint"
        :append-icon="appendIcon"
        :variant="variant"
        @update:model-value="
          (e: Exclude<InternalValue, null>) => {
            v.fieldValue.$touch()
            updateValue(e)
          }
        "
        @keydown.up="increase"
        @keydown.down="decrease"
        @click:append="(e: MouseEvent) => emit('click:append', e)"
        @blur="v.fieldValue.$touch"
      />
    </v-col>
    <v-col v-if="isFmuUpdatable" v-bind="binding">
      <v-checkbox
        v-model="updatable"
        v-tooltip.bottom="'Toggle whether this should be updatable in FMU'"
        :class="_class"
        :disabled="disabled"
        persistent-hint
      />
    </v-col>
  </v-row>
</template>

<script setup lang="ts" generic="T extends number = number">
import type { BigNumber } from 'mathjs'
import { isNumber } from 'lodash'

import math from '@/plugins/mathjs'

import type { MinMax } from '@/api/types'
import type { Optional } from '@/utils/typing'
import { notEmpty, isEmpty } from '@/utils'
import { hasOwnProperty } from '@/utils/helpers'

import type { FmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'
import FmuUpdatableValue from '@/utils/domain/bases/fmuUpdatable'
import { computed, ref, watch, onBeforeUnmount, onMounted } from 'vue'
import type { ValidationRule } from '@vuelidate/core'
import useVuelidate from '@vuelidate/core'
import { VTextField } from 'vuetify/lib/components/index.js'
import {
  useConstantsRangesAzimuthStore,
  useConstantsRangesDepositionalAzimuthStore,
  useConstantsRangesDipStore,
  useConstantsRangesMigrationStore,
  useConstantsRangesPowerStore,
  useConstantsRangesStackingStore,
} from '@/stores/constants/ranges'
import { useFmuOptionStore } from '@/stores/fmu/options'
import { between, numeric, requiredUnless } from '@vuelidate/validators'
import { useInvalidation } from '@/utils/invalidation'

interface AdditionalRule {
  name: string
  check: (value: number) => boolean
  error: string
}

type InternalValue = BigNumber | number | string | null

defineOptions({ inheritAttrs: false })

type Props = {
  modelValue: FmuUpdatable<T> | number | null
  label: string
  variant?: VTextField['variant']
  valueType?: string
  unit?: string
  hint?: string
  appendIcon?: string
  persistentHint?: boolean
  optional?: boolean
  discrete?: boolean
  disabled?: boolean
  fmuUpdatable?: boolean
  allowNegative?: boolean
  strictlyGreater?: boolean
  strictlySmaller?: boolean
  useModulus?: boolean
  dense?: boolean
  enforceRanges?: boolean
  ignoreErrors?: boolean
  readonly?: boolean
  ranges?: Optional<MinMax>
  additionalRules?: AdditionalRule[]
  arrowStep?: number
}
const props = withDefaults(defineProps<Props>(), {
  variant: 'underlined',
  valueType: '',
  unit: '',
  hint: '',
  appendIcon: '',
  persistentHint: false,
  optional: false,
  discrete: false,
  disabled: false,
  fmuUpdatable: false,
  allowNegative: false,
  strictlyGreater: false,
  strictlySmaller: false,
  useModulus: false,
  dense: false,
  enforceRanges: false,
  ignoreErrors: false,
  readonly: false,
  ranges: null,
  additionalRules: () => [],
  arrowStep: 1,
})
const emit = defineEmits<{
  (event: 'update:model-value', value: FmuUpdatableValue<T> | number): void
  (event: 'update:error', error: boolean): void
  (event: 'click:append', value: MouseEvent): void
}>()

const fieldValue = ref<InternalValue>(null)

const constants = computed<MinMax>(() => {
  if (notEmpty(props.ranges)) return props.ranges

  switch (props.valueType) {
    case 'azimuth':
      return useConstantsRangesAzimuthStore().minMax
    case 'dip':
      return useConstantsRangesDipStore().minMax
    case 'power':
      return useConstantsRangesPowerStore().minMax
    case 'depositionalAzimuth':
      return useConstantsRangesDepositionalAzimuthStore().minMax
    case 'stacking':
      return useConstantsRangesStackingStore().minMax
    case 'migration':
      return useConstantsRangesMigrationStore().minMax
    default:
      return { max: Infinity, min: props.allowNegative ? -Infinity : 0 }
  }
})
const max = computed(() => constants.value.max)
const min = computed(() => constants.value.min)

const validators = computed(() => {
  const fieldValue: Record<string, ValidationRule> = {
    required: requiredUnless(props.optional),
    between: between(min, max),
    discrete: props.discrete ? numeric : () => true,
    strictlyGreater: props.strictlyGreater
      ? (value: number) => value > min.value
      : () => true,
    strictlySmaller: props.strictlySmaller
      ? (value: number) => value < max.value
      : () => true,
  }
  props.additionalRules.forEach((rule: AdditionalRule) => {
    fieldValue[rule.name] = (value: number) => rule.check(value)
  })

  return { fieldValue }
})

const v = useVuelidate(validators, { fieldValue })
useInvalidation(v)

const updatable = computed({
  get: () => {
    const defaultValue = false
    return isEmpty(props.modelValue)
      ? defaultValue
      : props.modelValue instanceof FmuUpdatableValue
        ? props.modelValue.updatable
        : defaultValue
  },
  set: (value: boolean) => emitChange(value),
})

const _unit = computed(() => {
  if (!props.unit) return ''
  if (props.discrete) {
    return props.modelValue === 1 ? props.unit : `${props.unit}s`
  } else {
    return props.unit
  }
})

const _class = computed(() => (props.dense ? ['dense'] : []))

const fmuOptionStore = useFmuOptionStore()
const isFmuUpdatable = computed(
  () =>
    props.fmuUpdatable &&
    fmuOptionStore.fmuUpdatable &&
    (props.modelValue instanceof FmuUpdatableValue ||
      (props.modelValue !== null &&
        hasOwnProperty(props.modelValue, 'updatable'))),
)

const errors = computed<string[]>(() => {
  if (!v.value.fieldValue || props.ignoreErrors) return []
  if (!v.value.fieldValue.$dirty) return []
  return v.value.fieldValue.$errors.map((error) => {
    switch (error.$validator) {
      case 'required':
        return 'Is required'
      case 'discrete':
        return 'Must be a whole number'
      case 'between':
        return max.value === Infinity
          ? `Must be greater than ${min.value}`
          : min.value === -Infinity
            ? `Must be smaller than ${max.value}`
            : `Must be between [${min.value}, ${max.value}]`
      case 'strictlyGreater':
        return `Must be strictly greater than ${min.value}`
      case 'strictlySmaller':
        return `Must be strictly smaller than ${max.value}`
      default:
        return error.$message as string
    }
  })
})

const checkboxSize = computed(() =>
  ['X', 'Y', 'Z'].includes(props.label) ? 2 : 1,
)

const binding = computed(() => ({ cols: checkboxSize.value.toString(10) }))

watch(props, ({ modelValue }: Props) => {
  if (hasChanged(modelValue)) {
    fieldValue.value = getValue(modelValue)
  }
})
onMounted(() => {
  fieldValue.value = getValue(props.modelValue)
})

function hasChanged(
  value: T | BigNumber | FmuUpdatable<T> | number | null,
): boolean {
  // Helper method to deal with letting the '.' appear in the textfield
  // Returns this.fieldValue != value, in the proper types
  try {
    return math.unequal(
      math.bignumber(fieldValue.value as InternalValue),
      getValue(value) ?? 0,
    ) as boolean
  } catch {
    return false
  }
}

function emitChange(value: BigNumber | boolean | null): void {
  let payload: FmuUpdatableValue | number
  if (props.fmuUpdatable || hasOwnProperty(props.modelValue, 'value')) {
    payload =
      typeof value === 'boolean'
        ? new FmuUpdatableValue(Number(fieldValue.value), value)
        : new FmuUpdatableValue(Number(value), updatable.value)
  } else {
    payload = Number(value)
  }

  v.value.fieldValue?.$touch()

  emit('update:model-value', payload)
}

function updateValue(event: Exclude<InternalValue, null> | InputEvent): void {
  let value: BigNumber | number | string | null

  if (event instanceof InputEvent) {
    value = (event.target as HTMLInputElement).value
  } else {
    value = event
  }

  if (typeof value === 'string') {
    value = value.replace(',', '.')
    value = value.replace(/[^\d.+-]*/g, '')
    if (/^[+-].*$/.test(value))
      value = value[0] + value.slice(1).replace(/[+-]/g, '')
    if (value.length >= 1) {
      if (value[0] === '+') value = value.slice(1)
      if (value[0] === '.') value = '0' + value
    }
  }

  let numericValue: BigNumber | null = null
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value.toString())) {
    numericValue = getValue(value)
  } else if (value === '') {
    value = null
    numericValue = null
  } else if (value === '-') {
    value = '-'
  } else if (value === '+') {
    value = ''
  } else {
    numericValue = math.bignumber(
      (props.modelValue instanceof FmuUpdatableValue
        ? props.modelValue.value
        : props.modelValue) as number,
    )
  }
  if (/^[+-]?\d+\.0*$/.test((value || '').toString())) {
    fieldValue.value = value
  } else if (/^[+-]?\d+\.\d+0+$/.test((value || '').toString())) {
    fieldValue.value = (numericValue || 0).toFixed(
      (value || '').toString().split('.')[1]!.length,
    )
  } else if (/^[+-]$/.test((value || '').toString())) {
    fieldValue.value = value
    numericValue = null
  } else {
    fieldValue.value = numericValue
  }
  // An emptied, required field keeps its value, rather than becoming 0
  if (numericValue === null && !props.optional) return
  emitChange(numericValue)
}

function getValue(
  value: FmuUpdatableValue<T> | FmuUpdatable<T> | InternalValue,
): BigNumber | null {
  if (value === null) return null
  if (isEmpty(value) && !isNumber(value)) return null
  if (
    value instanceof FmuUpdatableValue ||
    (typeof value === 'object' && 'value' in value)
  )
    value = value.value
  if (value === '-') value = 0
  if (typeof value === 'string') {
    value = math.bignumber(value)
  }
  if (props.useModulus) {
    if (math.larger(value, max.value)) value = min.value
    else if (math.smaller(value, min.value)) value = max.value
  }
  if (props.enforceRanges) {
    if (math.smaller(value, min.value)) value = min.value
    if (math.larger(value, max.value)) value = max.value
  }
  return math.bignumber(value)
}

function increase(): void {
  if (props.readonly) return
  updateValue(
    math.add(
      math.bignumber(fieldValue.value as InternalValue),
      math.bignumber(props.arrowStep),
    ) as BigNumber,
  )
}

function decrease(): void {
  if (props.readonly) return
  updateValue(
    math.subtract(
      math.bignumber(fieldValue.value as InternalValue),
      math.bignumber(props.arrowStep),
    ) as BigNumber,
  )
}

watch(props, (value: Props) => {
  if (!value.ignoreErrors) v.value.$touch()
})

watch(errors, () => {
  emit('update:error', errors.value.length > 0)
})

// A field that is hidden while invalid must not keep its parent invalid
onBeforeUnmount(() => emit('update:error', false))
</script>
