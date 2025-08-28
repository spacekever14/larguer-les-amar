import React, { useState } from 'react';
import { 
  Bell, Truck
} from 'lucide-react';

interface PreferencesManagerProps {
  onSave: (preferences: any) => void;
}

const PreferencesManager: React.FC<PreferencesManagerProps> = ({ onSave }) => {
  const [preferences, setPreferences] = useState({
    notifications: {
      orderUpdates: true,
      promotions: false,
      stockAlerts: true,
      newsletter: true,
      sms: false
    },
    delivery: {
      specialInstructions: '',
      requireSignature: true
    }
  });

  const handleSave = () => {
    onSave(preferences);
  };

  return (
    <div className="space-y-8">
      {/* Notifications */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Bell className="w-5 h-5 mr-2" />
            Préférences de notification
          </h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications.orderUpdates}
                onChange={(e) => setPreferences({
                  ...preferences,
                  notifications: { ...preferences.notifications, orderUpdates: e.target.checked }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Recevoir les mises à jour de commandes par email
              </span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications.stockAlerts}
                onChange={(e) => setPreferences({
                  ...preferences,
                  notifications: { ...preferences.notifications, stockAlerts: e.target.checked }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Alertes de stock pour mes produits favoris
              </span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications.promotions}
                onChange={(e) => setPreferences({
                  ...preferences,
                  notifications: { ...preferences.notifications, promotions: e.target.checked }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Offres spéciales et promotions
              </span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications.newsletter}
                onChange={(e) => setPreferences({
                  ...preferences,
                  notifications: { ...preferences.notifications, newsletter: e.target.checked }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Newsletter mensuelle avec actualités produits
              </span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications.sms}
                onChange={(e) => setPreferences({
                  ...preferences,
                  notifications: { ...preferences.notifications, sms: e.target.checked }
                })}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-gray-700">
                Notifications SMS urgentes (livraisons, problèmes)
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Livraison */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Truck className="w-5 h-5 mr-2" />
            Préférences de livraison
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.delivery.requireSignature}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    delivery: { ...preferences.delivery, requireSignature: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Signature obligatoire à la livraison
                </span>
              </label>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Instructions spéciales de livraison
              </label>
              <textarea
                value={preferences.delivery.specialInstructions}
                onChange={(e) => setPreferences({
                  ...preferences,
                  delivery: { ...preferences.delivery, specialInstructions: e.target.value }
                })}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                placeholder="Ex: Livraison par l'entrée arrière, appeler avant..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={() => setPreferences({
            notifications: {
              orderUpdates: true,
              promotions: false,
              stockAlerts: true,
              newsletter: true,
              sms: false
            },
            delivery: {
              specialInstructions: '',
              requireSignature: true
            }
          })}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Réinitialiser
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-primary-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-primary-700"
        >
          Enregistrer les préférences
        </button>
      </div>
    </div>
  );
};

export default PreferencesManager;
