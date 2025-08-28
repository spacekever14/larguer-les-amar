import React, { useState, useEffect } from 'react';
import { 
  User, Settings, FileText, Download, 
  Mail, Building, 
  Edit, Save, X, CheckCircle,
  Package, ShoppingBag,
  Eye, Clock, History
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../hooks/useNotification';
import { Order, Invoice } from '../types';
import PreferencesManager from './PreferencesManager';
import OrderHistoryModal from './OrderHistoryModal';
import InvoiceTemplate from './InvoiceTemplate';

const AccountPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [orderInvoice, setOrderInvoice] = useState<Invoice | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    neq: ''
  });

  // Fonction pour charger le profil complet de l'utilisateur
  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:3001/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const profileData = await response.json();
        setUserProfile(profileData);
        setFormData({
          firstName: profileData.firstName || '',
          lastName: profileData.lastName || '',
          email: profileData.email || '',
          phone: profileData.phone || '',
          company: profileData.company || '',
          address: profileData.address || '',
          city: profileData.city || '',
          province: profileData.province || '',
          postalCode: profileData.postalCode || '',
          neq: profileData.neq || ''
        });
      } else {
        // Fallback vers les données du contexte si l'API échoue
        const contextUser = user;
        if (contextUser) {
          setUserProfile(contextUser);
          setFormData({
            firstName: contextUser.firstName || '',
            lastName: contextUser.lastName || '',
            email: contextUser.email || '',
            phone: contextUser.phone || '',
            company: contextUser.company || '',
            address: contextUser.address || '',
            city: contextUser.city || '',
            province: contextUser.province || '',
            postalCode: contextUser.postalCode || '',
            neq: contextUser.neq || ''
          });
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du profil:', error);
      // Fallback vers les données du contexte
      const contextUser = user;
      if (contextUser) {
        setUserProfile(contextUser);
        setFormData({
          firstName: contextUser.firstName || '',
          lastName: contextUser.lastName || '',
          email: contextUser.email || '',
          phone: contextUser.phone || '',
          company: contextUser.company || '',
          address: contextUser.address || '',
          city: contextUser.city || '',
          province: contextUser.province || '',
          postalCode: contextUser.postalCode || '',
          neq: contextUser.neq || ''
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour afficher une valeur ou un placeholder
  const displayValue = (value: string | undefined | null, placeholder: string = 'Non renseigné') => {
    if (!value || value.trim() === '') {
      return (
        <span className="text-gray-500 italic">{placeholder}</span>
      );
    }
    return <span className="text-gray-900">{value}</span>;
  };

  // Fonction pour vérifier si une valeur semble être des données de test
  const isTestData = (value: string | undefined | null): boolean => {
    if (!value) return false;
    
    // Patterns spécifiques pour des données de test
    const testPatterns = [
      /^[a-z]+[0-9]+$/,                    // ex: "kevmammellolnm123"
      /^[0-9]{3,5}$/,                      // ex: "123", "12345" (trop court pour être un vrai numéro)
      /^[0-9]{11,}$/,                      // ex: "123456789012345" (trop long pour être un NEQ/SIRET)
      /^(111|222|333|444|555|666|777|888|999)[0-9]*$/, // patterns répétitifs
      /^[a-z]{10,}$/,                      // ex: "asdkifnsdqwerty" (10 lettres ou plus sans majuscules)
      /uwer|elelele|test|fake|example|admin/, // patterns spécifiques de test (retiré "234")
      /^(user|client|test)\d+$/,           // ex: "user1", "test123"
      /qwerty|azerty|keyboard/,            // patterns de clavier
      /lorem|ipsum|dolor/,                 // lorem ipsum
      /^1234567890$/                       // NEQ de test de 10 chiffres
    ];
    
    return testPatterns.some(pattern => pattern.test(value.toLowerCase()));
  };

  // Fonction améliorée pour l'affichage avec détection de données de test
  const displayValueSmart = (value: string | undefined | null, fieldName: string, placeholder: string = 'Non renseigné') => {
    if (!value || value.trim() === '' || isTestData(value)) {
      return (
        <div className="flex items-center space-x-2">
          <span className="text-gray-500 italic">{placeholder}</span>
          {isTestData(value) && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
              Données à compléter
            </span>
          )}
        </div>
      );
    }
    return <span className="text-gray-900">{value}</span>;
  };

  useEffect(() => {
    const loadData = async () => {
      await loadUserProfile();
      await loadAccountData();
    };
    
    loadData();
  }, []);

  const loadAccountData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.log('Pas de token, utilisation de données vides');
        setOrders([]);
        return;
      }

      // Charger les vraies commandes depuis l'API
      try {
        const response = await fetch('http://localhost:3001/api/orders', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const ordersData = await response.json();
          console.log('Commandes chargées depuis l\'API:', ordersData);
          
          // Mapper les données API vers le format attendu par le composant
          const mappedOrders = ordersData.map((order: any) => ({
            id: order.id,
            userId: order.userId,
            customerEmail: order.customerEmail || user?.email || '',
            status: order.status || 'pending',
            total: order.total,
            createdAt: order.createdAt,
            orderItems: (order.items || []).map((item: any) => ({
              ...item,
              name: item.productName || item.name, // Convertir productName en name
              productName: item.productName, // Garder aussi l'original pour compatibilité
            })),
            shippingAddress: {
              name: order.shippingName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
              address: order.shippingAddress || user?.address || '123 Rue Example',
              city: order.shippingCity || user?.city || 'Montréal',
              postalCode: order.shippingPostalCode || user?.postalCode || 'H1H 1H1',
              country: 'Canada',
              phone: order.shippingPhone || user?.phone || '+1 514-123-4567'
            }
          }));
          
          console.log('Orders mappés:', mappedOrders); // Debug log
          
          setOrders(mappedOrders);
        } else {
          throw new Error(`Erreur API: ${response.status}`);
        }
      } catch (apiError) {
        console.warn('API non disponible, aucune commande affichée:', apiError);
        
        // Si l'API ne fonctionne pas, on affiche un message vide plutôt que des données fausses
        setOrders([]);
        showNotification('Impossible de charger les commandes pour le moment', 'warning');
      }
      
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      showNotification('Erreur lors du chargement des données', 'error');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        showNotification('Erreur: Token d\'authentification manquant', 'error');
        return;
      }

      // Essayer de sauvegarder via l'API
      try {
        const response = await fetch('http://localhost:3001/api/profile', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          const updatedProfile = await response.json();
          setUserProfile(updatedProfile);
          showNotification('Profil mis à jour avec succès', 'success');
        } else {
          throw new Error('Erreur API');
        }
      } catch (apiError) {
        // Fallback: mise à jour du localStorage si l'API n'est pas disponible
        console.warn('API non disponible, mise à jour du localStorage:', apiError);
        
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = {
          ...currentUser,
          ...formData
        };
        
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUserProfile(updatedUser);
        showNotification('Profil mis à jour localement avec succès', 'success');
      }
      
      setIsEditing(false);
      
      // Recharger le profil pour s'assurer que les données sont à jour
      await loadUserProfile();
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      showNotification('Erreur lors de la mise à jour du profil', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleViewInvoice = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showNotification('Vous devez être connecté pour voir les factures', 'error');
        return;
      }

      const response = await fetch(`http://localhost:3001/api/orders/${orderId}/invoice`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const invoice = await response.json();
        setOrderInvoice(invoice);
        setShowInvoice(true);
      } else if (response.status === 401) {
        showNotification('Session expirée. Veuillez vous reconnecter.', 'error');
      } else if (response.status === 404) {
        showNotification('Aucune facture trouvée pour cette commande', 'warning');
      } else {
        showNotification('Erreur lors de la récupération de la facture', 'error');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de la facture:', error);
      showNotification('Erreur lors de la récupération de la facture', 'error');
    }
  };

  const handlePrintInvoice = (downloadMode = false) => {
    if (!orderInvoice) return;

    try {
      const printContent = document.getElementById('invoice-print-content');
      if (!printContent) {
        showNotification('Erreur: Impossible de trouver le contenu de la facture', 'error');
        return;
      }

      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Facture ${orderInvoice.invoiceNumber}</title>
            <style>
              body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
              @media print {
                body { margin: 0; padding: 0; }
                @page { margin: 0; size: A4; }
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  ${downloadMode ? 'setTimeout(() => window.close(), 1000);' : ''}
                }, 500);
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (error) {
      console.error('Erreur lors de l\'impression/téléchargement:', error);
      showNotification(`Erreur lors de ${downloadMode ? 'téléchargement' : 'impression'} de la facture`, 'error');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-600 bg-green-50';
      case 'shipped': return 'text-blue-600 bg-blue-50';
      case 'processing': return 'text-yellow-600 bg-yellow-50';
      case 'pending': return 'text-orange-600 bg-orange-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered': return 'Livrée';
      case 'shipped': return 'Expédiée';
      case 'processing': return 'En traitement';
      case 'pending': return 'En attente';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  // Calculs des statistiques
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => ['pending', 'processing'].includes(order.status)).length;

  // Utiliser userProfile s'il est disponible, sinon fallback vers user
  const currentUser = userProfile || user;

  // Vérifier l'accès à l'onglet documents selon le rôle
  useEffect(() => {
    if (activeTab === 'documents' && currentUser?.role !== 'admin') {
      setActiveTab('overview');
    }
  }, [activeTab, currentUser?.role]);

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          {loading ? (
            <div>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Chargement du profil...</p>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Accès non autorisé</h2>
              <p className="text-gray-600">Veuillez vous connecter pour accéder à votre compte.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Onglets disponibles selon le rôle utilisateur
  const baseTabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'orders', label: 'Commandes', icon: Package },
    { id: 'preferences', label: 'Préférences', icon: Settings }
  ];

  // Ajouter l'onglet Documents uniquement pour les administrateurs
  const tabs = currentUser?.role === 'admin' 
    ? [...baseTabs, { id: 'documents', label: 'Documents', icon: FileText }]
    : baseTabs;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Compte</h1>
            <p className="text-gray-600 mt-2">
              Gérez votre compte professionnel et vos commandes
            </p>
          </div>
          {(isTestData(currentUser?.firstName) || isTestData(currentUser?.lastName) || isTestData(currentUser?.company) || isTestData(currentUser?.phone)) && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-sm">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Edit className="h-5 w-5 text-amber-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-amber-800">
                    Profil incomplet
                  </h3>
                  <div className="mt-2 text-sm text-amber-700">
                    <p>Votre profil contient des données de test. Complétez-le pour une meilleure expérience.</p>
                  </div>
                  <div className="mt-3">
                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setIsEditing(true);
                      }}
                      className="text-sm bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1 rounded-md transition-colors"
                    >
                      Compléter maintenant
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation par onglets */}
      <div className="mb-8">
        <nav className="flex space-x-8 border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Cartes de statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingBag className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Commandes</p>
                  <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">En Cours</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingOrders}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Informations du compte */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informations personnelles */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Informations du Compte</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <User className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    {displayValueSmart(`${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim(), 'fullName', 'Nom complet non renseigné')}
                  </div>
                </div>
                <div className="flex items-start">
                  <Mail className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    {displayValueSmart(currentUser.email, 'email', 'Email non renseigné')}
                  </div>
                </div>
                <div className="flex items-start">
                  <Building className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    {displayValueSmart(currentUser.company, 'company', 'Entreprise non renseignée')}
                  </div>
                </div>
                <div className="flex items-center">
                  <CheckCircle className={`h-5 w-5 mr-3 ${currentUser.isValidated ? 'text-green-400' : 'text-yellow-400'}`} />
                  <span className="text-gray-900">
                    Compte {currentUser.isValidated ? 'Validé' : 'En attente de validation'}
                  </span>
                </div>
                {(isTestData(currentUser.firstName) || isTestData(currentUser.lastName) || isTestData(currentUser.company) || isTestData(currentUser.phone)) && (
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Edit className="h-4 w-4 text-amber-600" />
                      </div>
                      <div className="ml-2">
                        <p className="text-sm text-amber-800">
                          <span className="font-medium">Profil à compléter :</span> Certaines informations semblent être des données de test.
                        </p>
                        <button 
                          onClick={() => setActiveTab('profile')}
                          className="mt-1 text-xs text-amber-700 hover:text-amber-900 underline"
                        >
                          Modifier mon profil
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Commandes récentes */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Commandes Récentes</h3>
                <button
                  onClick={() => setIsOrderHistoryOpen(true)}
                  className="inline-flex items-center px-3 py-1 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <History className="h-4 w-4 mr-1" />
                  Historique complet
                </button>
              </div>
              <div className="space-y-3">
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Commande #{order.id}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('fr-CA')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{order.total.toFixed(2)} CAD</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setActiveTab('orders')}
                className="mt-4 w-full text-center text-sm text-blue-600 hover:text-blue-800"
              >
                Voir toutes les commandes →
              </button>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Actions Rapides</h3>
            <div className={`grid gap-4 ${currentUser?.role === 'admin' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'}`}>
              <button
                onClick={() => setActiveTab('orders')}
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <Package className="h-8 w-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Mes Commandes</span>
              </button>
              
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('documents')}
                  className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <FileText className="h-8 w-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Documents</span>
                </button>
              )}
              
              <button
                onClick={() => setActiveTab('preferences')}
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <Settings className="h-8 w-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Préférences</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Informations du Profil</h3>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  <Edit className="h-4 w-4" />
                  <span>Modifier</span>
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveProfile}
                    className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Save className="h-4 w-4" />
                    <span>Sauvegarder</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <X className="h-4 w-4" />
                    <span>Annuler</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Entrez votre prénom"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.firstName, 'firstName', 'Prénom non renseigné')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Entrez votre nom"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.lastName, 'lastName', 'Nom non renseigné')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Entrez votre email"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.email, 'email', 'Email non renseigné')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: 514-555-1234"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.phone, 'phone', 'Téléphone non renseigné')}</div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Entreprise</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nom de votre entreprise"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.company, 'company', 'Entreprise non renseignée')}</div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Adresse complète"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.address, 'address', 'Adresse non renseignée')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ville"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.city, 'city', 'Ville non renseignée')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                {isEditing ? (
                  <select
                    value={formData.province}
                    onChange={(e) => handleInputChange('province', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Sélectionner une province</option>
                    <option value="QC">Québec</option>
                    <option value="ON">Ontario</option>
                    <option value="BC">Colombie-Britannique</option>
                    <option value="AB">Alberta</option>
                    <option value="MB">Manitoba</option>
                    <option value="SK">Saskatchewan</option>
                    <option value="NS">Nouvelle-Écosse</option>
                    <option value="NB">Nouveau-Brunswick</option>
                    <option value="NL">Terre-Neuve-et-Labrador</option>
                    <option value="PE">Île-du-Prince-Édouard</option>
                    <option value="NT">Territoires du Nord-Ouest</option>
                    <option value="NU">Nunavut</option>
                    <option value="YT">Yukon</option>
                  </select>
                ) : (
                  <div>{displayValueSmart(currentUser.province, 'province', 'Province non renseignée')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Code Postal</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: H1A 1A1"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.postalCode, 'postalCode', 'Code postal non renseigné')}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">NEQ</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.neq}
                    onChange={(e) => handleInputChange('neq', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Numéro d'entreprise du Québec"
                  />
                ) : (
                  <div>{displayValueSmart(currentUser.neq, 'neq', 'NEQ non renseigné')}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Historique des Commandes</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Commande
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Package className="h-5 w-5 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              #{order.id}
                            </div>
                            <div className="text-sm text-gray-500">
                              {order.orderItems?.length || 0} articles
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(order.createdAt).toLocaleDateString('fr-CA')}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleTimeString('fr-CA', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.total.toFixed(2)} CAD
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => {
                              setSelectedOrderDetails(order);
                            }}
                            className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                          >
                            <Eye className="h-4 w-4" />
                            <span>Détails</span>
                          </button>
                          <button 
                            onClick={() => setIsOrderHistoryOpen(true)}
                            className="text-green-600 hover:text-green-800 flex items-center space-x-1"
                          >
                            <Package className="h-4 w-4" />
                            <span>Historique</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {orders.length === 0 && (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-sm font-medium text-gray-900 mb-2">Aucune commande</h3>
                <p className="text-sm text-gray-500">Vous n'avez pas encore passé de commande.</p>
              </div>
            )}
          </div>

          {/* Détails de commande */}
          {orders.map((order) => (
            <div key={`details-${order.id}`} className="bg-white rounded-lg shadow-sm border">
              <div className="p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">
                  Détails de la commande #{order.id}
                </h4>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-3">Articles commandés</h5>
                    <div className="space-y-3">
                      {order.orderItems?.map((item, index) => (
                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">Quantité: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">
                              {(item.price * item.quantity).toFixed(2)} CAD
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.price.toFixed(2)} CAD / unité
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium text-gray-900 mb-3">Adresse de livraison</h5>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>{order.shippingAddress.name}</p>
                      <p>{order.shippingAddress.address}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                      <p>{order.shippingAddress.country}</p>
                      <p>{order.shippingAddress.phone}</p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex justify-between text-lg font-medium text-gray-900">
                        <span>Total</span>
                        <span>{order.total.toFixed(2)} CAD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'preferences' && (
        <PreferencesManager onSave={(preferences) => {
          console.log('Preferences saved:', preferences);
          showNotification('Préférences sauvegardées avec succès', 'success');
        }} />
      )}

      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Certificats et Licences</h3>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Certification ACIA</h4>
                      <p className="text-xs text-gray-500">Valide jusqu'au 31/12/2024</p>
                    </div>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    Actif
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Licence d'importation</h4>
                      <p className="text-xs text-gray-500">Valide jusqu'au 15/06/2024</p>
                    </div>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    Actif
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Historique des Commandes */}
      <OrderHistoryModal
        isOpen={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
        orders={orders}
      />

      {/* Modal Détails d'une commande individuelle */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Détails de la commande #{selectedOrderDetails.id}
              </h3>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Informations générales</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <p className="font-medium">{new Date(selectedOrderDetails.createdAt).toLocaleDateString('fr-CA')}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Statut:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ml-2 ${getStatusColor(selectedOrderDetails.status)}`}>
                        {getStatusText(selectedOrderDetails.status)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total:</span>
                      <p className="font-medium">{selectedOrderDetails.total.toFixed(2)} CAD</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Facture:</span>
                      <button
                        onClick={() => handleViewInvoice(selectedOrderDetails.id)}
                        className="inline-flex items-center px-3 py-1 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 ml-2"
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Voir Facture
                      </button>
                    </div>
                  </div>
                </div>

                {(selectedOrderDetails.items || selectedOrderDetails.orderItems) && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Articles commandés</h4>
                    <div className="space-y-2">
                      {(selectedOrderDetails.orderItems || selectedOrderDetails.items || []).map((item: any, index: number) => {
                        console.log('Item data:', item); // Debug log
                        
                        // Logique simplifiée maintenant que les données sont normalisées
                        const itemName = item.name || item.productName || (item.product?.name) || `Produit ${item.productId || item.product?.id || 'undefined'}`;
                        const itemPrice = item.price || item.product?.price || 0;
                        
                        return (
                          <div key={index} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                            <div>
                              <p className="font-medium">{itemName}</p>
                              <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                            </div>
                            <p className="font-medium">{(itemPrice * item.quantity).toFixed(2)} CAD</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Historique des Commandes */}
      <OrderHistoryModal
        isOpen={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
        orders={orders}
      />

      {/* Modal Facture */}
      {showInvoice && orderInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Facture {orderInvoice.invoiceNumber}
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePrintInvoice(false)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm"
                >
                  Imprimer
                </button>
                <button
                  onClick={() => handlePrintInvoice(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                >
                  Télécharger PDF
                </button>
                <button
                  onClick={() => setShowInvoice(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Invoice Content */}
            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div id="invoice-print-content">
                <InvoiceTemplate invoice={orderInvoice} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountPage;
