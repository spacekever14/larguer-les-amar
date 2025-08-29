import React, { useState, useRef } from 'react';
import { 
  Upload, X, Image as ImageIcon, Trash2, 
  Eye, RotateCw, Check, AlertCircle
} from 'lucide-react';
import { ImageUpload } from '../types';
import { getImageUrl, getImageFallback } from '../utils/imageUtils';

interface ImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  onClose: () => void;
  productId?: number; // si fourni, mettre à jour l'image principale côté backend
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  images, 
  onImagesChange, 
  maxImages = 5,
  onClose,
  productId
}) => {
  const [pendingUploads, setPendingUploads] = useState<ImageUpload[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragIndexRef = useRef<number | null>(null);

  const persistOrder = async (ordered: string[]) => {
    onImagesChange(ordered);
    if (productId) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`http://localhost:3001/api/products/${productId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ imageUrl: ordered[0], images: ordered })
        });
      } catch (e) {
        console.warn('Reorder persistence failed', e);
      }
    }
  };

  const handleDragStartImage = (index: number) => {
    dragIndexRef.current = index;
  };

  const handleDropImage = (index: number) => {
    if (dragIndexRef.current === null || dragIndexRef.current === index) {
      dragIndexRef.current = null;
      return;
    }
    const newOrder = [...images];
    const [moved] = newOrder.splice(dragIndexRef.current, 1);
    newOrder.splice(index, 0, moved);
    dragIndexRef.current = null;
    persistOrder(newOrder);
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newUploads: ImageUpload[] = [];
    const currentImageCount = images.length + pendingUploads.length;

    for (let i = 0; i < files.length && newUploads.length + currentImageCount < maxImages; i++) {
      const file = files[i];
      
      if (file.type.startsWith('image/')) {
        const preview = URL.createObjectURL(file);
        newUploads.push({
          file,
          preview,
          uploading: false,
          uploaded: false,
          id: Date.now() + Math.random() // ID unique pour identifier l'upload
        });
      }
    }

    setPendingUploads(prev => [...prev, ...newUploads]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const uploadToServer = async (upload: ImageUpload) => {
    // Marquer comme en cours d'upload et réinitialiser l'erreur
    setPendingUploads(prev => 
      prev.map(u => u.id === upload.id ? { ...u, uploading: true, error: undefined } : u)
    );

    try {
      // Créer FormData pour l'upload
      const formData = new FormData();
      formData.append('image', upload.file);

      // Upload vers le serveur backend
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/upload-image', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
          // Laisser le navigateur définir le Content-Type avec la boundary pour FormData
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload');
      }

      const result = await response.json();
      const finalUrl = result.imageUrl; // URL retournée par le serveur

      const newImages = [...images, finalUrl];
      // Ajouter à la liste des images localement
      onImagesChange(newImages);

      // Si on édite un produit existant, mettre à jour imageUrl + images côté backend
      if (productId) {
        try {
          const token = localStorage.getItem('token');
          await fetch(`http://localhost:3001/api/products/${productId}` , {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ imageUrl: newImages[0], images: newImages })
          });
        } catch (e) {
          console.warn('Impossible de mettre à jour les images du produit', e);
        }
      }
      
      // Marquer comme uploadé avec succès avant de retirer
      setPendingUploads(prev => 
        prev.map(u => u.id === upload.id ? { ...u, uploading: false, uploaded: true } : u)
      );
      
      // Attendre un petit délai pour montrer le succès, puis retirer
      setTimeout(() => {
        setPendingUploads(prev => prev.filter(u => u.id !== upload.id));
      }, 500);

    } catch (error) {
      console.error('Erreur upload:', error);
      // Marquer comme échec
      setPendingUploads(prev => 
        prev.map(u => u.id === upload.id ? { ...u, uploading: false, uploaded: false, error: 'Erreur lors de l\'upload' } : u)
      );
    }
  };

  const removeImage = (imageUrl: string) => {
    const remaining = images.filter(img => img !== imageUrl);
    onImagesChange(remaining);
    // Mettre à jour imageUrl si on retire l'image principale
    if (productId) {
      const newPrimary = remaining[0] || '';
      const token = localStorage.getItem('token');
      fetch(`http://localhost:3001/api/products/${productId}` , {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ imageUrl: newPrimary, images: remaining })
      }).catch(()=>{});
    }
  };

  const removePendingUpload = (upload: ImageUpload) => {
    URL.revokeObjectURL(upload.preview);
    setPendingUploads(prev => prev.filter(u => u.id !== upload.id));
  };

  const totalImages = images.length + pendingUploads.length;
  const canAddMore = totalImages < maxImages;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ImageIcon className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-800">
              Gestionnaire d'Images
            </h2>
            <span className="text-sm text-gray-500">
              ({totalImages}/{maxImages})
            </span>
          </div>
          
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {/* Debug minimal (facultatif) */}
          <div className="mb-4 text-xs text-gray-500 flex flex-wrap gap-4">
            <span>Images enregistrées: {images.length}</span>
            {productId && <span>Produit ID: {productId}</span>}
          </div>
          {/* Upload Zone */}
          {canAddMore && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6 hover:border-blue-400 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-600 mb-2">
                Glissez vos images ici ou cliquez pour sélectionner
              </p>
              <p className="text-sm text-gray-500">
                Formats acceptés: JPG, PNG, GIF, WebP (max {maxImages} images)
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
            </div>
          )}

          {/* Current Images */}
          {images.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Images actuelles ({images.length})
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((imageUrl, index) => (
                  <div
                    key={index}
                    className={`relative group bg-gray-100 rounded-lg overflow-hidden aspect-square border-2 transition-colors ${dragIndexRef.current === index ? 'border-blue-500' : 'border-transparent'}`}
                    draggable
                    onDragStart={() => handleDragStartImage(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropImage(index)}
                  >
                    <img
                      src={getImageUrl(imageUrl)}
                      alt={`Image ${index + 1}`}
                      className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setPreviewImage(imageUrl)}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = getImageFallback(); }}
                    />
                    
                    {/* Overlay avec actions */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 flex space-x-2 transition-opacity">
                        <button
                          onClick={() => setPreviewImage(imageUrl)}
                          className="bg-white bg-opacity-90 p-2 rounded-full hover:bg-opacity-100"
                          title="Aperçu"
                        >
                          <Eye className="h-4 w-4 text-gray-700" />
                        </button>
                        
                        <button
                          onClick={() => removeImage(imageUrl)}
                          className="bg-red-500 bg-opacity-90 p-2 rounded-full hover:bg-opacity-100"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    </div>

                    {/* Badge principale */}
                    {index === 0 && (
                      <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                        Principale
                      </div>
                    )}
                    {dragIndexRef.current === index && (
                      <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-[10px] px-2 py-1 rounded shadow">
                        Glissez sur une autre image
                      </div>
                    )}

                    {/* Numéro d'ordre */}
                    <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      {index + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Uploads */}
          {pendingUploads.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Images en attente ({pendingUploads.length})
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {pendingUploads.map((upload, index) => (
                  <div 
                    key={index}
                    className="relative bg-gray-100 rounded-lg overflow-hidden aspect-square"
                  >
                    <img
                      src={upload.preview}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Overlay de statut */}
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      {upload.uploading ? (
                        <div className="text-center">
                          <RotateCw className="h-8 w-8 text-white animate-spin mx-auto mb-2" />
                          <p className="text-white text-sm">Upload...</p>
                        </div>
                      ) : upload.uploaded ? (
                        <div className="text-center">
                          <Check className="h-8 w-8 text-green-500 mx-auto mb-2" />
                          <p className="text-white text-sm">Terminé !</p>
                        </div>
                      ) : upload.error ? (
                        <div className="text-center">
                          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                          <p className="text-white text-xs mb-2">{upload.error}</p>
                          <button
                            onClick={() => uploadToServer(upload)}
                            className="bg-green-500 bg-opacity-90 px-3 py-1 rounded text-white text-sm hover:bg-opacity-100"
                          >
                            Réessayer
                          </button>
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => uploadToServer(upload)}
                            className="bg-green-500 bg-opacity-90 p-2 rounded-full hover:bg-opacity-100"
                            title="Confirmer l'upload"
                          >
                            <Upload className="h-4 w-4 text-white" />
                          </button>
                          
                          <button
                            onClick={() => removePendingUpload(upload)}
                            className="bg-red-500 bg-opacity-90 p-2 rounded-full hover:bg-opacity-100"
                            title="Annuler"
                          >
                            <X className="h-4 w-4 text-white" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Nom du fichier */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white text-xs p-2 truncate">
                      {upload.file.name}
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions groupées */}
              <div className="mt-4 flex space-x-3">
                <button
                  onClick={() => pendingUploads.forEach(uploadToServer)}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center space-x-2"
                  disabled={pendingUploads.some(u => u.uploading)}
                >
                  <Upload className="h-4 w-4" />
                  <span>Uploader tout</span>
                </button>
                
                <button
                  onClick={() => {
                    pendingUploads.forEach(u => URL.revokeObjectURL(u.preview));
                    setPendingUploads([]);
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 flex items-center space-x-2"
                >
                  <X className="h-4 w-4" />
                  <span>Annuler tout</span>
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {images.length === 0 && pendingUploads.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">Aucune image ajoutée</p>
              <p className="text-sm">Commencez par ajouter des images pour votre produit</p>
            </div>
          )}

          {/* Info */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">💡 Conseils :</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• La première image sera utilisée comme image principale</li>
              <li>• Utilisez des images de haute qualité (minimum 800x800px)</li>
              <li>• Formats recommandés : JPG pour les photos, PNG pour les illustrations</li>
              <li>• Vous pouvez réorganiser les images par glisser-déposer</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-end space-x-3">
          <button
            onClick={() => {
              // Émettre un événement avec les images mises à jour
              const event = new CustomEvent('imageUpdated', {
                detail: {
                  imageUrl: images[0] || null,
                  images: images
                }
              });
              window.dispatchEvent(event);
              
              onClose();
            }}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700"
          >
            Terminer
          </button>
        </div>
      </div>

  {/* Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-60"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <img
              src={getImageUrl(previewImage as string)}
              alt="Aperçu"
              className="max-w-full max-h-full object-contain rounded-lg"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = getImageFallback(); }}
            />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-6 right-6 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
