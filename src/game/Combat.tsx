import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { InputController } from './InputController'
import { useGameStore } from '../store/gameStore'

type Spear={id:number,pos:THREE.Vector3,vel:THREE.Vector3,life:number}
export function Combat({ player, input }: {player:THREE.Vector3,input:InputController}) {
  const {camera}=useThree(); const [spears,setSpears]=useState<Spear[]>([]); const last=useRef(0),id=useRef(0),keyHeld=useRef(false)
  const equipped=useGameStore(s=>s.equipped),equip=useGameStore(s=>s.equip),ammo=useGameStore(s=>s.spearAmmo),spend=useGameStore(s=>s.spendSpear),reload=useGameStore(s=>s.reload),hurt=useGameStore(s=>s.hurtPredator),predator=useGameStore(s=>s.predatorPosition),setNoise=useGameStore(s=>s.setNoise)
  useFrame(({clock},delta)=>{const now=clock.elapsedTime, wheel=input.consumeWheelSteps();if(wheel) equip(((equipped+wheel+3)%3) as 0|1|2);const selected=input.isDown('Digit1')?0:input.isDown('Digit2')?1:input.isDown('Digit3')?2:null;if(selected!==null)equip(selected as 0|1|2)
    if(input.isDown('KeyR')&&!keyHeld.current){reload();keyHeld.current=true}if(!input.isDown('KeyR'))keyHeld.current=false
    if(input.isMouseDown(0)&&now-last.current>(equipped===0?.45:equipped===1?.8:1.1)){last.current=now;const target=new THREE.Vector3(...predator),to=target.clone().sub(player),direction=new THREE.Vector3();camera.getWorldDirection(direction);const inSight=to.length()< (equipped===0?2.1:13) && direction.dot(to.normalize())>.55
      if(equipped===0){if(inSight)hurt(18);setNoise(.75)}else if(equipped===1&&ammo>0){spend();setNoise(.95);const velocity=direction.multiplyScalar(16);setSpears(s=>[...s,{id:id.current++,pos:player.clone().add(new THREE.Vector3(0,.25,0)),vel:velocity,life:0}]);if(inSight)hurt(34)}else if(equipped===2){setNoise(1);setSpears(s=>[...s,{id:id.current++,pos:player.clone(),vel:direction.multiplyScalar(5),life:0}])}
    }
    setSpears(s=>s.map(x=>({...x,pos:x.pos.clone().addScaledVector(x.vel,delta),vel:x.vel.clone().multiplyScalar(1-delta*.55),life:x.life+delta})).filter(x=>x.life<5))
  })
  return <>{spears.map(s=><mesh key={s.id} position={s.pos} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.035,.035,.8,6]}/><meshStandardMaterial color="#d6d0bb" emissive="#32484a"/></mesh>)}</>
}
