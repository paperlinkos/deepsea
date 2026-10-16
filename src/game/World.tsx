import { Float, Stars } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { CONTAINERS } from './scavenge'
import { Predator, type PredatorState } from './Predator'

const seabed = new THREE.Color('#0a3543')

function Building({ position, size, accessible = false, playerPosition }: { position: [number, number, number], size: [number, number, number], accessible?: boolean, playerPosition: THREE.Vector3 }) {
  const [x, y, z] = position; const [w, h, d] = size
  const wall = '#164e61', edge = '#347789'
  const group=useRef<THREE.Group>(null!), { camera }=useThree()
  useFrame(()=>{if(!group.current)return;const a=playerPosition,b=camera.position,ab=b.clone().sub(a),t=THREE.MathUtils.clamp(new THREE.Vector3(...position).sub(a).dot(ab)/ab.lengthSq(),0,1),closest=a.clone().addScaledVector(ab,t),blocked=closest.distanceTo(new THREE.Vector3(...position))<Math.max(w,d)*.6&&t>.08&&t<.94;group.current.traverse(o=>{if(o instanceof THREE.Mesh){const m=o.material as THREE.MeshStandardMaterial;m.transparent=true;m.opacity=blocked?.22:1;m.depthWrite=!blocked}})})
  return <group ref={group} position={position}>
    {accessible ? <>
      <mesh position={[-w / 2 + .22, 0, 0]}><boxGeometry args={[.44, h, d]} /><meshStandardMaterial color={wall} roughness={.8} /></mesh>
      <mesh position={[w / 2 - .22, 0, 0]}><boxGeometry args={[.44, h, d]} /><meshStandardMaterial color={wall} roughness={.8} /></mesh>
      <mesh position={[0, 0, d / 2 - .22]}><boxGeometry args={[w, h, .44]} /><meshStandardMaterial color={wall} roughness={.8} /></mesh>
      <mesh position={[0, h / 2 - .2, 0]}><boxGeometry args={[w, .4, d]} /><meshStandardMaterial color={wall} roughness={.8} /></mesh>
      <mesh position={[0, 0, -d / 2 + .02]}><planeGeometry args={[w - .8, h - .8]} /><meshStandardMaterial color="#215b69" emissive="#0d2732" side={THREE.DoubleSide} /></mesh>
    </> : <mesh><boxGeometry args={size} /><meshStandardMaterial color={wall} roughness={.85} /></mesh>}
    <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(w, h, d)]} /><lineBasicMaterial color={edge} transparent opacity={.55} /></lineSegments>
    <mesh position={[0, -h / 2 - .06, 0]}><boxGeometry args={[w + .25, .12, d + .25]} /><meshStandardMaterial color="#0b2732" /></mesh>
  </group>
}

export function Boat() {
  return <group position={[-7, .25, 5]} rotation={[0, -.35, 0]}>
    <mesh position={[0, -.15, 0]}><boxGeometry args={[3.1, .48, 1.35]} /><meshStandardMaterial color="#bf6b3f" roughness={.7} /></mesh>
    <mesh position={[0, .18, 0]}><boxGeometry args={[2.35, .25, .9]} /><meshStandardMaterial color="#e2b377" /></mesh>
    <mesh position={[.55, .67, 0]}><boxGeometry args={[.9, .75, .72]} /><meshStandardMaterial color="#d3dfd1" /></mesh>
    <mesh position={[-1.3, .55, 0]}><cylinderGeometry args={[.035,.035,1.5,8]} /><meshStandardMaterial color="#5b3929" /></mesh>
    <mesh position={[-1.29, 1.18, 0]} rotation={[0, 0, Math.PI / 2]}><planeGeometry args={[1.25, .86]} /><meshStandardMaterial color="#e7d8a5" side={THREE.DoubleSide} /></mesh>
  </group>
}

export function OxygenStation({ active, supply }: { active: boolean, supply: number }) {
  const glow = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => { if (glow.current) glow.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * .08) })
  return <group position={[5, -5.2, -3]}>
    <mesh position={[0, -1, 0]}><cylinderGeometry args={[.65, .9, 2.4, 8]} /><meshStandardMaterial color="#315d68" /></mesh>
    <mesh ref={glow} position={[0, .4, 0]}><sphereGeometry args={[.43, 16, 16]} /><meshStandardMaterial color={active ? '#4ef0d0' : '#273b44'} emissive={active ? '#169b91' : '#000000'} emissiveIntensity={2} /></mesh>
    <pointLight color="#38e7d0" intensity={active ? 5 : 0} distance={6} /><sprite position={[0,1.15,0]} scale={[1.7,.45,1]}><spriteMaterial color="#a8ffff" transparent opacity={active?.8:.15}/></sprite>
  </group>
}

export function Loot({ collected }: { collected: boolean }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => { if (ref.current && !collected) { ref.current.rotation.y += .02; ref.current.position.y = -5 + Math.sin(clock.elapsedTime * 2) * .12 } })
  if (collected) return null
  return <Float speed={2} rotationIntensity={.4} floatIntensity={.3}><group ref={ref} position={[1, -5, -4.35]}>
    <mesh><boxGeometry args={[.65, .48, .48]} /><meshStandardMaterial color="#d8a13a" emissive="#7a4b09" emissiveIntensity={.8} /></mesh>
    <pointLight color="#e5ae3e" intensity={3} distance={3} />
  </group></Float>
}

function Debris() {
  const points=useRef<THREE.Points>(null!); const data=useRef(Float32Array.from({length:420},(_,i)=>{const axis=i%3;return axis===1?Math.random()*12-9:Math.random()*34-17}))
  useFrame((_,delta)=>{if(!points.current)return;points.current.rotation.y+=delta*.012})
  return <points ref={points}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data.current,3]}/></bufferGeometry><pointsMaterial size={.045} color="#9bddd6" transparent opacity={.32} depthWrite={false}/></points>
}

export function World({ lootCollected, stationActive, stationSupply, searched, playerPosition, noise, onAttack, onPredatorState }: { lootCollected: boolean, stationActive: boolean, stationSupply:number, searched:string[], playerPosition: THREE.Vector3, noise:number, onAttack:(damage:number)=>void, onPredatorState:(state:PredatorState)=>void }) {
  const fog=useRef<THREE.Fog>(null!)
  useFrame(()=>{if(fog.current){const depth=Math.max(0,-playerPosition.y);fog.current.near=7-depth*.15;fog.current.far=Math.max(14,36-depth*1.7)}})
  return <>
    <color attach="background" args={['#061c28']} />
    <fog ref={fog} attach="fog" args={['#0c4051', 10, 38]} />
    <ambientLight intensity={1.1} color="#78bed0" />
    <directionalLight position={[-6, 12, 4]} intensity={2.4} color="#d5f5ed" />
    <pointLight position={[0, 2, 0]} intensity={1} color="#4d9bb4" distance={18} />
    <mesh position={[0, -9.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60, 14, 14]} /><meshStandardMaterial color={seabed} roughness={1} /></mesh>
    <gridHelper args={[50, 20, '#1a5060', '#103f4d']} position={[0, -9.42, 0]} />
    <mesh position={[0, .04, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60,60]} /><meshStandardMaterial color="#4fa4b7" transparent opacity={.22} side={THREE.DoubleSide} /></mesh>
    <Building position={[-4, -4.4, -3]} size={[4, 10, 4]} playerPosition={playerPosition} />
    <Building position={[1, -5, -4]} size={[4.5, 9, 4]} accessible playerPosition={playerPosition} />
    <Building position={[6, -3.8, 5]} size={[3.8, 11, 3.8]} playerPosition={playerPosition} />
    <Boat /> <OxygenStation active={stationActive} supply={stationSupply} /> <Loot collected={lootCollected} />
    {CONTAINERS.filter(c=>!searched.includes(c.id)).map((c,i)=><group key={c.id} position={c.position}><mesh><boxGeometry args={[.75,.55,.5]}/><meshStandardMaterial color={i===0?'#617a74':'#71604a'} roughness={.9}/></mesh><pointLight color="#d4a24a" intensity={.6} distance={2}/></group>)}
    <Predator player={playerPosition} noise={noise} onAttack={onAttack} onState={onPredatorState}/>
    <Debris /><Stars radius={28} depth={12} count={90} factor={2} saturation={0} fade speed={.35} />
  </>
}
