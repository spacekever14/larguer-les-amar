import React from 'react';
import { Plus, Trash2, TrendingDown, Info } from 'lucide-react';
import { PriceTier } from '../types';

interface PriceTierManagerProps {
  basePrice: number;
  priceTiers: PriceTier[];
  onPriceTiersChange: (tiers: PriceTier[]) => void;
  errors?: Record<string, string>;
}

const PriceTierManager: React.FC<PriceTierManagerProps> = ({
  basePrice,
  priceTiers,
  onPriceTiersChange,
  errors = {}
}) => {

  // Ajouter un nouveau palier
  const addPriceTier = () => {
    const newTier: PriceTier = {
      id: `tier_${Date.now()}`,
      minQuantity: priceTiers.length > 0 ? Math.max(...priceTiers.map(t => t.minQuantity)) + 1 : 2,
      unitPrice: basePrice * 0.95 // 5% de réduction par défaut
    };
    
    const updatedTiers = [...priceTiers, newTier].sort((a, b) => a.minQuantity - b.minQuantity);
    onPriceTiersChange(updatedTiers);
  };

  // Supprimer un palier
  const removePriceTier = (tierId: string) => {
    const updatedTiers = priceTiers.filter(tier => tier.id !== tierId);
    onPriceTiersChange(updatedTiers);
  };

  // Mettre à jour un palier
  const updatePriceTier = (tierId: string, field: keyof PriceTier, value: any) => {
    const updatedTiers = priceTiers.map(tier => {
      if (tier.id === tierId) {
        const updatedTier = { ...tier, [field]: value };
        // Calculer automatiquement le pourcentage de réduction
        if (field === 'unitPrice' && basePrice > 0) {
          updatedTier.discountPercent = Math.round(((basePrice - value) / basePrice) * 100);
        }
        return updatedTier;
      }
      return tier;
    }).sort((a, b) => a.minQuantity - b.minQuantity);
    
    onPriceTiersChange(updatedTiers);
  };

  // Calculer les économies pour un palier
  const calculateSavings = (tier: PriceTier) => {
    return (basePrice - tier.unitPrice) * tier.minQuantity;
  };

  // Calculer le pourcentage de réduction
  const calculateDiscountPercent = (tierPrice: number) => {
    if (!basePrice || basePrice <= 0) return 0;
    return Math.round(((basePrice - tierPrice) / basePrice) * 100);
  };

  return (
    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
      <div className="flex items-center space-x-2 mb-4">
        <TrendingDown className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-blue-800">Tarification Dégressive</h3>
        <div className="group relative">
          <Info className="h-4 w-4 text-blue-500 cursor-help" />
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
            Plus la quantité augmente, plus le prix unitaire diminue
          </div>
        </div>
      </div>

      {/* Prix de base */}
      <div className="mb-4 p-3 bg-white rounded border">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Prix de base (quantité 1)
        </label>
        <div className="text-lg font-bold text-blue-600">
          {basePrice.toFixed(2)} CAD
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Ce prix s'applique pour les quantités inférieures au premier palier
        </p>
      </div>

      {/* Liste des paliers */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-gray-700">
            Paliers de réduction par quantité
          </label>
          <button
            type="button"
            onClick={addPriceTier}
            className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-700 flex items-center space-x-1 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Ajouter palier</span>
          </button>
        </div>

        {priceTiers.length > 0 ? (
          <div className="space-y-2">
            {/* En-têtes */}
            <div className="grid grid-cols-6 gap-3 text-xs font-medium text-gray-500 uppercase tracking-wide px-3 py-2">
              <span>Quantité min</span>
              <span>Prix unitaire</span>
              <span>Réduction</span>
              <span>Économie totale</span>
              <span>Exemple</span>
              <span>Action</span>
            </div>

            {/* Paliers */}
            {priceTiers.map((tier) => {
              const discountPercent = calculateDiscountPercent(tier.unitPrice);
              const savings = calculateSavings(tier);
              const totalCost = tier.unitPrice * tier.minQuantity;
              const originalCost = basePrice * tier.minQuantity;
              
              return (
                <div key={tier.id} className="grid grid-cols-6 gap-3 items-center bg-white p-3 rounded border hover:shadow-sm transition-shadow">
                  {/* Quantité minimum */}
                  <div>
                    <input
                      type="number"
                      min="2"
                      value={tier.minQuantity}
                      onChange={(e) => updatePriceTier(tier.id, 'minQuantity', parseInt(e.target.value) || 2)}
                      className="w-full px-2 py-1 border rounded text-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="2"
                    />
                  </div>
                  
                  {/* Prix unitaire */}
                  <div>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={tier.unitPrice}
                      onChange={(e) => updatePriceTier(tier.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 border rounded text-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                  
                  {/* Pourcentage de réduction */}
                  <div className="text-center">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      discountPercent > 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {discountPercent > 0 ? `-${discountPercent}%` : 'Aucune'}
                    </span>
                  </div>
                  
                  {/* Économie totale */}
                  <div className="text-center">
                    <span className={`text-sm font-medium ${
                      savings > 0 ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {savings > 0 ? `${savings.toFixed(2)} CAD` : '-'}
                    </span>
                  </div>
                  
                  {/* Exemple de calcul */}
                  <div className="text-xs text-gray-600">
                    <div>{tier.minQuantity} × {tier.unitPrice.toFixed(2)} =</div>
                    <div className="font-medium text-blue-600">{totalCost.toFixed(2)} CAD</div>
                    {savings > 0 && (
                      <div className="text-green-600">
                        vs {originalCost.toFixed(2)} CAD
                      </div>
                    )}
                  </div>
                  
                  {/* Bouton supprimer */}
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => removePriceTier(tier.id)}
                      className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                      title="Supprimer ce palier"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 bg-white rounded-lg border-2 border-dashed border-gray-200">
            <TrendingDown className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium">Aucun palier de prix configuré</p>
            <p className="text-xs mt-1">Cliquez sur "Ajouter palier" pour créer des réductions par quantité</p>
          </div>
        )}
      </div>

      {/* Aperçu des économies */}
      {priceTiers.length > 0 && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <h4 className="text-sm font-medium text-green-800 mb-3 flex items-center">
            <TrendingDown className="h-4 w-4 mr-1" />
            Aperçu des économies pour vos clients
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {priceTiers.map(tier => {
              const savings = calculateSavings(tier);
              const discountPercent = calculateDiscountPercent(tier.unitPrice);
              
              return (
                <div key={tier.id} className="bg-white p-3 rounded border border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">
                      {tier.minQuantity}+ unités
                    </span>
                    <span className="text-green-600 font-bold">
                      {tier.unitPrice.toFixed(2)} CAD
                    </span>
                  </div>
                  
                  {savings > 0 && (
                    <div className="mt-1 text-xs text-green-600">
                      Économie de {savings.toFixed(2)} CAD ({discountPercent}% de réduction)
                    </div>
                  )}
                  
                  <div className="mt-1 text-xs text-gray-500">
                    Total: {(tier.unitPrice * tier.minQuantity).toFixed(2)} CAD
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Messages d'erreur */}
      {errors.priceTiers && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
          {errors.priceTiers}
        </div>
      )}
    </div>
  );
};

export default PriceTierManager;
