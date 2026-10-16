export type ItemKind = 'scrap' | 'electronics' | 'medical' | 'battery' | 'canister' | 'artifact'
export type Item = { kind: ItemKind, name: string, weight: number, value: number, rarity: 'common'|'uncommon'|'rare'|'legendary' }
export const ITEMS: Record<ItemKind, Item> = {
  scrap:{kind:'scrap',name:'Scrap metal',weight:2,value:12,rarity:'common'}, electronics:{kind:'electronics',name:'Electronics',weight:1,value:40,rarity:'uncommon'}, medical:{kind:'medical',name:'Medical supplies',weight:.5,value:30,rarity:'uncommon'}, battery:{kind:'battery',name:'Battery',weight:1.5,value:25,rarity:'common'}, canister:{kind:'canister',name:'Oxygen canister',weight:1,value:35,rarity:'rare'}, artifact:{kind:'artifact',name:'Pre-fall artifact',weight:3,value:180,rarity:'legendary'},
}
export const CONTAINERS = [
  { id:'locker-a', label:'Flooded locker', position:new THREE.Vector3(.2,-5,-4.8) },
  { id:'crate-a', label:'Supply crate', position:new THREE.Vector3(2,-5.8,-4.7) },
  { id:'pack-a', label:'Abandoned pack', position:new THREE.Vector3(1.8,-6.5,-3.1) },
]
import * as THREE from 'three'
export function rollLoot(): Item { const r=Math.random(); return r<.04?ITEMS.artifact:r<.18?ITEMS.canister:r<.38?ITEMS.medical:r<.58?ITEMS.electronics:r<.78?ITEMS.battery:ITEMS.scrap }
