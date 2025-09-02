import React, { useState, useRef } from 'react';
import { Plus, X, Edit, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import { ProductVariant } from '../types';

interface VariantManagerProps {
  variants: ProductVariant[];
  onVariantsChange: (variants: ProductVariant[]) => void;
}

interface VariantFormData {
  name: string;
  sku: string;
  price: number;
  stock: number;
  attributes: { [key: string]: string };
  imageUrl: string;
}

const VariantManager: React.FC<VariantManagerProps> = ({
  variants,
  onVariantsChange
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [formData, setFormData] = useState<VariantFormData>({
    name: '',
    sku: '',
    price: 0,
    stock: 0,
    attributes: {},
    imageUrl: ''
  });
  const [newAttributeKey, setNewAttributeKey] = useState('');
  const [newAttributeValue, setNewAttributeValue] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      price: 0,
      stock: 0,
      attributes: {},
      imageUrl: ''
    });
    setNewAttributeKey('');
    setNewAttributeValue('');
  };

  const handleAddVariant = () => {
    if (!formData.name.trim()) return;

    const newVariant: ProductVariant = {
      id: Date.now(), // Temporary ID, will be replaced by backend
      productId: 0, // Will be set by parent
      name: formData.name,
      sku: formData.sku || undefined,
      price: formData.price || undefined,
      stock: formData.stock,
      attributes: { ...formData.attributes },
      imageUrl: formData.imageUrl || undefined
    };

    onVariantsChange([...variants, newVariant]);
    resetForm();
    setShowAddForm(false);
  };

  const handleUpdateVariant = () => {
    if (!editingVariant || !formData.name.trim()) return;

    const updatedVariants = variants.map(variant =>
      variant.id === editingVariant.id
        ? {
            ...variant,
            name: formData.name,
            sku: formData.sku || undefined,
            price: formData.price || undefined,
            stock: formData.stock,
            attributes: { ...formData.attributes },
            imageUrl: formData.imageUrl || undefined
          }
        : variant
    );

    onVariantsChange(updatedVariants);
    setEditingVariant(null);
    resetForm();
  };

  const handleDeleteVariant = (variantId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette variante ?')) {
      onVariantsChange(variants.filter(v => v.id !== variantId));
    }
  };

  const handleEditVariant = (variant: ProductVariant) => {
    setEditingVariant(variant);
    setFormData({
      name: variant.name,
      sku: variant.sku || '',
      price: variant.price || 0,
      stock: variant.stock,
      attributes: { ...variant.attributes },
      imageUrl: variant.imageUrl || ''
    });
  };

  const handleAddAttribute = () => {
    if (newAttributeKey.trim() && newAttributeValue.trim()) {
      setFormData(prev => ({
        ...prev,
        attributes: {
          ...prev.attributes,
          [newAttributeKey.trim()]: newAttributeValue.trim()
        }
      }));
      setNewAttributeKey('');
      setNewAttributeValue('');
    }
  };

  const handleRemoveAttribute = (key: string) => {
    setFormData(prev => {
      const newAttributes = { ...prev.attributes };
      delete newAttributes[key];
      return {
        ...prev,
        attributes: newAttributes
      };
    });
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide.');
      return;
    }

    // Vérifier la taille du fichier (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Le fichier est trop volumineux. Taille maximum: 5MB.');
      return;
    }

    setUploadingImage(true);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataUpload
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload');
      }

      const result = await response.json();
      setFormData(prev => ({ ...prev, imageUrl: result.imageUrl }));
    } catch (error) {
      console.error('Erreur upload:', error);
      alert('Erreur lors de l\'upload de l\'image. Veuillez réessayer.');
    } finally {
      setUploadingImage(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleImageUrlChange = (url: string) => {
    setFormData(prev => ({ ...prev, imageUrl: url }));
  };

  const cancelEdit = () => {
    setEditingVariant(null);
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Variantes du produit</h3>
          <p className="text-sm text-gray-500">
            Créez différentes variantes de ce produit (couleur, taille, etc.)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une variante
        </button>
      </div>

      {/* Existing Variants */}
      {variants.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900">Variantes existantes</h4>
          <div className="grid gap-4">
            {variants.map((variant) => (
              <div key={variant.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {variant.imageUrl && (
                      <img
                        src={variant.imageUrl}
                        alt={variant.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                    )}
                    <div>
                      <h5 className="text-sm font-medium text-gray-900">{variant.name}</h5>
                      <div className="text-sm text-gray-500">
                        {variant.sku && <span>SKU: {variant.sku}</span>}
                        {variant.price && <span className="ml-2">Prix: {variant.price.toFixed(2)} CAD</span>}
                        <span className="ml-2">Stock: {variant.stock}</span>
                      </div>
                      {Object.keys(variant.attributes).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(variant.attributes).map(([key, value]) => (
                            <span key={key} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                              {key}: {value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditVariant(variant)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Modifier"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteVariant(variant.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {(showAddForm || editingVariant) && (
        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
          <h4 className="text-md font-medium text-gray-900 mb-4">
            {editingVariant ? 'Modifier la variante' : 'Nouvelle variante'}
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom de la variante *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: Rouge - Petit"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SKU
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Code unique de la variante"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix (CAD)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Laisser vide pour utiliser le prix du produit"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock *
              </label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image de la variante
              </label>
              <div className="space-y-3">
                {/* Aperçu de l'image actuelle */}
                {formData.imageUrl && (
                  <div className="flex items-center space-x-4">
                    <img
                      src={formData.imageUrl}
                      alt="Aperçu"
                      className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                      onError={(e) => {
                        e.currentTarget.src = '/images/placeholder.jpg';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Supprimer
                    </button>
                  </div>
                )}

                {/* Options d'upload */}
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingImage}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {uploadingImage ? 'Upload en cours...' : 'Choisir un fichier'}
                    </button>
                    <span className="text-sm text-gray-500">ou</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => handleImageUrlChange(e.target.value)}
                      placeholder="https://exemple.com/image.jpg"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    <span className="text-sm text-gray-500">URL directe</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500">
                  Formats acceptés: JPG, PNG, GIF, WebP. Taille max: 5MB.
                </p>
              </div>
            </div>
          </div>

          {/* Attributes */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Attributs (couleur, taille, etc.)
            </label>

            {/* Existing attributes */}
            {Object.keys(formData.attributes).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(formData.attributes).map(([key, value]) => (
                  <div key={key} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                    <span>{key}: {value}</span>
                    <button
                      onClick={() => handleRemoveAttribute(key)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add new attribute */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={newAttributeKey}
                onChange={(e) => setNewAttributeKey(e.target.value)}
                placeholder="Nom de l'attribut (ex: Couleur)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
              <input
                type="text"
                value={newAttributeValue}
                onChange={(e) => setNewAttributeValue(e.target.value)}
                placeholder="Valeur (ex: Rouge)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddAttribute}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Ajouter
              </button>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={() => {
                if (editingVariant) {
                  cancelEdit();
                } else {
                  setShowAddForm(false);
                  resetForm();
                }
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={editingVariant ? handleUpdateVariant : handleAddVariant}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              {editingVariant ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </div>
      )}

      {variants.length === 0 && !showAddForm && (
        <div className="text-center py-8 text-gray-500">
          <p>Aucune variante créée pour ce produit.</p>
          <p className="text-sm">Cliquez sur "Ajouter une variante" pour commencer.</p>
        </div>
      )}
    </div>
  );
};

export default VariantManager;
