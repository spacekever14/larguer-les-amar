import React, { useState } from 'react';
import { 
  Bell, Shield, CreditCard, Truck, 
  Mail, Phone, Globe, Settings,
  AlertCircle, CheckCircle, Clock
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
      preferredTime: 'morning',
      specialInstructions: '',
      requireSignature: true,
      allowPartialDelivery: false
    },
    payment: {
      autoPayment: false,
      reminderDays: 7,
      preferredMethod: 'invoice',
      currency: 'CAD'
    },
    display: {
      itemsPerPage: 24,
      priceDisplay: 'with_tax',
      language: 'fr',
      timezone: 'America/Montreal'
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
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Créneau horaire préféré
              </label>
              <select
                value={preferences.delivery.preferredTime}
                onChange={(e) => setPreferences({
                  ...preferences,
                  delivery: { ...preferences.delivery, preferredTime: e.target.value }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="morning">Matin (8h-12h)</option>
                <option value="afternoon">Après-midi (13h-17h)</option>
                <option value="evening">Soirée (17h-20h)</option>
                <option value="any">Indifférent</option>
              </select>
            </div>
            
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
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.delivery.allowPartialDelivery}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    delivery: { ...preferences.delivery, allowPartialDelivery: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Autoriser les livraisons partielles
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

      {/* Paiement */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Préférences de paiement
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Mode de paiement préféré
              </label>
              <select
                value={preferences.payment.preferredMethod}
                onChange={(e) => setPreferences({
                  ...preferences,
                  payment: { ...preferences.payment, preferredMethod: e.target.value }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="invoice">Facture (Net 30)</option>
                <option value="credit_card">Carte de crédit</option>
                <option value="bank_transfer">Virement bancaire</option>
                <option value="check">Chèque</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Rappel de paiement (jours avant échéance)
              </label>
              <select
                value={preferences.payment.reminderDays}
                onChange={(e) => setPreferences({
                  ...preferences,
                  payment: { ...preferences.payment, reminderDays: parseInt(e.target.value) }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value={3}>3 jours</option>
                <option value={7}>1 semaine</option>
                <option value={14}>2 semaines</option>
                <option value={30}>1 mois</option>
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.payment.autoPayment}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    payment: { ...preferences.payment, autoPayment: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Paiement automatique pour les commandes récurrentes
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Affichage */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Préférences d'affichage
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Produits par page
              </label>
              <select
                value={preferences.display.itemsPerPage}
                onChange={(e) => setPreferences({
                  ...preferences,
                  display: { ...preferences.display, itemsPerPage: parseInt(e.target.value) }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value={12}>12 produits</option>
                <option value={24}>24 produits</option>
                <option value={48}>48 produits</option>
                <option value={96}>96 produits</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Affichage des prix
              </label>
              <select
                value={preferences.display.priceDisplay}
                onChange={(e) => setPreferences({
                  ...preferences,
                  display: { ...preferences.display, priceDisplay: e.target.value }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="with_tax">Prix TTC (avec taxes)</option>
                <option value="without_tax">Prix HT (hors taxes)</option>
                <option value="both">Les deux</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Langue
              </label>
              <select
                value={preferences.display.language}
                onChange={(e) => setPreferences({
                  ...preferences,
                  display: { ...preferences.display, language: e.target.value }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Fuseau horaire
              </label>
              <select
                value={preferences.display.timezone}
                onChange={(e) => setPreferences({
                  ...preferences,
                  display: { ...preferences.display, timezone: e.target.value }
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="America/Montreal">Montréal (EST)</option>
                <option value="America/Toronto">Toronto (EST)</option>
                <option value="America/Vancouver">Vancouver (PST)</option>
                <option value="America/Edmonton">Edmonton (MST)</option>
              </select>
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
              preferredTime: 'morning',
              specialInstructions: '',
              requireSignature: true,
              allowPartialDelivery: false
            },
            payment: {
              autoPayment: false,
              reminderDays: 7,
              preferredMethod: 'invoice',
              currency: 'CAD'
            },
            display: {
              itemsPerPage: 24,
              priceDisplay: 'with_tax',
              language: 'fr',
              timezone: 'America/Montreal'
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
