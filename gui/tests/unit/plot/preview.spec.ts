import { describe, it, expect } from 'vite-plus/test'
import { simulatedHeightToWidth } from '@/components/plot/preview'

// Expected values are from the backend's simulated preview fields
describe('The proportions of a preview field before it is simulated', () => {
  it.each([
    [{ x: 40, y: 64, z: 20 }, 'IJ', 1.6],
    [{ x: 40, y: 64, z: 20 }, 'IK', 0.8],
    [{ x: 300, y: 150, z: 30 }, 'JK', 1],
    [{ x: 0, y: 0, z: 0 }, 'IJ', 1],
  ] as const)('Should match the backend for %o, %s', (size, section, ratio) => {
    expect(simulatedHeightToWidth(size, section)).toBeCloseTo(ratio)
  })
})
