import { Product, PriceTier } from '../types';

/**
 * Calcule le prix unitaire selon les paliers de prix définis pour un produit
 * @param product - Le produit avec ses paliers de prix
 * @param quantity - La quantité commandée
 * @returns Le prix unitaire applicable selon la quantité
 */
export const calculateTierPrice = (product: Product, quantity: number): number => {
  // Si pas de paliers de prix définis, retourner le prix de base
  if (!product.priceTiers || product.priceTiers.length === 0) {
    return product.price || 0;
  }

  // Trier les paliers par quantité minimale (croissant)
  const sortedTiers = [...product.priceTiers].sort((a, b) => a.minQuantity - b.minQuantity);

  // Trouver le palier applicable (le plus élevé où quantity >= minQuantity)
  let applicableTier: PriceTier | null = null;
  for (const tier of sortedTiers) {
    if (quantity >= tier.minQuantity) {
      applicableTier = tier;
    } else {
      break;
    }
  }

  // Si un palier est trouvé, utiliser son prix unitaire, sinon le prix de base
  return applicableTier ? applicableTier.unitPrice : (product.price || 0);
};

/**
 * Calcule le prix total pour une quantité donnée d'un produit
 * @param product - Le produit avec ses paliers de prix
 * @param quantity - La quantité commandée
 * @returns Le prix total (prix unitaire * quantité)
 */
export const calculateTotalPrice = (product: Product, quantity: number): number => {
  const unitPrice = calculateTierPrice(product, quantity);
  return unitPrice * quantity;
};

/**
 * Calcule l'économie réalisée par rapport au prix de base
 * @param product - Le produit avec ses paliers de prix
 * @param quantity - La quantité commandée
 * @returns L'économie en valeur absolue et en pourcentage
 */
export const calculateSavings = (product: Product, quantity: number): { amount: number; percentage: number } => {
  const basePrice = product.price || 0;
  const tierPrice = calculateTierPrice(product, quantity);
  
  const savingsAmount = (basePrice - tierPrice) * quantity;
  const savingsPercentage = basePrice > 0 ? ((basePrice - tierPrice) / basePrice) * 100 : 0;
  
  return {
    amount: Math.max(0, savingsAmount),
    percentage: Math.max(0, savingsPercentage)
  };
};

/**
 * Obtient le prochain palier de prix disponible
 * @param product - Le produit avec ses paliers de prix
 * @param currentQuantity - La quantité actuelle
 * @returns Le prochain palier ou null s'il n'y en a pas
 */
export const getNextTier = (product: Product, currentQuantity: number): PriceTier | null => {
  if (!product.priceTiers || product.priceTiers.length === 0) {
    return null;
  }

  const sortedTiers = [...product.priceTiers].sort((a, b) => a.minQuantity - b.minQuantity);
  
  return sortedTiers.find(tier => tier.minQuantity > currentQuantity) || null;
};
