// Utilitaires pour la gestion des images

const API_BASE_URL = 'http://localhost:3001';

/**
 * Construit l'URL complète d'une image à partir de son chemin relatif
 */
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) {
    return '/images/larguer-les-amar-logo.png'; // Image par défaut
  }

  // Si l'URL est déjà complète (commence par http), la retourner telle quelle
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // Si l'URL commence par "/images/", c'est une image locale
  if (imagePath.startsWith('/images/')) {
    return imagePath;
  }

  // Si l'URL commence par "uploads/", construire l'URL complète vers le serveur
  if (imagePath.startsWith('uploads/')) {
    return `${API_BASE_URL}/${imagePath}`;
  }

  // Sinon, assumer que c'est un chemin relatif à partir de uploads
  return `${API_BASE_URL}/uploads/images/${imagePath}`;
};

/**
 * Fonction de fallback pour les erreurs d'images
 */
export const getImageFallback = (): string => {
  return '/images/larguer-les-amar-logo.png';
};

/**
 * Précharge une image pour optimiser l'affichage
 */
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};
