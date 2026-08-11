// ════════════════════════════════════════════
// AMBIANCE SONORE — fichier unique en boucle
// ════════════════════════════════════════════
const AMBIENT_TRACK = "/sound/ambiance.mp3"

// ════════════════════════════════════════════
// ÉTAT GLOBAL
// ════════════════════════════════════════════
let isMuted = false
let _audio = null
const AMBIENT_VOLUME = 0.025

// ════════════════════════════════════════════
// SONS PONCTUELS
// ════════════════════════════════════════════
export function playSound(file, vol = 1.0) {
  if (isMuted) return
  const audio = new Audio(file)
  audio.volume = vol
  audio.play().catch(() => {})
}

// ════════════════════════════════════════════
// AMBIANCE DE FOND — init
// Doit être appelé après une interaction utilisateur (politique autoplay).
// ════════════════════════════════════════════
export function initMusic() {
  if (_audio) return // déjà initialisée, on évite toute double instance

  _audio = new Audio(AMBIENT_TRACK)
  _audio.loop = true
  _audio.volume = isMuted ? 0 : AMBIENT_VOLUME

  if (!isMuted) {
    _audio.play().catch(() => {
      // Autoplay bloqué par le navigateur — on ignore silencieusement
    })
  }
}

// ════════════════════════════════════════════
// MUTE / UNMUTE
// ════════════════════════════════════════════
export function toggleAllSounds() {
  isMuted = !isMuted
  if (_audio) {
    if (isMuted) {
      _audio.pause()
    } else {
      _audio.volume = AMBIENT_VOLUME
      _audio.play().catch(() => {})
    }
  }
  return isMuted
}

export function getMuted() {
  return isMuted
}
