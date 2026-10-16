export type Progression={version:1,credits:number,extractions:number,upgrades:{oxygen:number,fins:number,cargo:number,suit:number,speargun:number}}
const key='drownline-phase4'
export function loadProgression():Progression{try{const raw=JSON.parse(localStorage.getItem(key)||'{}');return {version:1,credits:Number(raw.credits)||0,extractions:Number(raw.extractions)||0,upgrades:{oxygen:Math.min(3,raw.upgrades?.oxygen||0),fins:Math.min(3,raw.upgrades?.fins||0),cargo:Math.min(3,raw.upgrades?.cargo||0),suit:Math.min(3,raw.upgrades?.suit||0),speargun:Math.min(3,raw.upgrades?.speargun||0)}}}catch{return {version:1,credits:0,extractions:0,upgrades:{oxygen:0,fins:0,cargo:0,suit:0,speargun:0}}}}
export function saveProgression(progress:Progression){localStorage.setItem(key,JSON.stringify(progress))}
