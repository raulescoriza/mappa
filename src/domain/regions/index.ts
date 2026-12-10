import type { Region } from '../types'
import { ankle } from './ankle'
import { elbow } from './elbow'
import { hip } from './hip'
import { knee } from './knee'
import { lumbar } from './lumbar'
import { neck } from './neck'
import { shoulder } from './shoulder'
import { wristHand } from './wristHand'

export const regions: readonly Region[] = [
  neck,
  shoulder,
  elbow,
  wristHand,
  lumbar,
  hip,
  knee,
  ankle,
]

export function isRegisteredRegion(id: string): boolean {
  return regions.some((entry) => entry.id === id)
}

export function getRegion(id: string): Region {
  const region = regions.find((entry) => entry.id === id)
  if (region === undefined) throw new Error(`Unknown region: "${id}"`)
  return region
}
