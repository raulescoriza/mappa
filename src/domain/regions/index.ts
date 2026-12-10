import type { Region } from '../types'
import { ankle } from './ankle'
import { elbow } from './elbow'
import { hip } from './hip'
import { knee } from './knee'
import { shoulder } from './shoulder'
import { wristHand } from './wristHand'

export const regions: readonly Region[] = [
  shoulder,
  elbow,
  wristHand,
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
