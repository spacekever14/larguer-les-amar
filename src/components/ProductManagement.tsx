import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, Filter, Download,
  Star, AlertTriangle, X, FileText, Image as ImageIcon, Tag
} from 'lucide-react';
import { Product, ProductFilter, CustomCategory } from '../types';
import { productsApi } from '../services/api';
import ImportExport from './ImportExport';
import CategoryManager from './CategoryManager';
import ImageUploader from './ImageUploader';
import PriceTierManager from './PriceTierManager';
import VariantManager from './VariantManager';
import { getImageUrl, getImageFallback } from '../utils/imageUtils';

interface ProductManagementProps {
  products: Product[];
  onProductsChange: () => void;
}

// --- Helper validation & normalization utilities ---
interface ValidationErrors { [key: string]: string }

const slugify = (value: string) => value.toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '');

const prepareProductPayload = (raw: Partial<Product>, customCategories: CustomCategory[]): Partial<Product> => {
  const product: Partial<Product> = { ...raw };

  // Trim simple string fields
  ['name','description','sku','barcode','slug','subcategory','fishSize','metaTitle','metaDescription','notes'].forEach(f => {
    if ((product as any)[f] && typeof (product as any)[f] === 'string') {
      (product as any)[f] = (product as any)[f].trim();
    }
  });

  if (!product.name) product.name = '';

  // SKU generation
  if (!product.sku) {
    const categoryPrefix = product.customCategoryId ?
      customCategories.find(c => c.id === product.customCategoryId)?.name.substring(0,3).toUpperCase() || 'PRD' : 'PRD';
    product.sku = `${categoryPrefix}${Date.now().toString().slice(-6)}`;
  }

  // Slug generation
  if (!product.slug && product.name) {
    product.slug = slugify(product.name);
  }

  // Margin calculation
  if (typeof product.price === 'number' && product.price > 0 && typeof product.supplierPrice === 'number' && product.supplierPrice >= 0) {
    product.margin = ((product.price - product.supplierPrice) / product.price) * 100;
  }

  // Defaults
  if (product.lowStockThreshold === undefined) product.lowStockThreshold = 10;
  if (product.status === undefined) product.status = 'active';
  if (!Array.isArray(product.tags)) product.tags = [];
  if (!Array.isArray(product.priceTiers)) product.priceTiers = [];

  // Image fallback
  if (!product.imageUrl) {
    if (Array.isArray(product.images) && product.images.length > 0) {
      product.imageUrl = product.images[0];
    }
  }

  // Legacy field mapping for backward compatibility (if some UI relies on category name)
  if (product.customCategoryId) {
    const cat = customCategories.find(c => c.id === product.customCategoryId);
    (product as any).category = cat ? cat.name : 'divers';
  } else {
    (product as any).category = 'divers';
  }

  return product;
};

const validateProduct = (product: Partial<Product>): ValidationErrors => {
  const errors: ValidationErrors = {};
  if (!product.name || !product.name.trim()) errors.name = 'Le nom est requis';
  if (product.price === undefined || product.price === null || isNaN(product.price)) errors.price = 'Le prix est requis';
  else if (product.price <= 0) errors.price = 'Le prix doit être supérieur à 0';
  if (product.stock === undefined || product.stock === null || isNaN(product.stock)) errors.stock = 'Le stock est requis';
  else if (product.stock < 0) errors.stock = 'Le stock ne peut pas être négatif';
  if (!product.customCategoryId) errors.customCategoryId = 'La catégorie est requise';
  if (product.supplierPrice !== undefined && product.price !== undefined && product.supplierPrice > product.price) {
    errors.supplierPrice = 'Le prix fournisseur dépasse le prix de vente';
  }
  return errors;
};

const ProductManagement: React.FC<ProductManagementProps> = ({ products, onProductsChange }) => {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filters, setFilters] = useState<ProductFilter>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(() => {
    const saved = localStorage.getItem('productManagement_currentPage');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [showImportExport, setShowImportExport] = useState(false);
  
  // Nouveaux états pour la gestion des catégories et images
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showImageUploader, setShowImageUploader] = useState(false);
  const [currentProductImages, setCurrentProductImages] = useState<string[]>([]);
  const [imageEditingProduct, setImageEditingProduct] = useState<Product | null>(null); // Produit dont on modifie les images
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [modalErrors, setModalErrors] = useState<Record<string,string>>({});
  
  const itemsPerPage = 20;

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    customCategoryId: '', // Utiliser customCategoryId au lieu de category/subcategory
    subcategory: '', // Sous-catégorie libre
    fishSize: '', // Taille du poisson
    stock: 0,
    lowStockThreshold: 10,
    status: 'active',
    sku: '',
    barcode: '',
    weight: 0,
    supplier: '',
    supplierPrice: 0,
    tags: [],
    featured: false,
    metaTitle: '',
    metaDescription: '',
    notes: '',
    hasVariants: false,
    variants: []
  });

  useEffect(() => {
    applyFilters();
  }, [products, filters, searchTerm, sortBy, sortOrder]);

  // Sauvegarder la page actuelle dans le localStorage
  useEffect(() => {
    localStorage.setItem('productManagement_currentPage', currentPage.toString());
  }, [currentPage]);

  // Ajuster la page actuelle si elle dépasse le nombre total de pages
  useEffect(() => {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredProducts.length, currentPage, itemsPerPage]);

  // Gestionnaire d'événement pour ouvrir l'uploader d'images
  useEffect(() => {
    const handleOpenImageUploader = (event: CustomEvent) => {
      const { product } = event.detail;
      setImageEditingProduct(product);
      setCurrentProductImages(product.images || (product.imageUrl ? [product.imageUrl] : []));
      setShowImageUploader(true);
    };

    window.addEventListener('openImageUploader', handleOpenImageUploader as EventListener);

    return () => {
      window.removeEventListener('openImageUploader', handleOpenImageUploader as EventListener);
    };
  }, []);

  const applyFilters = () => {
    let filtered = [...products];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Category filter (catégories personnalisées)
    if (filters.category) {
      filtered = filtered.filter(product => product.customCategoryId === filters.category);
    }

    // Les sous-catégories ne sont plus utilisées avec les catégories personnalisées

    // Status filter
    if (filters.status) {
      filtered = filtered.filter(product => product.status === filters.status);
    }

    // Price range filter
    if (filters.minPrice !== undefined) {
      filtered = filtered.filter(product => product.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter(product => product.price <= filters.maxPrice!);
    }

    // Stock filter
    if (filters.inStock) {
      filtered = filtered.filter(product => product.stock > 0);
    }

    // Featured filter
    if (filters.featured) {
      filtered = filtered.filter(product => product.featured);
    }

    // Supplier filter
    if (filters.supplier) {
      filtered = filtered.filter(product => product.supplier === filters.supplier);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Product];
      let bValue: any = b[sortBy as keyof Product];

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue?.toLowerCase() || '';
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredProducts(filtered);
  };

  const handleAddProduct = async (productData?: Partial<Product>) => {
    try {
      // Utiliser les données du formulaire si fournies, sinon newProduct
      const dataToUse = productData || newProduct;
      const prepared = prepareProductPayload(dataToUse, customCategories);
      const errors = validateProduct(prepared);
      if (Object.keys(errors).length) {
        setModalErrors(errors);
        return; // don't submit
      }
      // Ensure minimal shape for API typings
      const minimal = {
        name: prepared.name || '',
        description: prepared.description || '',
        price: prepared.price || 0,
        stock: prepared.stock || 0,
        lowStockThreshold: prepared.lowStockThreshold || 10,
        category: (prepared as any).category || 'divers',
        imageUrl: prepared.imageUrl
      };
  await productsApi.create({ ...prepared, ...minimal });
      onProductsChange();
      setShowAddProduct(false);
      resetNewProduct();
      setModalErrors({});
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const handleUpdateProduct = async (productId: number, updatedData: Partial<Product>) => {
    try {
      // Merge current editing product with updates for accurate recalculations
      const merged: Partial<Product> = { ...editingProduct, ...updatedData };
      const prepared = prepareProductPayload(merged, customCategories);
      const errors = validateProduct(prepared);
      if (Object.keys(errors).length) {
        setModalErrors(errors);
        return;
      }
      await productsApi.update(productId, prepared);
      onProductsChange();
      setEditingProduct(null);
      setModalErrors({});
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        await productsApi.delete(productId);
        onProductsChange();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedProducts.length === 0) return;
    switch (action) {
      case 'delete':
        if (confirm(`Supprimer ${selectedProducts.length} produit(s) sélectionné(s) ?`)) {
          for (const productId of selectedProducts) {
            await productsApi.delete(productId);
          }
          onProductsChange();
          setSelectedProducts([]);
        }
        break;
      case 'activate':
        for (const productId of selectedProducts) {
          await productsApi.update(productId, { status: 'active' });
        }
        onProductsChange();
        setSelectedProducts([]);
        break;
      case 'deactivate':
        for (const productId of selectedProducts) {
          await productsApi.update(productId, { status: 'inactive' });
        }
        onProductsChange();
        setSelectedProducts([]);
        break;
      case 'feature':
        for (const productId of selectedProducts) {
          await productsApi.update(productId, { featured: true });
        }
        onProductsChange();
        setSelectedProducts([]);
        break;
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('Supprimer TOUS les produits ? Cette action est irréversible.')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:3001/api/products', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      onProductsChange();
      setSelectedProducts([]);
    } catch (e) {
      console.error('Erreur suppression totale produits', e);
    }
  };

  const resetNewProduct = () => {
    setNewProduct({
      name: '',
      description: '',
      price: 0,
      customCategoryId: '', // Utiliser customCategoryId au lieu de category/subcategory
      subcategory: '', // Sous-catégorie libre
      fishSize: '', // Taille du poisson
      stock: 0,
      lowStockThreshold: 10,
      status: 'active',
      sku: '',
      barcode: '',
      weight: 0,
      supplier: '',
      supplierPrice: 0,
      tags: [],
      featured: false,
      metaTitle: '',
      metaDescription: '',
      notes: '',
      hasVariants: false,
      variants: []
    });
  };

  const exportToCSV = () => {
    const headers = [
  'SKU', 'Nom', 'Description', 'Catégorie', 'Sous-catégorie', 'Taille', 'Prix', 'Stock', 
  'Seuil d\'alerte', 'Statut', 'Fournisseur', 'Prix fournisseur', 'Marge (%)'
    ];
    
    const csvContent = [
      headers.join(','),
      ...filteredProducts.map(product => [
        product.sku || '',
        `"${product.name}"`,
        `"${product.description || ''}"`,
        getCategoryDisplayName(product), // Utiliser la fonction pour afficher le nom de la catégorie
        product.subcategory || '',
        product.fishSize || '',
        product.price,
        product.stock,
        product.lowStockThreshold || 10,
        product.status,
        product.supplier || '',
        product.supplierPrice || '',
        product.margin?.toFixed(2) || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produits_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Nouvelles fonctions pour la gestion des images et catégories
  const handleOpenImageUploader = (product?: Product) => {
    if (product) {
      setCurrentProductImages(product.images || []);
      setImageEditingProduct(product); // Utiliser le nouvel état séparé
    } else {
      setCurrentProductImages(newProduct.images || []);
      setImageEditingProduct(null);
    }
    setShowImageUploader(true);
  };

  const handleImagesChange = (images: string[]) => {
    setCurrentProductImages(images);
    
    if (imageEditingProduct) {
      // Mise à jour du produit en cours d'édition avec imageUrl automatique
      setImageEditingProduct({ 
        ...imageEditingProduct, 
        images,
        imageUrl: images.length > 0 ? images[0] : imageEditingProduct.imageUrl 
      });
    } else {
      // Mise à jour du nouveau produit avec imageUrl automatique
      setNewProduct({ 
        ...newProduct, 
        images,
        imageUrl: images.length > 0 ? images[0] : newProduct.imageUrl 
      });
    }
  };

  const handleCloseImageUploader = async () => {
    setShowImageUploader(false);

    // Si on a un produit en cours d'édition d'images, mettre à jour le formulaire
    if (imageEditingProduct && currentProductImages.length > 0) {
      // Rafraîchir les produits via le callback parent
      onProductsChange();
    }

    setImageEditingProduct(null);
    setCurrentProductImages([]);
  };

  const handleCategoriesChange = (categories: CustomCategory[]) => {
    setCustomCategories(categories);
    // Sauvegarder dans localStorage
    localStorage.setItem('customCategories', JSON.stringify(categories));
    // Notifier les autres composants du changement
    window.dispatchEvent(new CustomEvent('customCategoriesChanged', {
      detail: categories
    }));
    // Forcer le rafraîchissement des produits pour mettre à jour les catégories
    onProductsChange();
  };

  // Charger les catégories personnalisées au démarrage
  useEffect(() => {
    const loadCategories = () => {
      const saved = localStorage.getItem('customCategories');
      if (saved) {
        try {
          const loadedCategories = JSON.parse(saved);
          setCustomCategories(loadedCategories);

          // Migrer les produits existants vers les catégories personnalisées
          if (loadedCategories.length > 0 && products.length > 0) {
            migrateProductsToCategories();
          }
        } catch (error) {
          console.error('Erreur lors du chargement des catégories:', error);
          // En cas d'erreur, créer une catégorie par défaut
          const defaultCategories = [{
            id: 'cat_default',
            name: 'Produits Divers',
            description: 'Catégorie par défaut',
            icon: '📦',
            color: '#95a5a6',
            parentId: undefined,
            createdAt: new Date().toISOString()
          }];
          setCustomCategories(defaultCategories);
          localStorage.setItem('customCategories', JSON.stringify(defaultCategories));
        }
      } else {
        // Vérifier s'il y a des produits avec des customCategoryId dans la base de données
        const existingCategoryIds = new Set<string>();
        products.forEach(product => {
          if (product.customCategoryId && product.customCategoryId !== 'cat_default') {
            existingCategoryIds.add(product.customCategoryId);
          }
        });

        if (existingCategoryIds.size > 0) {
          // Créer des catégories pour les IDs existants
          const reconstructedCategories = Array.from(existingCategoryIds).map((id, index) => ({
            id,
            name: `Catégorie ${index + 1}`,
            description: `Catégorie reconstruite depuis la base de données`,
            icon: '📦',
            color: '#3498db',
            parentId: undefined,
            createdAt: new Date().toISOString()
          }));

          // Ajouter la catégorie par défaut
          reconstructedCategories.push({
            id: 'cat_default',
            name: 'Produits Divers',
            description: 'Catégorie par défaut',
            icon: '📦',
            color: '#95a5a6',
            parentId: undefined,
            createdAt: new Date().toISOString()
          });

          setCustomCategories(reconstructedCategories);
          localStorage.setItem('customCategories', JSON.stringify(reconstructedCategories));
        } else {
          // Créer une catégorie par défaut si aucune n'existe
          const defaultCategories = [{
            id: 'cat_default',
            name: 'Produits Divers',
            description: 'Catégorie par défaut',
            icon: '📦',
            color: '#95a5a6',
            parentId: undefined,
            createdAt: new Date().toISOString()
          }];
          setCustomCategories(defaultCategories);
          localStorage.setItem('customCategories', JSON.stringify(defaultCategories));
        }
      }
    };

    // Charger les catégories au démarrage
    loadCategories();

    // Écouter les changements dans localStorage (pour synchronisation entre onglets)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'customCategories') {
        loadCategories();
      }
    };

    // Écouter les événements personnalisés de changement de catégories
    const handleCustomCategoriesChanged = (e: CustomEvent) => {
      setCustomCategories(e.detail);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('customCategoriesChanged', handleCustomCategoriesChanged as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('customCategoriesChanged', handleCustomCategoriesChanged as EventListener);
    };
  }, []); // Retirer la dépendance à products.length

  // Recharger les catégories quand les produits changent (au cas où de nouveaux customCategoryId apparaissent)
  useEffect(() => {
    if (products.length > 0) {
      const existingCategoryIds = new Set<string>();
      products.forEach(product => {
        if (product.customCategoryId) {
          existingCategoryIds.add(product.customCategoryId);
        }
      });

      // Vérifier si nous avons des catégories dans localStorage
      const saved = localStorage.getItem('customCategories');
      if (saved) {
        try {
          const loadedCategories = JSON.parse(saved);
          const existingIds = new Set(loadedCategories.map((cat: any) => cat.id));

          // Si nous avons des customCategoryId qui ne correspondent pas à des catégories existantes
          const missingIds = Array.from(existingCategoryIds).filter(id => !existingIds.has(id));

          if (missingIds.length > 0) {
            // Ajouter les catégories manquantes
            const newCategories = missingIds.map((id, index) => ({
              id,
              name: `Catégorie ${loadedCategories.length + index + 1}`,
              description: `Catégorie créée automatiquement`,
              icon: '📦',
              color: '#3498db',
              parentId: undefined,
              createdAt: new Date().toISOString()
            }));

            const updatedCategories = [...loadedCategories, ...newCategories];
            setCustomCategories(updatedCategories);
            localStorage.setItem('customCategories', JSON.stringify(updatedCategories));
          }
        } catch (error) {
          // Ignorer les erreurs de parsing
        }
      }
    }
  }, [products]);

  // Migrer les produits quand ils sont chargés et que des catégories existent
  useEffect(() => {
    if (products.length > 0 && customCategories.length > 0) {
      migrateProductsToCategories();
    }
  }, [products.length, customCategories.length]);

  const migrateProductsToCategories = async () => {
    const productsToUpdate: Product[] = [];

    for (const product of products) {
      if (!product.customCategoryId) {
        // Assigner tous les produits sans catégorie à la catégorie par défaut
        const targetCategoryId = 'cat_default';

        // Marquer le produit pour mise à jour
        productsToUpdate.push({
          ...product,
          customCategoryId: targetCategoryId
        });
      }
    }

    // Mettre à jour les produits en lot
    if (productsToUpdate.length > 0) {
      try {
        for (const product of productsToUpdate) {
          await productsApi.update(product.id, { customCategoryId: product.customCategoryId });
        }
        onProductsChange(); // Rafraîchir la liste des produits
        console.log(`${productsToUpdate.length} produits migrés vers les catégories personnalisées`);
      } catch (error) {
        console.error('Erreur lors de la migration des produits:', error);
      }
    }
  };

  const getAllCategories = () => {
    // Retourner uniquement les catégories personnalisées principales (sans parent)
    return customCategories
      .filter(cat => !cat.parentId)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        isDefault: false,
        icon: cat.icon || '📦',
        color: cat.color || '#3498db'
      }));
  };

  const getCategoryDisplayName = (product: Product): string => {
    // Rechercher dans les catégories personnalisées uniquement
    let display = 'Aucune catégorie';
    if (product.customCategoryId) {
      const customCategory = customCategories.find(cat => cat.id === product.customCategoryId);
      if (customCategory) {
        display = customCategory.name;
      }
    }
    
    // Ajouter la sous-catégorie si elle existe
    if (product.subcategory) {
      display += ` > ${product.subcategory}`;
    }
    
    return display;
  };


  // Fonction pour obtenir l'affichage de la taille du poisson
  const getFishSizeDisplay = (product: Product): string => {
    if (product.fishSize) {
      // Icône générique pour la taille libre
      return `📏 ${product.fishSize}`;
    }
    return '';
  };

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'inactive': return 'Inactif';
      case 'draft': return 'Brouillon';
      case 'archived': return 'Archivé';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Produits</h2>
          <p className="text-sm text-gray-600">
            {filteredProducts.length} produit(s) affiché(s) sur {products.length} total
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtres
          </button>
          
          <button
            onClick={() => setShowImportExport(!showImportExport)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <FileText className="h-4 w-4 mr-2" />
            Import/Export
          </button>
          
          <button
            onClick={exportToCSV}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter CSV
          </button>
          
          <button
            onClick={() => setShowCategoryManager(true)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <Tag className="h-4 w-4 mr-2" />
            Catégories
          </button>
          
          <button
            onClick={() => { setModalErrors({}); setShowAddProduct(true); }}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau Produit
          </button>
          <button
            onClick={handleDeleteAll}
            className="inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
            title="Supprimer tous les produits"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Tout supprimer
          </button>
        </div>
      </div>

      {/* Search and filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, description, SKU ou tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="name">Trier par nom</option>
            <option value="price">Trier par prix</option>
            <option value="stock">Trier par stock</option>
            <option value="createdAt">Trier par date</option>
            <option value="category">Trier par catégorie</option>
          </select>
          
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        {/* Advanced filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              value={filters.category || ''}
              onChange={(e) => setFilters({ ...filters, category: e.target.value || undefined })}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Toutes les catégories</option>
              {customCategories.filter(cat => !cat.parentId).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined })}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
              <option value="draft">Brouillon</option>
              <option value="archived">Archivé</option>
            </select>

            <div className="flex space-x-2">
              <input
                type="number"
                placeholder="Prix min"
                value={filters.minPrice || ''}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full"
              />
              <input
                type="number"
                placeholder="Prix max"
                value={filters.maxPrice || ''}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })}
                className="px-3 py-2 border border-gray-300 rounded-md w-full"
              />
            </div>

            <div className="flex space-x-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.inStock || false}
                  onChange={(e) => setFilters({ ...filters, inStock: e.target.checked || undefined })}
                  className="mr-2"
                />
                En stock
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.featured || false}
                  onChange={(e) => setFilters({ ...filters, featured: e.target.checked || undefined })}
                  className="mr-2"
                />
                Vedette
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Import/Export section */}
      {showImportExport && (
        <ImportExport 
          products={products} 
          onProductsChange={onProductsChange}
        />
      )}

      {/* Bulk actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-blue-50 p-4 rounded-lg flex items-center justify-between">
          <span className="text-sm text-blue-700">
            {selectedProducts.length} produit(s) sélectionné(s)
          </span>
          <div className="flex space-x-2">
            <button
              onClick={() => handleBulkAction('activate')}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              Activer
            </button>
            <button
              onClick={() => handleBulkAction('deactivate')}
              className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
            >
              Désactiver
            </button>
            <button
              onClick={() => handleBulkAction('feature')}
              className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
            >
              Mettre en vedette
            </button>
            <button
              onClick={() => handleBulkAction('delete')}
              className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
            >
              Supprimer
            </button>
          </div>
        </div>
      )}

      {/* Products table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProducts(paginatedProducts.map(p => p.id));
                    } else {
                      setSelectedProducts([]);
                    }
                  }}
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Produit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SKU / Prix
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Marge
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tags
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedProducts.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts([...selectedProducts, product.id]);
                      } else {
                        setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                      }
                    }}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img
                        className="h-10 w-10 rounded-lg object-cover"
                        src={getImageUrl(product.imageUrl)}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.src = getImageFallback();
                        }}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                        {product.featured && (
                          <Star className="h-4 w-4 text-yellow-400 ml-2" />
                        )}
                        {product.hasVariants && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                            Variantes
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {getCategoryDisplayName(product)}
                      </div>
                      {product.fishSize && (
                        <div className="text-xs text-blue-600">
                          {getFishSizeDisplay(product)}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    SKU: {product.sku || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {product.price.toFixed(2)} CAD
                    {product.supplierPrice !== undefined && product.supplierPrice !== null && (
                      <span className="ml-2 text-xs text-gray-400">Fourn: {product.supplierPrice.toFixed(2)}</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-sm text-gray-900">
                      {product.hasVariants && product.variants 
                        ? product.variants.reduce((total, variant) => total + variant.stock, 0)
                        : product.stock
                      }
                    </div>
                    {((product.hasVariants && product.variants 
                      ? product.variants.reduce((total, variant) => total + variant.stock, 0)
                      : product.stock) <= (product.lowStockThreshold || 10)) && (
                      <AlertTriangle className="h-4 w-4 text-yellow-500 ml-2" />
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {product.hasVariants ? 'Stock total variantes' : `Seuil: ${product.lowStockThreshold || 10}`}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.margin !== undefined && product.margin !== null ? (
                    <span className={
                      `text-sm font-medium ${product.margin < 20 ? 'text-red-600' : product.margin < 40 ? 'text-yellow-600' : 'text-green-600'}`
                    }>
                      {product.margin.toFixed(1)}%
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.status)}`}>
                    {getStatusLabel(product.status)}
                  </span>
                  {product.featured && (
                    <div className="text-xs text-yellow-600 mt-1">Vedette</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1 max-w-[140px]">
                    {product.tags && product.tags.slice(0,4).map((tag,idx) => (
                      <span key={idx} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{tag}</span>
                    ))}
                    {product.tags && product.tags.length > 4 && (
                      <span className="text-xs text-gray-400">+{product.tags.length - 4}</span>
                    )}
                    {!product.tags?.length && <span className="text-xs text-gray-300">—</span>}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenImageUploader(product)}
                      className="text-green-600 hover:text-green-900"
                      title="Gérer les images"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => { setModalErrors({}); setEditingProduct(product); }}
                      className="text-blue-600 hover:text-blue-900"
                      title="Modifier"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Affichage {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filteredProducts.length)} sur {filteredProducts.length} résultats
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50"
            >
              Précédent
            </button>
            <span className="px-3 py-2 text-sm text-gray-700">
              Page {currentPage} sur {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <ProductModal
          product={newProduct}
          onSave={handleAddProduct}
          onCancel={() => { setShowAddProduct(false); resetNewProduct(); }}
          isEditing={false}
          getAllCategories={getAllCategories}
          customCategories={customCategories}
          errors={modalErrors}
          onClearError={(field) => setModalErrors(prev => { if (!prev[field]) return prev; const { [field]:_, ...rest } = prev; return rest; })}
        />
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <ProductModal
          product={editingProduct}
          onSave={(updatedProduct) => handleUpdateProduct(editingProduct.id, updatedProduct)}
          onCancel={() => setEditingProduct(null)}
          isEditing={true}
          getAllCategories={getAllCategories}
          customCategories={customCategories}
          errors={modalErrors}
          onClearError={(field) => setModalErrors(prev => { if (!prev[field]) return prev; const { [field]:_, ...rest } = prev; return rest; })}
        />
      )}

      {/* Category Manager Modal */}
      {showCategoryManager && (
        <CategoryManager
          categories={customCategories}
          onCategoriesChange={handleCategoriesChange}
          onClose={() => setShowCategoryManager(false)}
        />
      )}

      {/* Image Uploader Modal */}
      {showImageUploader && (
        <ImageUploader
          images={currentProductImages}
          onImagesChange={handleImagesChange}
          maxImages={5}
          onClose={handleCloseImageUploader}
          productId={imageEditingProduct?.id}
        />
      )}
    </div>
  );
};

// Product Modal Component
interface ProductModalProps {
  product: Partial<Product>;
  onSave: (product: Partial<Product>) => void;
  onCancel: () => void;
  isEditing: boolean;
  getAllCategories: () => Array<{id: string, name: string, isDefault: boolean, icon: string, color: string}>;
  customCategories: CustomCategory[];
  errors: Record<string,string>;
  onClearError: (field: string) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onSave,
  onCancel,
  isEditing,
  getAllCategories,
  customCategories,
  errors,
  onClearError
}) => {
  const [formData, setFormData] = useState(product);

  // Écouter les changements d'images depuis l'uploader
  useEffect(() => {
    const handleImageUpdate = (event: CustomEvent) => {
      const { imageUrl, images } = event.detail;
      setFormData(prev => ({
        ...prev,
        imageUrl: imageUrl,
        images: images
      }));
    };

    window.addEventListener('imageUpdated', handleImageUpdate as EventListener);

    return () => {
      window.removeEventListener('imageUpdated', handleImageUpdate as EventListener);
    };
  }, [product.id]); // Re-s'abonner quand le produit change

  const [activeTab, setActiveTab] = useState('basic');

  const allCategories = getAllCategories();
  const resolveSubcategories = (categoryId: string) => {
    const cat = customCategories.find(c => c.id === categoryId);
    if (cat && Array.isArray(cat.subcategories) && cat.subcategories.length) {
      return cat.subcategories;
    }
    return customCategories.filter(c => c.parentId === categoryId);
  };

  const handleSave = () => {
    onSave(formData);
  };

  const updateField = (field: string, value: any) => {
    if (errors[field]) onClearError(field);
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {isEditing ? 'Modifier le produit' : 'Ajouter un produit'}
            </h3>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'basic', label: 'Informations de base' },
                { id: 'pricing', label: 'Prix et Stock' },
                { id: 'variants', label: 'Variantes' },
                { id: 'seo', label: 'SEO et Marketing' },
                { id: 'advanced', label: 'Avancé' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom du produit *
                    </label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => updateField('name', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                      required
                    />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => updateField('description', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Image principale
                    </label>
                    <div className="flex items-center space-x-4">
                      {/* Aperçu de l'image */}
                      <div className="relative">
                        {formData.imageUrl ? (
                          <img
                            src={getImageUrl(formData.imageUrl)}
                            alt="Aperçu"
                            className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            onError={(e) => {
                              e.currentTarget.src = getImageFallback();
                            }}
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gray-100 border border-gray-300 rounded-lg flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Bouton pour ouvrir l'uploader */}
                      <button
                        type="button"
                        onClick={() => {
                          // Ouvrir l'uploader d'images
                          const event = new CustomEvent('openImageUploader', {
                            detail: { product: formData }
                          });
                          window.dispatchEvent(event);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                      >
                        {formData.imageUrl ? 'Modifier l\'image' : 'Ajouter une image'}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Image principale du produit (sera affichée dans le catalogue)
                    </p>
                  </div>

                  {/* Catégorie, Sous-catégorie et Taille */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Catégorie *
                      </label>
                      <select
                        value={formData.customCategoryId || ''}
                        onChange={(e) => {
                          updateField('customCategoryId', e.target.value);
                        }}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${errors.customCategoryId ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                        required
                      >
                        <option value="">Sélectionner une catégorie...</option>
                        
                        {/* Catégories personnalisées uniquement */}
                        {allCategories.map(cat => (
                          <option key={cat.id} value={cat.id}>
                            {cat.icon} {cat.name}
                          </option>
                        ))}
                      </select>
                      
                      {/* Indicateur visuel de la catégorie sélectionnée */}
                      {formData.customCategoryId && (
                        <div className="mt-2 flex items-center space-x-2">
                          {(() => {
                            const selectedCat = allCategories.find(cat => cat.id === formData.customCategoryId);
                            return selectedCat ? (
                              <div className="flex items-center space-x-2 text-sm">
                                <div 
                                  className="w-4 h-4 rounded-full" 
                                  style={{ backgroundColor: selectedCat.color }}
                                ></div>
                                <span className="text-gray-600">
                                  Catégorie personnalisée
                                </span>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      )}
                      {errors.customCategoryId && <p className="text-xs text-red-600 mt-1">{errors.customCategoryId}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sous-catégorie
                      </label>
                      <select
                        value={formData.subcategory || ''}
                        onChange={(e) => updateField('subcategory', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Aucune sous-catégorie</option>
                        {formData.customCategoryId && (() => {
                          const subs = resolveSubcategories(formData.customCategoryId);
                          if (subs.length > 0) {
                            return subs.map((subcat: any) => (
                              <option key={subcat.id} value={subcat.name}>
                                {subcat.name}
                              </option>
                            ));
                          }
                          return <option disabled>Aucune sous-catégorie disponible</option>;
                        })()}
                      </select>
                      <p className="mt-1 text-xs text-gray-500">
                        Sélectionner parmi les sous-catégories de la catégorie principale
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Taille
                      </label>
                      <input
                        type="text"
                        value={formData.fishSize || ''}
                        onChange={(e) => updateField('fishSize', e.target.value)}
                        placeholder="Ex: 5cm, 10-15cm, Large, XL..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Taille libre (peut être en cm, taille, etc.)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Statut
                    </label>
                    <select
                      value={formData.status || 'active'}
                      onChange={(e) => updateField('status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="active">Actif</option>
                      <option value="inactive">Inactif</option>
                      <option value="draft">Brouillon</option>
                      <option value="archived">Archivé</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={formData.sku || ''}
                      onChange={(e) => updateField('sku', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Généré automatiquement si vide"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Code-barres
                    </label>
                    <input
                      type="text"
                      value={formData.barcode || ''}
                      onChange={(e) => updateField('barcode', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Poids (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.weight || ''}
                      onChange={(e) => updateField('weight', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tags (séparés par des virgules)
                    </label>
                    <input
                      type="text"
                      value={formData.tags?.join(', ') || ''}
                      onChange={(e) => updateField('tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="aquarium, tropical, eau douce"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={formData.featured || false}
                      onChange={(e) => updateField('featured', e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor="featured" className="text-sm font-medium text-gray-700">
                      Produit vedette
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Tab */}
            {activeTab === 'pricing' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix de vente (CAD) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price || ''}
                      onChange={(e) => updateField('price', parseFloat(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${errors.price ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                      required
                    />
                    {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price}</p>}
                  </div>


                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix en promotion (CAD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.salePrice || ''}
                      onChange={(e) => updateField('salePrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Début promotion
                      </label>
                      <input
                        type="date"
                        value={formData.saleStartDate || ''}
                        onChange={(e) => updateField('saleStartDate', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fin promotion
                      </label>
                      <input
                        type="date"
                        value={formData.saleEndDate || ''}
                        onChange={(e) => updateField('saleEndDate', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock actuel *
                    </label>
                    <input
                      type="number"
                      value={formData.stock || ''}
                      onChange={(e) => updateField('stock', parseInt(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${errors.stock ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                      required
                    />
                    {errors.stock && <p className="text-xs text-red-600 mt-1">{errors.stock}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Seuil d'alerte stock
                    </label>
                    <input
                      type="number"
                      value={formData.lowStockThreshold || ''}
                      onChange={(e) => updateField('lowStockThreshold', parseInt(e.target.value) || 10)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Commande minimum
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minOrder ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateField('minOrder', value === '' ? undefined : Math.max(0, parseInt(value) || 0));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fournisseur
                    </label>
                    <input
                      type="text"
                      value={formData.supplier || ''}
                      onChange={(e) => updateField('supplier', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix d'achat fournisseur (CAD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.supplierPrice || ''}
                      onChange={(e) => updateField('supplierPrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                
                {/* Paliers de prix dégressifs - Pleine largeur */}
                <div className="md:col-span-2 mt-6">
                  <PriceTierManager
                    basePrice={formData.price || 0}
                    priceTiers={formData.priceTiers || []}
                    onPriceTiersChange={(tiers) => updateField('priceTiers', tiers)}
                    errors={errors}
                  />
                </div>
              </div>
            )}

            {/* Variants Tab */}
            {activeTab === 'variants' && (
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.hasVariants || false}
                      onChange={(e) => {
                        const hasVariants = e.target.checked;
                        updateField('hasVariants', hasVariants);
                        if (!hasVariants) {
                          updateField('variants', []);
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Ce produit a des variantes
                    </span>
                  </label>
                </div>

                {formData.hasVariants && (
                  <VariantManager
                    variants={formData.variants || []}
                    onVariantsChange={(variants) => updateField('variants', variants)}
                  />
                )}

                {!formData.hasVariants && (
                  <div className="text-center py-8 text-gray-500">
                    <p>Ce produit n'a pas de variantes.</p>
                    <p className="text-sm">Cochez la case ci-dessus pour activer les variantes.</p>
                  </div>
                )}
              </div>
            )}

            {/* SEO Tab */}
            {activeTab === 'seo' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL du produit (slug)
                  </label>
                  <input
                    type="text"
                    value={formData.slug || ''}
                    onChange={(e) => updateField('slug', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Généré automatiquement depuis le nom si vide"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Titre SEO
                  </label>
                  <input
                    type="text"
                    value={formData.metaTitle || ''}
                    onChange={(e) => updateField('metaTitle', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    maxLength={60}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {(formData.metaTitle || '').length}/60 caractères
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description SEO
                  </label>
                  <textarea
                    value={formData.metaDescription || ''}
                    onChange={(e) => updateField('metaDescription', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    maxLength={160}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {(formData.metaDescription || '').length}/160 caractères
                  </p>
                </div>
              </div>
            )}

            {/* Advanced Tab */}
            {activeTab === 'advanced' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes internes
                  </label>
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => updateField('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    rows={4}
                    placeholder="Notes visibles uniquement par l'équipe..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Longueur (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.dimensions?.length || ''}
                      onChange={(e) => updateField('dimensions', {
                        ...formData.dimensions,
                        length: parseFloat(e.target.value) || 0
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Largeur (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.dimensions?.width || ''}
                      onChange={(e) => updateField('dimensions', {
                        ...formData.dimensions,
                        width: parseFloat(e.target.value) || 0
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Hauteur (cm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.dimensions?.height || ''}
                      onChange={(e) => updateField('dimensions', {
                        ...formData.dimensions,
                        height: parseFloat(e.target.value) || 0
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de dernier réapprovisionnement
                  </label>
                  <input
                    type="date"
                    value={formData.lastRestockDate || ''}
                    onChange={(e) => updateField('lastRestockDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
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
              {isEditing ? 'Mettre à jour' : 'Créer le produit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
