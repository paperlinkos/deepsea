import * as THREE from 'three'
import { SWIM } from './config'

type Block = { center: [number, number, number], size: [number, number, number] }
// The open tower has only its back and side walls registered, preserving its front entry.
const blocks: Block[] = [
  { center: [-4, -4.4, -3], size: [4, 10, 4] },
  { center: [6, -3.8, 5], size: [3.8, 11, 3.8] },
  { center: [-1.03, -5, -4], size: [.44, 9, 4] },
  { center: [3.03, -5, -4], size: [.44, 9, 4] },
  { center: [1, -5, -2.22], size: [4.5, 9, .44] },
]

export function collides(position: THREE.Vector3) {
  return blocks.some(({ center, size }) => {
    const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...center), new THREE.Vector3(...size))
    box.expandByScalar(SWIM.playerRadius)
    return box.containsPoint(position)
  })
}

export function cameraClearDistance(target: THREE.Vector3, desired: THREE.Vector3, fallback: number) {
  const direction = desired.clone().sub(target); const ray = new THREE.Ray(target, direction.clone().normalize())
  let allowed = fallback
  blocks.forEach(({ center, size }) => {
    const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...center), new THREE.Vector3(...size)).expandByScalar(.35)
    const hit = ray.intersectBox(box, new THREE.Vector3())
    if (hit) { const distance = hit.distanceTo(target); if (distance > 1 && distance < allowed) allowed = Math.max(3.8, distance - .55) }
  })
  return allowed
}
