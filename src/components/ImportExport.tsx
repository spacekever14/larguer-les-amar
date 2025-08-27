import React, { useState } from 'react';
import { Upload, Download, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { Product } from '../types';
import { productsApi } from '../services/api';

interface ImportExportProps {
  products: Product[];
  onProductsChange: () => void;
}

const ImportExport: React.FC<ImportExportProps> = ({ products, onProductsChange }) => {
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: number;
    errors: string[];
    warnings: string[];
  } | null>(null);
  const [showResults, setShowResults] = useState(false);

  const exportToCSV = () => {
    const headers = [
      'SKU',
      'Nom',
      'Description',
      'Catégorie',
      'Sous-catégorie',
      'Prix',
      'Prix de gros',
      'Prix promo',
      'Stock',
      'Seuil d\'alerte',
      'Commande min',
      'Statut',
      'Vedette',
      'Poids',
      'Longueur',
      'Largeur',
      'Hauteur',
      'Fournisseur',
      'Prix fournisseur',
      'Code-barres',
      'Tags',
      'URL Image',
      'Titre SEO',
      'Description SEO',
      'Slug',
      'Notes'
    ];
    
    const csvContent = [
      headers.join(','),
      ...products.map(product => [
        `"${product.sku || ''}"`,
        `"${product.name || ''}"`,
        `"${(product.description || '').replace(/"/g, '""')}"`,
        `"${product.category || ''}"`,
        `"${product.subcategory || ''}"`,
        product.price || 0,
        product.salePrice || '',
        product.stock || 0,
        product.lowStockThreshold || 10,
        product.minOrder || 1,
        `"${product.status || 'active'}"`,
        product.featured ? 'Oui' : 'Non',
        product.weight || '',
        product.dimensions?.length || '',
        product.dimensions?.width || '',
        product.dimensions?.height || '',
        `"${product.supplier || ''}"`,
        product.supplierPrice || '',
        `"${product.barcode || ''}"`,
        `"${product.tags?.join(';') || ''}"`,
        `"${product.imageUrl || ''}"`,
        `"${product.metaTitle || ''}"`,
        `"${(product.metaDescription || '').replace(/"/g, '""')}"`,
        `"${product.slug || ''}"`,
        `"${(product.notes || '').replace(/"/g, '""')}"`,
      ].join(','))
    ].join('\n');

    const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `produits_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadTemplate = () => {
    const headers = [
      'SKU',
      'Nom',
      'Description',
      'Catégorie',
      'Sous-catégorie',
      'Prix',
      'Prix de gros',
      'Prix promo',
      'Stock',
      'Seuil d\'alerte',
      'Commande min',
      'Statut',
      'Vedette',
      'Poids',
      'Longueur',
      'Largeur',
      'Hauteur',
      'Fournisseur',
      'Prix fournisseur',
      'Code-barres',
      'Tags',
      'URL Image',
      'Titre SEO',
      'Description SEO',
      'Slug',
      'Notes'
    ];

    const sampleData = [
      'FISH001',
      'Poisson rouge',
      'Magnifique poisson rouge pour aquarium',
      'fish',
      'coldwater',
      '5.99',
      '4.50',
      '',
      '25',
      '5',
      '1',
      'active',
      'Non',
      '0.05',
      '5',
      '3',
      '2',
      'Aquarium Plus',
      '3.50',
      '1234567890',
      'poisson;rouge;aquarium;débutant',
      'https://example.com/image.jpg',
      'Poisson Rouge - Aquarium Débutant',
      'Parfait poisson rouge pour débuter en aquariophilie',
      'poisson-rouge',
      'Facile à entretenir, idéal pour les enfants'
    ];

    const csvContent = [
      headers.join(','),
      sampleData.map(field => `"${field}"`).join(',')
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template_import_produits.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResults(null);

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        throw new Error('Le fichier CSV doit contenir au moins une ligne d\'en-têtes et une ligne de données');
      }

      const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
      const dataLines = lines.slice(1);

      const results = {
        success: 0,
        errors: [] as string[],
        warnings: [] as string[]
      };

      for (let i = 0; i < dataLines.length; i++) {
        const lineNumber = i + 2;
        try {
          const values = dataLines[i].split(',').map(v => v.replace(/^"|"$/g, '').trim());
          
          if (values.length !== headers.length) {
            results.warnings.push(`Ligne ${lineNumber}: Nombre de colonnes incorrect (${values.length} vs ${headers.length} attendues)`);
            continue;
          }

          const productData: Partial<Product> = {};
          
          // Mapping des colonnes
          headers.forEach((header, index) => {
            const value = values[index];
            
            switch (header) {
              case 'SKU':
                productData.sku = value;
                break;
              case 'Nom':
                productData.name = value;
                break;
              case 'Description':
                productData.description = value;
                break;
              case 'Catégorie':
                productData.customCategoryId = value; // map direct id or name (later resolution)
                break;
              case 'Sous-catégorie':
                productData.subcategory = value;
                break;
              case 'Prix':
                productData.price = parseFloat(value) || 0;
                break;
              case 'Prix de gros':
                break;
              case 'Prix promo':
                productData.salePrice = value ? parseFloat(value) : undefined;
                break;
              case 'Stock':
                productData.stock = parseInt(value) || 0;
                break;
              case 'Seuil d\'alerte':
                productData.lowStockThreshold = parseInt(value) || 10;
                break;
              case 'Commande min':
                productData.minOrder = parseInt(value) || 1;
                break;
              case 'Statut':
                productData.status = value as 'active' | 'inactive' | 'draft' | 'archived' || 'active';
                break;
              case 'Vedette':
                productData.featured = value.toLowerCase() === 'oui' || value.toLowerCase() === 'true';
                break;
              case 'Poids':
                productData.weight = value ? parseFloat(value) : undefined;
                break;
              case 'Longueur':
              case 'Largeur':
              case 'Hauteur':
                if (value) {
                  if (!productData.dimensions) productData.dimensions = {};
                  const dimKey = header.toLowerCase() as 'longueur' | 'largeur' | 'hauteur';
                  const key = dimKey === 'longueur' ? 'length' : dimKey === 'largeur' ? 'width' : 'height';
                  productData.dimensions[key] = parseFloat(value);
                }
                break;
              case 'Fournisseur':
                productData.supplier = value;
                break;
              case 'Prix fournisseur':
                productData.supplierPrice = value ? parseFloat(value) : undefined;
                break;
              case 'Code-barres':
                productData.barcode = value;
                break;
              case 'Tags':
                productData.tags = value ? value.split(';').map(t => t.trim()).filter(t => t) : [];
                break;
              case 'URL Image':
                productData.imageUrl = value;
                break;
              case 'Titre SEO':
                productData.metaTitle = value;
                break;
              case 'Description SEO':
                productData.metaDescription = value;
                break;
              case 'Slug':
                productData.slug = value;
                break;
              case 'Notes':
                productData.notes = value;
                break;
            }
          });

          // Validation des champs obligatoires
          if (!productData.name) {
            results.errors.push(`Ligne ${lineNumber}: Le nom du produit est obligatoire`);
            continue;
          }

          if (!productData.customCategoryId) {
            results.errors.push(`Ligne ${lineNumber}: La catégorie est obligatoire`);
            continue;
          }

          // Générer SKU si manquant
          if (!productData.sku) {
            const categoryPrefix = productData.customCategoryId.substring(0, 3).toUpperCase();
            const timestamp = Date.now().toString().slice(-6);
            productData.sku = `${categoryPrefix}${timestamp}${i}`;
            results.warnings.push(`Ligne ${lineNumber}: SKU généré automatiquement (${productData.sku})`);
          }

          // Générer slug si manquant
          if (!productData.slug && productData.name) {
            productData.slug = productData.name.toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-|-$/g, '');
          }

          // Calculer la marge si possible
          if (productData.supplierPrice && productData.price) {
            productData.margin = ((productData.price - productData.supplierPrice) / productData.price) * 100;
          }

          // Créer ou mettre à jour le produit
          const existingProduct = products.find(p => p.sku === productData.sku);
          
          if (existingProduct) {
            await productsApi.update(existingProduct.id, productData);
            results.warnings.push(`Ligne ${lineNumber}: Produit ${productData.name} mis à jour`);
          } else {
            // Ensure required fields have defaults
            const productToCreate = {
              ...productData,
              name: productData.name!,
              description: productData.description || '',
              price: productData.price || 0,
              stock: productData.stock || 0,
              lowStockThreshold: productData.lowStockThreshold || 10,
              category: productData.customCategoryId!,
              status: productData.status || 'active'
            };
            await productsApi.create(productToCreate);
          }

          results.success++;

        } catch (error) {
          results.errors.push(`Ligne ${lineNumber}: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
        }
      }

      setImportResults(results);
      setShowResults(true);
      
      if (results.success > 0) {
        onProductsChange();
      }

    } catch (error) {
      setImportResults({
        success: 0,
        errors: [error instanceof Error ? error.message : 'Erreur lors de la lecture du fichier'],
        warnings: []
      });
      setShowResults(true);
    } finally {
      setImporting(false);
      // Reset file input
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Import / Export de Produits</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Export Section */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 flex items-center">
              <Download className="h-5 w-5 mr-2 text-blue-500" />
              Exporter les produits
            </h4>
            <p className="text-sm text-gray-600">
              Téléchargez tous vos produits dans un fichier CSV pour sauvegarde ou modification.
            </p>
            
            <div className="space-y-2">
              <button
                onClick={exportToCSV}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Exporter {products.length} produit(s)
              </button>
              
              <button
                onClick={downloadTemplate}
                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <FileText className="h-4 w-4 mr-2" />
                Télécharger le modèle CSV
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 flex items-center">
              <Upload className="h-5 w-5 mr-2 text-green-500" />
              Importer des produits
            </h4>
            <p className="text-sm text-gray-600">
              Ajoutez ou mettez à jour des produits en masse via un fichier CSV.
            </p>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileImport}
                disabled={importing}
                className="hidden"
                id="csvImport"
              />
              <label htmlFor="csvImport" className="cursor-pointer">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-900">
                      {importing ? 'Import en cours...' : 'Cliquez pour sélectionner un fichier CSV'}
                    </p>
                    <p className="text-xs text-gray-500">
                      Format accepté: .csv (UTF-8)
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {importing && (
              <div className="flex items-center justify-center py-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-gray-600">Import en cours...</span>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h5 className="font-medium text-blue-900 mb-2">Instructions d'import:</h5>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Utilisez le modèle CSV fourni pour la structure correcte</li>
            <li>• Les colonnes "Nom" et "Catégorie" sont obligatoires</li>
            <li>• Si un SKU existe déjà, le produit sera mis à jour</li>
            <li>• Les SKU manquants seront générés automatiquement</li>
            <li>• Encodage recommandé: UTF-8 avec BOM</li>
            <li>• Séparateur de tags: point-virgule (;)</li>
          </ul>
        </div>
      </div>

      {/* Results Modal */}
      {showResults && importResults && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Résultats de l'import</h3>
                <button
                  onClick={() => setShowResults(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Success */}
                <div className="flex items-center p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  <span className="text-green-800">
                    {importResults.success} produit(s) importé(s) avec succès
                  </span>
                </div>

                {/* Warnings */}
                {importResults.warnings.length > 0 && (
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                      <span className="font-medium text-yellow-800">
                        Avertissements ({importResults.warnings.length})
                      </span>
                    </div>
                    <ul className="text-sm text-yellow-700 space-y-1 max-h-32 overflow-y-auto">
                      {importResults.warnings.map((warning, index) => (
                        <li key={index}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Errors */}
                {importResults.errors.length > 0 && (
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                      <span className="font-medium text-red-800">
                        Erreurs ({importResults.errors.length})
                      </span>
                    </div>
                    <ul className="text-sm text-red-700 space-y-1 max-h-32 overflow-y-auto">
                      {importResults.errors.map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowResults(false)}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportExport;
