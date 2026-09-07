import * as THREE from "three"

// Pre-allocated objects reused every frame to avoid garbage collection
const _baseQuat = new THREE.Quaternion()
const _yawQuat = new THREE.Quaternion()
const _yawedQuat = new THREE.Quaternion()
const _pitchQuat = new THREE.Quaternion()
const _rightAxis = new THREE.Vector3()
const _worldUp = new THREE.Vector3(0, 1, 0)

const REFERENCE_WIDTH = 1170
const RESPONSIVE_HORIZONTAL_LIMIT_FACTOR = 0.035

function lerp(x, y, t) {
  return (1 - t) * x + t * y
}

export class RotationControls {
  constructor(camera) {
    this.camera = camera

    this.isDragging = false
    this.hasMoved = false

    // Rotation cible (mise à jour au drag)
    this.targetRotation = { x: 0, y: 0 }

    // Rotation smoothée (lerp vers target)
    this.smoothedRotation = { x: 0, y: 0 }

    this.rotationSpeed = 0.003
    this.smoothingFactor = 0.08

    this.desktopMinYaw = -Math.PI / 5
    this.desktopMaxYaw = Math.PI / 5
    this.minPitch = -0.2
    this.maxPitch = 0.2

    this.updateYawLimits()
    this.init()
    this.startSmoothing()
  }

  updateYawLimits() {
    const missingWidth = Math.max(0, REFERENCE_WIDTH - window.innerWidth)
    const extraYaw = THREE.MathUtils.degToRad(missingWidth * RESPONSIVE_HORIZONTAL_LIMIT_FACTOR)

    this.minYaw = this.desktopMinYaw - extraYaw
    this.maxYaw = this.desktopMaxYaw + extraYaw

    this.targetRotation.y = Math.max(this.minYaw, Math.min(this.maxYaw, this.targetRotation.y))
  }

  init() {
    window.addEventListener("resize", () => {
      this.updateYawLimits()
    })

    window.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return
      this.isDragging = true
      this.hasMoved = false
    })

    window.addEventListener("mouseup", () => {
      this.isDragging = false
    })

    window.addEventListener("mouseleave", () => {
      this.isDragging = false
    })

    window.addEventListener("mousemove", (event) => {
      if (!this.isDragging) return
      this.applyDelta(event.movementX, event.movementY)
    })

    // ── Équivalent tactile (un seul doigt = glisser pour faire tourner la caméra) ──
    // Mêmes vitesse/limites que la souris via applyDelta : le comportement visuel
    // est identique, seule la source du geste change.
    let lastTouchX = 0
    let lastTouchY = 0

    window.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) {
          // Un 2e doigt est posé (pincement/zoom) → on ne touche plus à la rotation
          // jusqu'au prochain geste à un seul doigt, pour éviter un saut de caméra.
          this.isDragging = false
          return
        }
        this.isDragging = true
        this.hasMoved = false
        lastTouchX = event.touches[0].clientX
        lastTouchY = event.touches[0].clientY
      },
      { passive: true },
    )

    window.addEventListener(
      "touchend",
      () => {
        this.isDragging = false
      },
      { passive: true },
    )

    window.addEventListener(
      "touchcancel",
      () => {
        this.isDragging = false
      },
      { passive: true },
    )

    window.addEventListener(
      "touchmove",
      (event) => {
        if (!this.isDragging || event.touches.length !== 1) return

        const touch = event.touches[0]
        const movementX = touch.clientX - lastTouchX
        const movementY = touch.clientY - lastTouchY
        lastTouchX = touch.clientX
        lastTouchY = touch.clientY

        this.applyDelta(movementX, movementY)
      },
      { passive: true },
    )
  }

  applyDelta(movementX, movementY) {
    if (movementX !== 0 || movementY !== 0) {
      this.hasMoved = true
    }

    const absX = Math.abs(movementX)
    const absY = Math.abs(movementY)

    let deltaX = 0
    let deltaY = 0

    if (absX > absY) {
      deltaX = movementX
    } else {
      deltaY = movementY
    }

    this.targetRotation.y -= deltaX * this.rotationSpeed
    this.targetRotation.x -= deltaY * this.rotationSpeed

    this.targetRotation.y = Math.max(this.minYaw, Math.min(this.maxYaw, this.targetRotation.y))
    this.targetRotation.x = Math.max(this.minPitch, Math.min(this.maxPitch, this.targetRotation.x))
  }

  startSmoothing() {
    const tick = () => {
      this.smoothedRotation.x = lerp(
        this.smoothedRotation.x,
        this.targetRotation.x,
        this.smoothingFactor,
      )
      this.smoothedRotation.y = lerp(
        this.smoothedRotation.y,
        this.targetRotation.y,
        this.smoothingFactor,
      )

      // Repartir de l'identité, pas du quaternion actuel
      _baseQuat.identity()

      // Yaw : rotation autour de l'axe Y monde
      _yawQuat.setFromAxisAngle(_worldUp, this.smoothedRotation.y)
      _yawedQuat.copy(_yawQuat).multiply(_baseQuat)

      // Pitch : rotation autour de l'axe X local (après yaw)
      _rightAxis.set(1, 0, 0).applyQuaternion(_yawedQuat)
      _pitchQuat.setFromAxisAngle(_rightAxis, this.smoothedRotation.x)

      this.camera.quaternion.copy(_pitchQuat.multiply(_yawedQuat))

      requestAnimationFrame(tick)
    }

    tick()
  }
}
