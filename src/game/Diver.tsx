import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useGameStore } from '../store/gameStore'
import { OXYGEN, SWIM } from './config'
import { collides } from './collisions'
import { InputController } from './InputController'
import { CONTAINERS, rollLoot } from './scavenge'


function Bubbles() {
  const points = useRef<THREE.Points>(null!)
  const positions = useRef(Float32Array.from({ length: 42 }, (_, i) => (i % 3 === 1 ? Math.random() * 1.6 : (Math.random() - .5) * .6)))
  useFrame((_, delta) => { if (!points.current) return; const a=points.current.geometry.attributes.position as THREE.BufferAttribute; for(let i=0;i<a.count;i++){let y=a.getY(i)+delta*(.5+(i%4)*.08);if(y>1.8)y=-.25;a.setY(i,y)}a.needsUpdate=true })
  return <points ref={points} position={[0,.05,-.1]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions.current,3]} /></bufferGeometry><pointsMaterial size={.045} color="#b9f9ff" transparent opacity={.65} depthWrite={false} /></points>
}

export function Diver({ onPosition, input: controller }: { onPosition: (p: THREE.Vector3) => void, input: InputController }) {
  const ref=useRef<THREE.Group>(null!), velocity=useRef(new THREE.Vector3()), interactHeld=useRef(false), search=useRef<{id:string,start:number}|null>(null)
  const { camera }=useThree(); const oxygen=useGameStore(s=>s.oxygen), setOxygen=useGameStore(s=>s.setOxygen), setDepth=useGameStore(s=>s.setDepth)
  const collectLoot=useGameStore(s=>s.collectLoot), addItem=useGameStore(s=>s.addItem), refillStation=useGameStore(s=>s.refillStation), setNoise=useGameStore(s=>s.setNoise), loot=useGameStore(s=>s.loot), items=useGameStore(s=>s.items), searched=useGameStore(s=>s.searched), stationSupply=useGameStore(s=>s.stationSupply), status=useGameStore(s=>s.status), setStatus=useGameStore(s=>s.setStatus)
  useFrame(({clock},delta)=>{
    if(!ref.current||status!=='diving')return
    const p=ref.current.position, forward=new THREE.Vector3(); camera.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize(),movement=new THREE.Vector3()
    if(controller.isDown('KeyW'))movement.add(forward);if(controller.isDown('KeyS'))movement.sub(forward);if(controller.isDown('KeyD'))movement.add(right);if(controller.isDown('KeyA'))movement.sub(right);if(controller.isDown('Space'))movement.y+=1;if(controller.isDown('ControlLeft','ControlRight'))movement.y-=1
    const active=movement.lengthSq()>0, sprint=controller.isDown('ShiftLeft','ShiftRight'), aiming=controller.isMouseDown(2), carriedWeight=items.reduce((total,item)=>total+item.weight,0), loadPenalty=Math.max(.62,1-carriedWeight*.045);if(active)movement.normalize();velocity.current.lerp(movement.multiplyScalar((loot?SWIM.loadedMaxSpeed:SWIM.maxSpeed)*loadPenalty*(sprint?1.35:1)*(aiming?.7:1)),1-Math.exp(-(active?SWIM.acceleration:SWIM.drag)*delta))
    const next=p.clone().addScaledVector(velocity.current,delta);next.x=THREE.MathUtils.clamp(next.x,-14,14);next.z=THREE.MathUtils.clamp(next.z,-14,14);next.y=THREE.MathUtils.clamp(next.y,-9,1);if(!collides(next))p.copy(next);else velocity.current.multiplyScalar(.15)
    if(velocity.current.lengthSq()>.03)ref.current.rotation.y=THREE.MathUtils.lerp(ref.current.rotation.y,Math.atan2(velocity.current.x,velocity.current.z),.12);ref.current.rotation.z=Math.sin(clock.elapsedTime*1.7)*.055;ref.current.rotation.x=Math.cos(clock.elapsedTime*1.3)*.035
    const atSurface=p.y>OXYGEN.surfaceY,atStation=p.distanceTo(new THREE.Vector3(5,-5.2,-3))<1.8,atLoot=p.distanceTo(new THREE.Vector3(1,-5,-4.35))<1.5,atBoat=p.distanceTo(new THREE.Vector3(-7,.25,5))<2.5,speedFactor=THREE.MathUtils.clamp(velocity.current.length()/SWIM.maxSpeed,0,1), nearby=CONTAINERS.find(c=>p.distanceTo(c.position)<1.45)
    const nextOxygen=THREE.MathUtils.clamp(oxygen+(atSurface?OXYGEN.refillPerSecond:-OXYGEN.submergedDrainPerSecond*(1+speedFactor*(OXYGEN.sprintDrainMultiplier-1))*(sprint?1.25:1))*delta,0,100);setOxygen(nextOxygen);setDepth(Math.max(0,-p.y));if(nextOxygen<=0)setStatus('drowned')
    setNoise(sprint&&active?1:active?.18:0)
    const interacting=controller.isDown('KeyE');if(interacting&&atStation&&stationSupply>0){refillStation(18*delta);setNoise(.65)}
    if(interacting&&nearby&&!searched.includes(nearby.id)){if(!search.current||search.current.id!==nearby.id)search.current={id:nearby.id,start:clock.elapsedTime};if(clock.elapsedTime-search.current.start>2){addItem(rollLoot(),nearby.id);search.current=null;setNoise(.75)}}else if(!interacting||!nearby)search.current=null
    if(interacting&&!interactHeld.current){if(atLoot&&loot===0)collectLoot();if(atBoat&&loot>0)setStatus('extracted')}interactHeld.current=interacting;onPosition(p)
  })
  return <group ref={ref} position={[-7,.55,4]}><mesh><capsuleGeometry args={[.27,.72,6,12]}/><meshStandardMaterial color="#e96d4d"/></mesh><mesh position={[0,.36,.08]}><sphereGeometry args={[.29,16,16]}/><meshStandardMaterial color="#b7e1e5" metalness={.3} roughness={.25}/></mesh><mesh position={[0,0,-.24]}><boxGeometry args={[.45,.5,.18]}/><meshStandardMaterial color="#283b4b"/></mesh><Bubbles/><pointLight position={[0,.3,.4]} color="#7cecff" intensity={1.4} distance={4}/></group>
}
