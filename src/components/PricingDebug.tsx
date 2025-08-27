import React from 'react';
import { Product } from '../types';
import { calculateTierPrice, calculateSavings, getNextTier } from '../utils/pricing';

interface PricingDebugProps {
  product: Product;
  quantity: number;
}

export const PricingDebug: React.FC<PricingDebugProps> = ({ product, quantity }) => {
  const tierPrice = calculateTierPrice(product, quantity);
  const savings = calculateSavings(product, quantity);
  const nextTier = getNextTier(product, quantity);
  
  if (!product.priceTiers || product.priceTiers.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 p-2 rounded text-xs">
        <strong>Debug:</strong> Pas de paliers de prix configurés
      </div>
    );
  }
  
  return (
    <div className="bg-blue-50 border border-blue-200 p-2 rounded text-xs space-y-1">
      <div><strong>Debug Tarification:</strong></div>
      <div>• Prix de base: {product.price?.toFixed(2)} CAD</div>
      <div>• Quantité: {quantity}</div>
      <div>• Prix avec palier: {tierPrice.toFixed(2)} CAD</div>
      <div>• Économie: {savings.amount.toFixed(2)} CAD ({savings.percentage.toFixed(1)}%)</div>
      {nextTier && (
        <div>• Prochain palier à {nextTier.minQuantity} unités: {nextTier.unitPrice.toFixed(2)} CAD</div>
      )}
      <div>• Paliers disponibles: {product.priceTiers.length}</div>
    </div>
  );
};
