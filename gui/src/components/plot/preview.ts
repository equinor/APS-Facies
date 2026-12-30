import { useWindowSize } from '@vueuse/core'
import type { Coordinate3D } from '@/utils/domain/bases/interfaces'
import type { CrossSectionType } from '@/utils/domain/gaussianRandomField/crossSection'

// Window height not left for a plot: toolbar, column header, field name, color
// bar, and gaps
const RESERVED_HEIGHT = 240
const MIN_WIDTH = 100

// 1 (a square) when 'data' is empty
export function heightToWidth(data?: number[][] | null): number {
  const rows = data?.length ?? 0
  const columns = data?.[0]?.length ?? 0
  return rows > 0 && columns > 0 ? rows / columns : 1
}

// As the backend will simulate it, with K as half the longer of I and J
// (`_rescale_grid_size_for_preview` in APSGaussModel.py)
export function simulatedHeightToWidth(
  { x, y }: Coordinate3D,
  crossSection: CrossSectionType,
): number {
  if (!x || !y) return 1
  const k = Math.max(x, y) / 2
  if (crossSection === 'IK') return k / x
  if (crossSection === 'JK') return k / y
  return y / x
}

// The widest a preview plot can be, for it and a color bar to fit in the window
export function usePreviewPlotWidth(): (heightToWidth: number) => number {
  const { height } = useWindowSize()
  return (heightToWidth) =>
    Math.floor(
      Math.max(MIN_WIDTH, (height.value - RESERVED_HEIGHT) / heightToWidth),
    )
}
