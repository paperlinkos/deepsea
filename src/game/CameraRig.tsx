import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { InputController } from './InputController'
import { cameraClearDistance } from './collisions'

export function CameraRig({ target, input }: { target: THREE.Vector3, input: InputController }) {
  const { camera } = useThree()
  useFrame((_, delta) => {
    const focus = target.clone().add(new THREE.Vector3(0,.5,0))
    const offset = new THREE.Vector3().setFromSphericalCoords(input.zoom, 1.02 - input.pitch, input.yaw)
    offset.setLength(cameraClearDistance(focus, focus.clone().add(offset), input.zoom))
    camera.position.lerp(focus.add(offset), 1 - Math.exp(-11 * delta))
    camera.lookAt(target.x, target.y + .35, target.z)
  })
  return null
}
