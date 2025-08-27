import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Folder, 
  X, Save, Tag
} from 'lucide-react';
import { CustomCategory } from '../types';

interface CategoryManagerProps {
  categories: CustomCategory[];
  onCategoriesChange: (categories: CustomCategory[]) => void;
  onClose: () => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ 
  categories, 
  onCategoriesChange, 
  onClose 
}) => {
  const [localCategories, setLocalCategories] = useState<CustomCategory[]>(categories);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);
  
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    icon: '📦',
    color: '#3498db',
    parentId: ''
  });

  const iconOptions = [
    '🐠', '🐟', '🦐', '🌱', '🏠', '⚙️', 
    '🍽️', '💊', '💡', '🌊', '📦', '🎯',
    '🔧', '🎨', '⭐', '🔥', '💎', '🎪'
  ];

  const colorOptions = [
    '#e74c3c', '#3498db', '#e67e22', '#27ae60', 
    '#9b59b6', '#34495e', '#f39c12', '#1abc9c',
    '#f1c40f', '#95a5a6', '#e91e63', '#673ab7'
  ];

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  const generateId = () => {
    return `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleAddCategory = () => {
    if (!newCategory.name.trim()) return;

    const category: CustomCategory = {
      id: generateId(),
      name: newCategory.name.trim(),
      description: newCategory.description.trim(),
      icon: newCategory.icon,
      color: newCategory.color,
      parentId: newCategory.parentId || undefined,
      subcategories: [],
      createdAt: new Date().toISOString()
    };

    const updatedCategories = [...localCategories, category];
    setLocalCategories(updatedCategories);
    onCategoriesChange(updatedCategories);
    
    // Reset form
    setNewCategory({
      name: '',
      description: '',
      icon: '📦',
      color: '#3498db',
      parentId: ''
    });
    setShowAddCategory(false);
  };

  const handleEditCategory = (category: CustomCategory) => {
    setEditingCategory(category);
    setNewCategory({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '📦',
      color: category.color || '#3498db',
      parentId: category.parentId || ''
    });
  };

  const handleUpdateCategory = () => {
    if (!editingCategory || !newCategory.name.trim()) return;

    const updatedCategories = localCategories.map(cat => 
      cat.id === editingCategory.id 
        ? {
            ...cat,
            name: newCategory.name.trim(),
            description: newCategory.description.trim(),
            icon: newCategory.icon,
            color: newCategory.color,
            parentId: newCategory.parentId || undefined,
            updatedAt: new Date().toISOString()
          }
        : cat
    );

    setLocalCategories(updatedCategories);
    onCategoriesChange(updatedCategories);
    setEditingCategory(null);
    setNewCategory({
      name: '',
      description: '',
      icon: '📦',
      color: '#3498db',
      parentId: ''
    });
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      const updatedCategories = localCategories.filter(cat => 
        cat.id !== categoryId && cat.parentId !== categoryId
      );
      setLocalCategories(updatedCategories);
      onCategoriesChange(updatedCategories);
    }
  };

  const getMainCategories = () => {
    return localCategories.filter(cat => !cat.parentId);
  };

  const getSubcategories = (parentId: string) => {
    return localCategories.filter(cat => cat.parentId === parentId);
  };

  const renderCategoryForm = () => (
    <div className="bg-white p-6 rounded-lg border-2 border-blue-200 mb-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nom de la catégorie *
          </label>
          <input
            type="text"
            value={newCategory.name}
            onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Ex: Poissons tropicaux"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie parent
          </label>
          <select
            value={newCategory.parentId}
            onChange={(e) => setNewCategory({...newCategory, parentId: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Aucune (catégorie principale)</option>
            {getMainCategories().map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={newCategory.description}
            onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            rows={2}
            placeholder="Description de la catégorie..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Icône
          </label>
          <div className="flex flex-wrap gap-2">
            {iconOptions.map(icon => (
              <button
                key={icon}
                type="button"
                onClick={() => setNewCategory({...newCategory, icon})}
                className={`w-10 h-10 text-lg border-2 rounded-md transition-all ${
                  newCategory.icon === icon 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Couleur
          </label>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setNewCategory({...newCategory, color})}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  newCategory.color === color 
                    ? 'border-gray-800 scale-110' 
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex space-x-3 mt-6">
        <button
          onClick={editingCategory ? handleUpdateCategory : handleAddCategory}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
        >
          <Save className="h-4 w-4" />
          <span>{editingCategory ? 'Mettre à jour' : 'Ajouter'}</span>
        </button>
        
        <button
          onClick={() => {
            setShowAddCategory(false);
            setEditingCategory(null);
            setNewCategory({
              name: '',
              description: '',
              icon: '📦',
              color: '#3498db',
              parentId: ''
            });
          }}
          className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 flex items-center space-x-2"
        >
          <X className="h-4 w-4" />
          <span>Annuler</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-50 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Tag className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-800">
              Gestion des Catégories
            </h2>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddCategory(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Nouvelle catégorie</span>
            </button>
            
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {(showAddCategory || editingCategory) && renderCategoryForm()}

          {/* Categories List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Catégories existantes ({localCategories.length})
            </h3>

            {getMainCategories().length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune catégorie créée</p>
                <p className="text-sm">Cliquez sur "Nouvelle catégorie" pour commencer</p>
              </div>
            ) : (
              getMainCategories().map(category => (
                <div key={category.id} className="bg-white rounded-lg border shadow-sm">
                  {/* Main Category */}
                  <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-xl"
                        style={{ backgroundColor: category.color }}
                      >
                        {category.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">{category.name}</h4>
                        {category.description && (
                          <p className="text-sm text-gray-600">{category.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {getSubcategories(category.id).length} sous-catégories
                      </span>
                      <button
                        onClick={() => handleEditCategory(category)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Subcategories */}
                  {getSubcategories(category.id).length > 0 && (
                    <div className="p-4 bg-gray-50">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {getSubcategories(category.id).map(subcategory => (
                          <div 
                            key={subcategory.id} 
                            className="flex items-center justify-between bg-white p-3 rounded border"
                          >
                            <div className="flex items-center space-x-2">
                              <span className="text-lg">{subcategory.icon}</span>
                              <span className="text-sm font-medium">{subcategory.name}</span>
                            </div>
                            <div className="flex space-x-1">
                              <button
                                onClick={() => handleEditCategory(subcategory)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(subcategory.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
