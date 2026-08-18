export class ZoomControls {
  constructor(camera, cameraPivot, mouseTracker) {
    this.camera = camera

    this.minFov = 15
    this.maxFov = camera.fov
    this.zoomSpeed = 0.05

    this.init()
  }

  applyZoomDelta(delta) {
    const oldFov = this.camera.fov
    let newFov = oldFov + delta
    newFov = Math.max(this.minFov, Math.min(this.maxFov, newFov))

    if (newFov === oldFov) return

    this.camera.fov = newFov
    this.camera.updateProjectionMatrix()
  }

  init() {
    window.addEventListener(
      "wheel",
      (event) => {
        this.applyZoomDelta(event.deltaY * this.zoomSpeed)
      },
      { passive: true },
    )

    // ── Équivalent tactile (pincement à deux doigts) — même vitesse/limites que la molette ──
    let lastPinchDistance = null

    const getPinchDistance = (touches) => {
      const dx = touches[0].clientX - touches[1].clientX
      const dy = touches[0].clientY - touches[1].clientY
      return Math.hypot(dx, dy)
    }

    window.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length === 2) {
          lastPinchDistance = getPinchDistance(event.touches)
        }
      },
      { passive: true },
    )

    window.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length !== 2) return

        const distance = getPinchDistance(event.touches)
        if (lastPinchDistance !== null) {
          // Écartement des doigts → zoom in (fov diminue), comme un pincement classique
          const delta = lastPinchDistance - distance
          this.applyZoomDelta(delta * this.zoomSpeed)
        }
        lastPinchDistance = distance
      },
      { passive: true },
    )

    window.addEventListener(
      "touchend",
      (event) => {
        if (event.touches.length < 2) lastPinchDistance = null
      },
      { passive: true },
    )
  }
}