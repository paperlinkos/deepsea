/** One owner for gameplay input. It is canvas-scoped and removes every browser listener on dispose. */
export class InputController {
  private keys = new Set<string>()
  yaw = .7
  pitch = 0
  zoom = 11
  locked = false
  enabled = true
  sensitivity = .0024
  private mouseButtons = new Set<number>()
  private wheelSteps = 0
  private canvas: HTMLCanvasElement
  private onLockChange: (locked: boolean) => void
  private onPause: () => void
  private onInventory: () => void

  constructor(canvas: HTMLCanvasElement, callbacks: { onLockChange: (locked: boolean) => void, onPause: () => void, onInventory: () => void }) {
    this.canvas = canvas; this.onLockChange = callbacks.onLockChange; this.onPause = callbacks.onPause; this.onInventory = callbacks.onInventory
    canvas.addEventListener('click', this.requestLock)
    canvas.addEventListener('contextmenu', this.preventContext)
    canvas.addEventListener('wheel', this.wheel, { passive: false })
    canvas.addEventListener('mousedown', this.mouseDown)
    canvas.addEventListener('mouseup', this.mouseUp)
    document.addEventListener('mousemove', this.mouseMove)
    document.addEventListener('pointerlockchange', this.pointerLockChange)
    document.addEventListener('pointerlockerror', this.pointerLockError)
    window.addEventListener('keydown', this.keyDown)
    window.addEventListener('keyup', this.keyUp)
    window.addEventListener('blur', this.clear)
    document.addEventListener('visibilitychange', this.visibility)
  }
  private requestLock = () => { if (this.enabled && document.pointerLockElement !== this.canvas) this.canvas.requestPointerLock() }
  private preventContext = (event: MouseEvent) => event.preventDefault()
  private wheel = (event: WheelEvent) => { event.preventDefault(); if(this.isMouseDown(2)) return; this.wheelSteps+=Math.sign(event.deltaY); this.zoom = Math.max(5.5, Math.min(16, this.zoom + event.deltaY * .006)) }
  private mouseDown = (event: MouseEvent) => { this.mouseButtons.add(event.button) }
  private mouseUp = (event: MouseEvent) => { this.mouseButtons.delete(event.button) }
  private mouseMove = (event: MouseEvent) => { if (!this.locked || !this.enabled) return; this.yaw -= event.movementX * this.sensitivity; this.pitch = Math.max(-.55, Math.min(.45, this.pitch - event.movementY * this.sensitivity)) }
  private pointerLockChange = () => { this.locked = document.pointerLockElement === this.canvas; if (!this.locked) this.clear(); this.onLockChange(this.locked) }
  private pointerLockError = () => { this.locked = false; this.clear(); this.onLockChange(false) }
  private keyDown = (event: KeyboardEvent) => {
    if (['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) event.preventDefault()
    if (event.code === 'Escape') { this.onPause(); document.exitPointerLock(); return }
    if (event.code === 'Tab') { event.preventDefault(); this.onInventory(); document.exitPointerLock(); return }
    if (this.enabled && this.locked) this.keys.add(event.code)
  }
  private keyUp = (event: KeyboardEvent) => this.keys.delete(event.code)
  private clear = () => { this.keys.clear(); this.mouseButtons.clear() }
  private visibility = () => { if (document.hidden) this.clear() }
  isDown(...codes: string[]) { return this.enabled && this.locked && codes.some((code) => this.keys.has(code)) }
  isMouseDown(button: number) { return this.enabled && this.locked && this.mouseButtons.has(button) }
  consumeWheelSteps() { const steps=this.wheelSteps;this.wheelSteps=0;return steps }
  setEnabled(enabled: boolean) { this.enabled = enabled; if (!enabled) { this.clear(); if (document.pointerLockElement === this.canvas) document.exitPointerLock() } }
  dispose() { this.canvas.removeEventListener('click', this.requestLock); this.canvas.removeEventListener('contextmenu', this.preventContext); this.canvas.removeEventListener('wheel', this.wheel);this.canvas.removeEventListener('mousedown',this.mouseDown);this.canvas.removeEventListener('mouseup',this.mouseUp); document.removeEventListener('mousemove', this.mouseMove); document.removeEventListener('pointerlockchange', this.pointerLockChange); document.removeEventListener('pointerlockerror', this.pointerLockError); window.removeEventListener('keydown', this.keyDown); window.removeEventListener('keyup', this.keyUp); window.removeEventListener('blur', this.clear); document.removeEventListener('visibilitychange', this.visibility) }
}
