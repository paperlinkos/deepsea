import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { World } from './game/World'
import { Diver } from './game/Diver'
import { CameraRig } from './game/CameraRig'
import { InputController } from './game/InputController'
import type { PredatorState } from './game/Predator'
import { CONTAINERS } from './game/scavenge'
import { Combat } from './game/Combat'
import { loadProgression, saveProgression, type Progression } from './game/progression'
import { useGameStore } from './store/gameStore'

function Hud({ position }: { position: THREE.Vector3 }) {
  const oxygen = useGameStore((s) => s.oxygen); const health=useGameStore(s=>s.health); const items=useGameStore(s=>s.items); const searched=useGameStore(s=>s.searched); const stationSupply=useGameStore(s=>s.stationSupply); const noise=useGameStore(s=>s.noise); const maxDepth=useGameStore(s=>s.maxDepth); const equipped=useGameStore(s=>s.equipped); const ammo=useGameStore(s=>s.spearAmmo); const useItem=useGameStore(s=>s.useItem); const loot = useGameStore((s) => s.loot); const depth = useGameStore((s) => s.depth); const status = useGameStore((s) => s.status); const restart = useGameStore((s) => s.restart)
  const [reset, setReset] = useState(0)
  const [startedAt,setStartedAt]=useState(()=>Date.now())
  const savedExtraction=useRef(false)
  const [locked, setLocked] = useState(false), [paused, setPaused] = useState(false), [inventoryOpen, setInventoryOpen] = useState(false)
  const [preparing,setPreparing]=useState(true),[progress,setProgress]=useState<Progression>(()=>loadProgression())
  const nearLoot = position.distanceTo(new THREE.Vector3(1,-5,-4.35)) < 1.5 && loot === 0
  const nearStation = position.distanceTo(new THREE.Vector3(5,-5.2,-3)) < 1.8
  const nearBoat = position.distanceTo(new THREE.Vector3(-7,.25,5)) < 2.5
  const nearContainer=CONTAINERS.find(c=>position.distanceTo(c.position)<1.45&&!searched.includes(c.id))
  const resetGame = () => { restart(); savedExtraction.current=false; setStartedAt(Date.now()); setReset((v) => v + 1) }
  const survivalTime=Math.floor((Date.now()-startedAt)/1000)
  useEffect(()=>{if(status==='extracted'&&!savedExtraction.current){savedExtraction.current=true;const reward=items.reduce((v,i)=>v+i.value,0);setProgress(old=>{const next={...old,credits:old.credits+reward,extractions:old.extractions+1};saveProgression(next);return next})}},[status,items])
  const buy=(name:keyof Progression['upgrades'])=>{const level=progress.upgrades[name],cost=(level+1)*100;if(level>=3||progress.credits<cost)return;const next={...progress,credits:progress.credits-cost,upgrades:{...progress.upgrades,[name]:level+1}};setProgress(next);saveProgression(next)}
  return <>
    <div className="hud">
      <div className="brand"><span>DROWN</span>LINE <small>v0.1</small></div>
      <div className={`meter-card ${oxygen <= 10 ? 'critical' : oxygen <= 25 ? 'warning' : ''}`}><div className="meter-label"><span>OXYGEN {oxygen <= 10 ? '— CRITICAL' : oxygen <= 25 ? '— LOW' : ''}</span><b>{Math.ceil(oxygen)}%</b></div><div className="meter"><i style={{ width: `${oxygen}%` }} /></div></div>
      <div className={`meter-card health ${health<=25?'critical':''}`}><div className="meter-label"><span>HEALTH</span><b>{Math.ceil(health)}%</b></div><div className="meter"><i style={{width:`${health}%`}}/></div></div>
      <div className="inventory"><span>INVENTORY</span><b>{loot} <em>/ 1</em></b><div className={loot ? 'loot-icon active' : 'loot-icon'}>◆</div></div>
      <div className="depth">DEPTH <b>{depth.toFixed(1)}m</b></div>
      <div className={`noise ${noise>.5?'loud':''}`}>NOISE <b>{noise>.5?'LOUD':'QUIET'}</b></div>
      <div className="station-readout">O₂ STATION <b>{Math.ceil(stationSupply)}%</b></div>
      <div className="weapon-readout">{['KNIFE','SPEARGUN','ACOUSTIC LURE'][equipped]} <b>{equipped===1?`${ammo} SPEARS`:'READY'}</b></div>
      <div className="objective"><span>OBJECTIVE</span>{loot ? 'Return to the extraction boat.' : 'Recover the cache in the open tower.'}</div>
    </div>
    <div className="controls">WASD swim · SPACE rise · CTRL dive · SHIFT sprint · Mouse look · E interact · TAB inventory</div>
    {(nearLoot || nearStation || nearBoat || nearContainer) && status === 'diving' && <div className="prompt">{nearContainer ? 'HOLD E  SEARCH' : nearLoot ? 'E  COLLECT CACHE' : nearStation ? `HOLD E  REFILL O₂ (${Math.ceil(stationSupply)}%)` : loot ? 'E  EXTRACT' : 'Boat locked — recover cache'}</div>}
    {status !== 'diving' && <div className="overlay"><div className="result"><p>{status === 'drowned'||status==='killed' ? 'SIGNAL LOST' : 'EXTRACTION COMPLETE'}</p><h1>{status === 'drowned' ? 'DROWNED' : status==='killed' ? 'PREDATOR ATTACK' : 'SAFE ABOVE THE LINE'}</h1><span>{status === 'drowned' ? 'Your oxygen ran out in the drowned city.' : status==='killed' ? 'The predator caught you in open water.' : `Recovered ${items.length} items worth ₡${items.reduce((v,i)=>v+i.value,0)} · deepest point ${maxDepth.toFixed(1)}m · survived ${Math.floor(survivalTime/60)}m ${survivalTime%60}s.`}</span><button onClick={()=>{resetGame();if(status==='extracted')setPreparing(true)}}>{status === 'extracted' ? 'RETURN TO BOAT' : 'DIVE AGAIN'}</button></div></div>}
    {paused && status === 'diving' && <div className="overlay"><div className="result"><p>DIVE PAUSED</p><h1>SONAR STANDBY</h1><span>Mouse look and swimming are suspended.</span><button onClick={()=>setPaused(false)}>RESUME DIVE</button></div></div>}
    {inventoryOpen && <div className="inventory-panel"><span>INVENTORY · {items.reduce((n,i)=>n+i.weight,0).toFixed(1)} KG</span><h2>RECOVERED GOODS</h2>{items.length?items.map((i,n)=><p key={n}>{i.name} <b>₡{i.value}</b> {i.kind==='medical'||i.kind==='canister'?<button onClick={()=>useItem(i.kind)}>USE</button>:null}</p>):<p>No items recovered.</p>}<button onClick={()=>setInventoryOpen(false)}>CLOSE [TAB]</button></div>}
    {preparing && <div className="overlay"><div className="prep"><p>BOAT PREPARATION</p><h1>LOADOUT & UPGRADES</h1><b>STORED CREDITS ₡{progress.credits}</b>{(['oxygen','fins','cargo','suit','speargun'] as const).map(name=>{const level=progress.upgrades[name],cost=(level+1)*100;return <div key={name}><span>{name.toUpperCase()} L{level}/3</span><button onClick={()=>buy(name)} disabled={level>=3||progress.credits<cost}>{level>=3?'MAX':`UPGRADE ₡${cost}`}</button></div>})}<button className="begin" onClick={()=>{resetGame();setPreparing(false)}}>BEGIN DIVE</button></div></div>}
    {!locked && !paused && !inventoryOpen && status === 'diving' && <div className="resume-hint">CLICK TO RESUME<br/><small>Mouse look enabled while diving</small></div>}
    {locked && status==='diving' && <div className="crosshair">+</div>}
    <GameKey key={reset} position={position} enabled={!preparing && !paused && !inventoryOpen && status === 'diving'} onLocked={setLocked} onPause={()=>setPaused(true)} onInventory={()=>setInventoryOpen(v=>!v)} />
  </>
}

function GameScene({ position, enabled, onLocked, onPause, onInventory }: { position: THREE.Vector3, enabled: boolean, onLocked: (locked:boolean)=>void, onPause:()=>void, onInventory:()=>void }) {
  const { gl }=useThree(); const [input]=useState(()=>new InputController(gl.domElement,{onLockChange:onLocked,onPause,onInventory}))
  useEffect(()=>()=>input.dispose(),[input]); useEffect(()=>input.setEnabled(enabled),[enabled,input])
  const loot=useGameStore(s=>s.loot),stationSupply=useGameStore(s=>s.stationSupply),searched=useGameStore(s=>s.searched),noise=useGameStore(s=>s.noise),damage=useGameStore(s=>s.damage); const [predatorState,setPredatorState]=useState<PredatorState>('PATROL')
  return <><World lootCollected={loot > 0} stationActive={stationSupply>0} stationSupply={stationSupply} searched={searched} playerPosition={position} noise={noise} onAttack={damage} onPredatorState={setPredatorState}/><Diver onPosition={(p)=>position.copy(p)} input={input}/><Combat player={position} input={input}/><CameraRig target={position} input={input}/><group userData={{predatorState}}/></>
}

function GameKey({ position, enabled, onLocked, onPause, onInventory }: { position: THREE.Vector3, enabled: boolean, onLocked: (locked:boolean)=>void, onPause:()=>void, onInventory:()=>void }) {
  return <Canvas className="scene" shadows camera={{ position: [12, 10, 15], fov: 45 }} gl={{ antialias: true, powerPreference: 'high-performance' }} dpr={[1, 1.5]}>
    <GameScene position={position} enabled={enabled} onLocked={onLocked} onPause={onPause} onInventory={onInventory} />
  </Canvas>
}

export function App() {
  const [position] = useState(() => new THREE.Vector3(-7,.55,4))
  return <main><Hud position={position} /></main>
}
