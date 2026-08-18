import * as THREE from "three"

export class MouseTracker {
  constructor(canvas) {
    this.canvas = canvas
    this.coords = new THREE.Vector2()

    const updateFromClient = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect()
      this.coords.x = ((clientX - rect.left) / rect.width) * 2 - 1
      this.coords.y = -((clientY - rect.top) / rect.height) * 2 + 1
    }

    this.canvas.addEventListener("mousemove", (event) => {
      updateFromClient(event.clientX, event.clientY)
    })

    // Équivalent tactile : sur mobile il n'y a jamais de mousemove avant un tap,
    // donc coords resterait bloqué au centre de l'écran (valeur initiale du Vector2)
    // et le raycaster viserait toujours le même point au lieu de l'endroit touché.
    this.canvas.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.touches[0]
        if (touch) updateFromClient(touch.clientX, touch.clientY)
      },
      { passive: true },
    )

    this.canvas.addEventListener(
      "touchmove",
      (event) => {
        const touch = event.touches[0]
        if (touch) updateFromClient(touch.clientX, touch.clientY)
      },
      { passive: true },
    )
  }
}
