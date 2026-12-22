import { MODELS_DATA } from '../data/models.js'

// On garde une référence aux images pour qu'elles restent en mémoire
const preloadedImages = new Map()

// Télécharge en arrière-plan les images des questions pas encore trouvées,
// pour qu'elles s'affichent dès l'ouverture du quiz
export function preloadQuizImages() {
    for (const { imageObjet, isFound } of Object.values(MODELS_DATA)) {
        if (isFound || preloadedImages.has(imageObjet)) continue

        const img = new Image()
        img.fetchPriority = 'low'
        img.src = imageObjet
        preloadedImages.set(imageObjet, img)
    }
}
