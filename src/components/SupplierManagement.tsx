import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, Phone, Mail, MapPin, 
  Package, X
} from 'lucide-react';
import { Product } from '../types';

interface Supplier {
  id: number;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  website?: string;
  notes?: string;
  paymentTerms?: string;
  deliveryTime?: number; // en jours
  minOrderAmount?: number;
  isActive: boolean;
  createdAt: string;
}

interface SupplierManagementProps {
  products: Product[];
}

const SupplierManagement: React.FC<SupplierManagementProps> = ({ products }) => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [newSupplier, setNewSupplier] = useState<Partial<Supplier>>({
    name: '',
    contact: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Canada',
    website: '',
    notes: '',
    paymentTerms: '',
    deliveryTime: 7,
    minOrderAmount: 0,
    isActive: true
  });

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    // Simuler des données de fournisseurs
    const mockSuppliers: Supplier[] = [
      {
        id: 1,
        name: 'Aquarium Plus Inc.',
        contact: 'Jean Dupont',
        email: 'commandes@aquariumplus.ca',
        phone: '514-555-0123',
        address: '123 Rue des Poissons',
        city: 'Montréal',
        postalCode: 'H1A 2B3',
        country: 'Canada',
        website: 'www.aquariumplus.ca',
        notes: 'Fournisseur principal pour les poissons tropicaux',
        paymentTerms: 'Net 30',
        deliveryTime: 5,
        minOrderAmount: 200,
        isActive: true,
        createdAt: '2024-01-01'
      },
      {
        id: 2,
        name: 'Plants & More',
        contact: 'Marie Tremblay',
        email: 'info@plantsmore.com',
        phone: '450-555-0456',
        address: '456 Boulevard Vert',
        city: 'Laval',
        postalCode: 'H7G 1J2',
        country: 'Canada',
        website: 'www.plantsmore.com',
        notes: 'Spécialisé dans les plantes aquatiques',
        paymentTerms: 'Net 15',
        deliveryTime: 3,
        minOrderAmount: 150,
        isActive: true,
        createdAt: '2024-01-15'
      },
      {
        id: 3,
        name: 'Tropical Fish Supply',
        contact: 'Robert Johnson',
        email: 'orders@tropicalfish.com',
        phone: '416-555-0789',
        address: '789 Fish Street',
        city: 'Toronto',
        postalCode: 'M5V 2A1',
        country: 'Canada',
        notes: 'Fournisseur secondaire pour backup',
        paymentTerms: 'COD',
        deliveryTime: 7,
        minOrderAmount: 300,
        isActive: false,
        createdAt: '2023-12-01'
      }
    ];
    setSuppliers(mockSuppliers);
  };

  const handleAddSupplier = async () => {
    try {
      const supplier: Supplier = {
        ...newSupplier as Supplier,
        id: Date.now(),
        createdAt: new Date().toISOString()
      };
      
      setSuppliers([...suppliers, supplier]);
      setShowAddSupplier(false);
      resetNewSupplier();
    } catch (error) {
      console.error('Error adding supplier:', error);
    }
  };

  const handleUpdateSupplier = async (supplier: Supplier) => {
    try {
      setSuppliers(suppliers.map(s => s.id === supplier.id ? supplier : s));
      setEditingSupplier(null);
    } catch (error) {
      console.error('Error updating supplier:', error);
    }
  };

  const handleDeleteSupplier = async (supplierId: number) => {
    const supplierProducts = products.filter(p => p.supplier === suppliers.find(s => s.id === supplierId)?.name);
    
    if (supplierProducts.length > 0) {
      if (!confirm(`Ce fournisseur a ${supplierProducts.length} produit(s) associé(s). Êtes-vous sûr de vouloir le supprimer ?`)) {
        return;
      }
    }

    try {
      setSuppliers(suppliers.filter(s => s.id !== supplierId));
    } catch (error) {
      console.error('Error deleting supplier:', error);
    }
  };

  const resetNewSupplier = () => {
    setNewSupplier({
      name: '',
      contact: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      country: 'Canada',
      website: '',
      notes: '',
      paymentTerms: '',
      deliveryTime: 7,
      minOrderAmount: 0,
      isActive: true
    });
  };

  const getSupplierProducts = (supplierName: string) => {
    return products.filter(p => p.supplier === supplierName);
  };

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Fournisseurs</h2>
          <p className="text-sm text-gray-600">
            Gérez vos fournisseurs et leurs informations de contact
          </p>
        </div>
        
        <button
          onClick={() => setShowAddSupplier(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouveau Fournisseur
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher un fournisseur..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2 w-full max-w-md border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredSuppliers.map((supplier) => {
          const supplierProducts = getSupplierProducts(supplier.name);
          const totalValue = supplierProducts.reduce((sum, p) => sum + (p.stock * (p.supplierPrice || 0)), 0);
          
          return (
            <div key={supplier.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <h3 className="text-lg font-medium text-gray-900">{supplier.name}</h3>
                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      supplier.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {supplier.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingSupplier(supplier)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteSupplier(supplier.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>{supplier.contact}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <a href={`mailto:${supplier.email}`} className="text-blue-600 hover:underline">
                      {supplier.email}
                    </a>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <a href={`tel:${supplier.phone}`} className="text-blue-600 hover:underline">
                      {supplier.phone}
                    </a>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{supplier.city}, {supplier.postalCode}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Produits</p>
                      <p className="font-medium">{supplierProducts.length}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Valeur stock</p>
                      <p className="font-medium">{totalValue.toFixed(0)} CAD</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Délai livraison</p>
                      <p className="font-medium">{supplier.deliveryTime} jours</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Commande min</p>
                      <p className="font-medium">{supplier.minOrderAmount} CAD</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => setSelectedSupplier(supplier)}
                    className="w-full bg-gray-50 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-100"
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSuppliers.length === 0 && (
        <div className="text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun fournisseur trouvé</h3>
          <p className="mt-1 text-sm text-gray-500">
            Commencez par ajouter un nouveau fournisseur.
          </p>
        </div>
      )}

      {/* Add Supplier Modal */}
      {showAddSupplier && (
        <SupplierModal
          supplier={newSupplier}
          onSave={handleAddSupplier}
          onCancel={() => { setShowAddSupplier(false); resetNewSupplier(); }}
          isEditing={false}
        />
      )}

      {/* Edit Supplier Modal */}
      {editingSupplier && (
        <SupplierModal
          supplier={editingSupplier}
          onSave={handleUpdateSupplier}
          onCancel={() => setEditingSupplier(null)}
          isEditing={true}
        />
      )}

      {/* Supplier Details Modal */}
      {selectedSupplier && (
        <SupplierDetailsModal
          supplier={selectedSupplier}
          products={getSupplierProducts(selectedSupplier.name)}
          onClose={() => setSelectedSupplier(null)}
        />
      )}
    </div>
  );
};

// Supplier Form Modal
interface SupplierModalProps {
  supplier: Partial<Supplier>;
  onSave: (supplier: Supplier) => void;
  onCancel: () => void;
  isEditing: boolean;
}

const SupplierModal: React.FC<SupplierModalProps> = ({ supplier, onSave, onCancel, isEditing }) => {
  const [formData, setFormData] = useState(supplier);

  const handleSave = () => {
    if (!formData.name || !formData.contact || !formData.email) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    onSave(formData as Supplier);
  };

  const updateField = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {isEditing ? 'Modifier le fournisseur' : 'Ajouter un fournisseur'}
            </h3>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom de l'entreprise *
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Personne de contact *
                </label>
                <input
                  type="text"
                  value={formData.contact || ''}
                  onChange={(e) => updateField('contact', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Site web
                </label>
                <input
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => updateField('website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adresse
                </label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={formData.city || ''}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Code postal
                  </label>
                  <input
                    type="text"
                    value={formData.postalCode || ''}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conditions de paiement
                </label>
                <select
                  value={formData.paymentTerms || ''}
                  onChange={(e) => updateField('paymentTerms', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Sélectionner...</option>
                  <option value="COD">Paiement à la livraison</option>
                  <option value="Net 15">Net 15 jours</option>
                  <option value="Net 30">Net 30 jours</option>
                  <option value="Net 60">Net 60 jours</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Délai livraison (jours)
                  </label>
                  <input
                    type="number"
                    value={formData.deliveryTime || ''}
                    onChange={(e) => updateField('deliveryTime', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Commande minimum (CAD)
                  </label>
                  <input
                    type="number"
                    value={formData.minOrderAmount || ''}
                    onChange={(e) => updateField('minOrderAmount', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive || false}
                  onChange={(e) => updateField('isActive', e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                  Fournisseur actif
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 mt-4">
              Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => updateField('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              placeholder="Notes et informations supplémentaires..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              {isEditing ? 'Mettre à jour' : 'Créer le fournisseur'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Supplier Details Modal
interface SupplierDetailsModalProps {
  supplier: Supplier;
  products: Product[];
  onClose: () => void;
}

const SupplierDetailsModal: React.FC<SupplierDetailsModalProps> = ({ supplier, products, onClose }) => {
  const totalValue = products.reduce((sum, p) => sum + (p.stock * (p.supplierPrice || 0)), 0);
  const totalItems = products.reduce((sum, p) => sum + p.stock, 0);

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Détails - {supplier.name}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Supplier Info */}
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Informations de contact</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Contact:</span> {supplier.contact}</p>
                  <p><span className="font-medium">Email:</span> 
                    <a href={`mailto:${supplier.email}`} className="text-blue-600 hover:underline ml-1">
                      {supplier.email}
                    </a>
                  </p>
                  <p><span className="font-medium">Téléphone:</span> 
                    <a href={`tel:${supplier.phone}`} className="text-blue-600 hover:underline ml-1">
                      {supplier.phone}
                    </a>
                  </p>
                  {supplier.website && (
                    <p><span className="font-medium">Site web:</span> 
                      <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                        {supplier.website}
                      </a>
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Adresse</h4>
                <div className="text-sm">
                  <p>{supplier.address}</p>
                  <p>{supplier.city}, {supplier.postalCode}</p>
                  <p>{supplier.country}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Conditions commerciales</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Paiement:</span> {supplier.paymentTerms || 'Non défini'}</p>
                  <p><span className="font-medium">Délai livraison:</span> {supplier.deliveryTime} jours</p>
                  <p><span className="font-medium">Commande minimum:</span> {supplier.minOrderAmount} CAD</p>
                </div>
              </div>

              {supplier.notes && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Notes</h4>
                  <p className="text-sm text-gray-700">{supplier.notes}</p>
                </div>
              )}
            </div>

            {/* Products */}
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Résumé des produits</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{products.length}</p>
                    <p className="text-sm text-gray-600">Produits</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{totalItems}</p>
                    <p className="text-sm text-gray-600">Unités en stock</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{totalValue.toFixed(0)}</p>
                    <p className="text-sm text-gray-600">CAD de stock</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Produits fournis</h4>
                <div className="max-h-96 overflow-y-auto">
                  {products.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">Aucun produit associé</p>
                  ) : (
                    <div className="space-y-2">
                      {products.map(product => (
                        <div key={product.id} className="flex items-center justify-between p-3 bg-white border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <img
                              src={product.imageUrl || '/images/larguer-les-amar-logo.png'}
                              alt={product.name}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{product.name}</p>
                              <p className="text-xs text-gray-500">{product.category}</p>
                            </div>
                          </div>
                          <div className="text-right text-sm">
                            <p className="text-gray-900">Stock: {product.stock}</p>
                            <p className="text-gray-500">{product.supplierPrice?.toFixed(2) || 'N/A'} CAD</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierManagement;
