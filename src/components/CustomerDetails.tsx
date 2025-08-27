import React, { useState } from 'react';
import { X, Eye, EyeOff, Save, User, Mail, Building, Phone, MapPin, Calendar, Key } from 'lucide-react';
import { User as UserType } from '../types';
import { adminApi } from '../services/api';

interface CustomerDetailsProps {
  customer: UserType;
  onClose: () => void;
  onUpdate: () => void;
}

const CustomerDetails: React.FC<CustomerDetailsProps> = ({ customer, onClose, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordChange = async () => {
    if (!newPassword) {
      setPasswordError('Le mot de passe ne peut pas être vide');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    try {
      setLoading(true);
      setPasswordError('');
      
      // Appel API pour changer le mot de passe
      await adminApi.changeUserPassword(customer.id, newPassword);
      
      setNewPassword('');
      setConfirmPassword('');
      setIsEditing(false);
      onUpdate();
      alert('Mot de passe modifié avec succès !');
    } catch (error) {
      console.error('Error changing password:', error);
      setPasswordError('Erreur lors du changement de mot de passe');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white mb-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <User className="h-5 w-5" />
            Détails du client : {customer.firstName} {customer.lastName}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Informations personnelles */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="h-4 w-4" />
              Informations personnelles
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Prénom</label>
                <p className="text-sm text-gray-900">{customer.firstName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Nom</label>
                <p className="text-sm text-gray-900">{customer.lastName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  Email
                </label>
                <p className="text-sm text-gray-900">{customer.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  Téléphone
                </label>
                <p className="text-sm text-gray-900">{customer.phone || 'Non renseigné'}</p>
              </div>
            </div>
          </div>

          {/* Informations entreprise */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building className="h-4 w-4" />
              Informations entreprise
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Entreprise</label>
                <p className="text-sm text-gray-900">{customer.company}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Nom commercial</label>
                <p className="text-sm text-gray-900">{customer.businessName || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">SIRET</label>
                <p className="text-sm text-gray-900">{customer.siret || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">NEQ</label>
                <p className="text-sm text-gray-900">{customer.neq || 'Non renseigné'}</p>
              </div>
            </div>
          </div>

          {/* Adresse */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Adresse
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Adresse</label>
                <p className="text-sm text-gray-900">{customer.address || 'Non renseignée'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Ville</label>
                <p className="text-sm text-gray-900">{customer.city || 'Non renseignée'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Code postal</label>
                <p className="text-sm text-gray-900">{customer.postalCode || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Province</label>
                <p className="text-sm text-gray-900">{customer.province || 'Non renseignée'}</p>
              </div>
            </div>
          </div>

          {/* Informations compte */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Informations compte
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Rôle</label>
                <p className="text-sm text-gray-900">
                  {customer.role === 'wholesale_customer' ? 'Client B2B' : customer.role}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Statut</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  customer.isValidated 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {customer.isValidated ? 'Validé' : 'En attente'}
                </span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Date d'inscription</label>
                <p className="text-sm text-gray-900">
                  {formatDate(customer.createdAt || '')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section changement de mot de passe */}
        <div className="mt-6 bg-blue-50 p-4 rounded-lg">
          <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Key className="h-4 w-4" />
            Gestion du mot de passe
          </h4>
          
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Changer le mot de passe
            </button>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 pr-10"
                    placeholder="Saisir le nouveau mot de passe"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirmer le mot de passe
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Confirmer le nouveau mot de passe"
                />
              </div>

              {passwordError && (
                <div className="text-red-600 text-sm">{passwordError}</div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handlePasswordChange}
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setNewPassword('');
                    setConfirmPassword('');
                    setPasswordError('');
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDetails;
