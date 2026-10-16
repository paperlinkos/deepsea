import { create } from 'zustand'
import type { Item } from '../game/scavenge'

export type GameStatus = 'diving' | 'drowned' | 'killed' | 'extracted'
type GameState = {
  oxygen: number
  loot: number
  stationUsed: boolean
  stationSupply: number
  health: number
  items: Item[]
  searched: string[]
  noise: number
  maxDepth: number
  equipped: 0|1|2
  spearAmmo: number
  predatorHealth: number
  predatorPosition: [number,number,number]
  depth: number
  status: GameStatus
  setOxygen: (value: number) => void
  collectLoot: () => void
  addItem: (item: Item, container: string) => void
  useItem: (kind: Item['kind']) => void
  damage: (amount: number) => void
  refillStation: (amount: number) => void
  setNoise: (noise: number) => void
  equip: (slot: 0|1|2) => void
  spendSpear: () => void
  reload: () => void
  hurtPredator: (damage: number) => void
  setPredatorPosition: (position: [number,number,number]) => void
  useStation: () => void
  setStatus: (status: GameStatus) => void
  setDepth: (depth: number) => void
  restart: () => void
}

export const useGameStore = create<GameState>((set) => ({
  oxygen: 100, loot: 0, stationUsed: false, stationSupply: 100, health: 100, items: [], searched: [], noise: 0, maxDepth: 0, depth: 0, equipped:1, spearAmmo:5, predatorHealth:100, predatorPosition:[7,-5,1], status: 'diving',
  setOxygen: (oxygen) => set({ oxygen: Math.max(0, Math.min(100, oxygen)) }),
  collectLoot: () => set((s) => ({ loot: s.loot + 1 })),
  addItem: (item, container) => set((s) => s.searched.includes(container) ? s : ({ items:[...s.items,item], searched:[...s.searched,container] })),
  useItem: (kind) => set((s) => { const i=s.items.findIndex(x=>x.kind===kind); if(i<0)return s; const items=[...s.items];items.splice(i,1); return { items, oxygen:kind==='canister'?Math.min(100,s.oxygen+35):s.oxygen, health:kind==='medical'?Math.min(100,s.health+35):s.health } }),
  damage: (amount) => set((s)=>({health:Math.max(0,s.health-amount),status:s.health-amount<=0?'killed':s.status})),
  refillStation: (amount) => set((s)=>{const used=Math.min(amount,s.stationSupply,100-s.oxygen);return {oxygen:s.oxygen+used,stationSupply:s.stationSupply-used,stationUsed:true}}),
  setNoise: (noise) => set({ noise }),
  equip: (equipped) => set({equipped}),
  spendSpear: () => set(s=>({spearAmmo:Math.max(0,s.spearAmmo-1)})),
  reload: () => set(s=>({spearAmmo:Math.min(5,s.spearAmmo+3)})),
  hurtPredator: (damage) => set(s=>({predatorHealth:Math.max(0,s.predatorHealth-damage)})),
  setPredatorPosition: (predatorPosition) => set({predatorPosition}),
  useStation: () => set({ oxygen: 100, stationUsed: true }),
  setStatus: (status) => set({ status }),
  setDepth: (depth) => set((s)=>({ depth, maxDepth:Math.max(s.maxDepth,depth) })),
  restart: () => set({ oxygen: 100, loot: 0, stationUsed: false, stationSupply:100,health:100,items:[],searched:[],noise:0,maxDepth:0,depth: 0,equipped:1,spearAmmo:5,predatorHealth:100,predatorPosition:[7,-5,1], status: 'diving' }),
}))
