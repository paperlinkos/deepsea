import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { collides } from './collisions'
import { useGameStore } from '../store/gameStore'

export type PredatorState = 'PATROL'|'INVESTIGATE'|'CHASE'|'ATTACK'|'SEARCH'|'RETURN'
const route=[new THREE.Vector3(7,-5,1),new THREE.Vector3(5,-6,-7),new THREE.Vector3(-5,-5,-7),new THREE.Vector3(-7,-4,1)]
export function Predator({ player, noise, onAttack, onState }: { player: THREE.Vector3, noise:number, onAttack:(damage:number)=>void, onState:(state:PredatorState)=>void }) {
  const ref=useRef<THREE.Group>(null!), state=useRef<PredatorState>('PATROL'), waypoint=useRef(0), lastSeen=useRef(new THREE.Vector3()), lastAttack=useRef(0), lostAt=useRef(0)
  const health=useGameStore(s=>s.predatorHealth),setPosition=useGameStore(s=>s.setPredatorPosition)
  useFrame(({clock},delta)=>{if(!ref.current)return;if(health<=0){ref.current.visible=false;return};const p=ref.current.position,dist=p.distanceTo(player), mid=p.clone().lerp(player,.5), visible=dist<9&&!collides(mid), heard=noise>.45&&dist<12
    let nextState=state.current;if(visible) {lastSeen.current.copy(player);nextState=dist<1.35?'ATTACK':'CHASE';lostAt.current=clock.elapsedTime}else if(heard)nextState='INVESTIGATE';else if((state.current==='CHASE'||state.current==='ATTACK')&&clock.elapsedTime-lostAt.current<5)nextState='SEARCH';else if(state.current!=='PATROL'&&state.current!=='RETURN')nextState='RETURN'
    if(nextState!==state.current){state.current=nextState;onState(nextState)}
    const target=state.current==='PATROL'?route[waypoint.current]:state.current==='INVESTIGATE'||state.current==='CHASE'?player:state.current==='SEARCH'?lastSeen.current:route[waypoint.current]
    const dir=target.clone().sub(p);if(dir.length()<1&&state.current==='PATROL'){waypoint.current=(waypoint.current+1)%route.length}else if(dir.length()>.1&&state.current!=='ATTACK'){dir.normalize();const step=p.clone().addScaledVector(dir,delta*(state.current==='CHASE'?3.4:1.65));if(!collides(step))p.copy(step);else p.x+=Math.sin(clock.elapsedTime)*delta*2;ref.current.rotation.y=Math.atan2(dir.x,dir.z)}
    if(state.current==='ATTACK'&&clock.elapsedTime-lastAttack.current>1.8){onAttack(13);lastAttack.current=clock.elapsedTime}
    ref.current.children[2].rotation.y=Math.sin(clock.elapsedTime*4)*.45;setPosition([p.x,p.y,p.z])
  })
  return <group ref={ref} position={[7,-5,1]}><mesh scale={[1.35,.52,.52]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color="#607c85" roughness={.8}/></mesh><mesh position={[0,.47,0]} rotation={[0,0,.2]}><coneGeometry args={[.38,.8,3]}/><meshStandardMaterial color="#46636d"/></mesh><mesh position={[0,0,1.25]} rotation={[0,Math.PI/2,0]}><coneGeometry args={[.52,1.1,3]}/><meshStandardMaterial color="#4d6c75"/></mesh><pointLight color="#76c9d0" intensity={.35} distance={3}/></group>
}
