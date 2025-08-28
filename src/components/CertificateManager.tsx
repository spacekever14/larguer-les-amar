import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Download, Upload, 
  Award, Shield,
  Save, X
} from 'lucide-react';
import { useNotification } from '../hooks/useNotification';

interface Certificate {
  id: number;
  name: string;
  type: 'certificate' | 'license';
  description?: string;
  issueDate?: string;
  expiryDate?: string;
  issuer?: string;
  certificateNumber?: string;
  status: 'active' | 'expired' | 'suspended';
  documentPath?: string;
  createdAt: string;
  updatedAt: string;
}

interface CertificateFormData {
  name: string;
  type: 'certificate' | 'license';
  description: string;
  issueDate: string;
  expiryDate: string;
  issuer: string;
  certificateNumber: string;
  status: 'active' | 'expired' | 'suspended';
}

const CertificateManager: React.FC = () => {
  const { showNotification } = useNotification();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null);
  const [uploadingFile, setUploadingFile] = useState<number | null>(null);

  const [formData, setFormData] = useState<CertificateFormData>({
    name: '',
    type: 'certificate',
    description: '',
    issueDate: '',
    expiryDate: '',
    issuer: '',
    certificateNumber: '',
    status: 'active'
  });

  // Charger les certificats
  const loadCertificates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/certificates', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCertificates(data);
      } else {
        showNotification('Erreur lors du chargement des certificats', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur de connexion', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  // Gérer les changements du formulaire
  const handleInputChange = (field: keyof CertificateFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Soumettre le formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.type) {
      showNotification('Le nom et le type sont requis', 'error');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = editingCertificate 
        ? `http://localhost:3001/api/certificates/${editingCertificate.id}`
        : 'http://localhost:3001/api/certificates';
      
      const method = editingCertificate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const certificate = await response.json();
        
        if (editingCertificate) {
          setCertificates(prev => 
            prev.map(cert => cert.id === certificate.id ? certificate : cert)
          );
          showNotification('Certificat mis à jour avec succès', 'success');
        } else {
          setCertificates(prev => [certificate, ...prev]);
          showNotification('Certificat ajouté avec succès', 'success');
        }
        
        resetForm();
      } else {
        const error = await response.json();
        showNotification(error.error || 'Erreur lors de la sauvegarde', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur de connexion', 'error');
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      name: '',
      type: 'certificate',
      description: '',
      issueDate: '',
      expiryDate: '',
      issuer: '',
      certificateNumber: '',
      status: 'active'
    });
    setEditingCertificate(null);
    setShowForm(false);
  };

  // Éditer un certificat
  const handleEdit = (certificate: Certificate) => {
    setFormData({
      name: certificate.name,
      type: certificate.type,
      description: certificate.description || '',
      issueDate: certificate.issueDate || '',
      expiryDate: certificate.expiryDate || '',
      issuer: certificate.issuer || '',
      certificateNumber: certificate.certificateNumber || '',
      status: certificate.status
    });
    setEditingCertificate(certificate);
    setShowForm(true);
  };

  // Supprimer un certificat
  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce certificat ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/certificates/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setCertificates(prev => prev.filter(cert => cert.id !== id));
        showNotification('Certificat supprimé avec succès', 'success');
      } else {
        const error = await response.json();
        showNotification(error.error || 'Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur de connexion', 'error');
    }
  };

  // Upload de fichier PDF
  const handleFileUpload = async (certificateId: number, file: File) => {
    if (!file || file.type !== 'application/pdf') {
      showNotification('Veuillez sélectionner un fichier PDF', 'error');
      return;
    }

    setUploadingFile(certificateId);

    try {
      const formData = new FormData();
      formData.append('certificate', file);

      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/certificates/${certificateId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        // Mettre à jour le certificat avec le nouveau chemin du document
        setCertificates(prev =>
          prev.map(cert =>
            cert.id === certificateId
              ? { ...cert, documentPath: result.documentPath }
              : cert
          )
        );
        showNotification('Fichier PDF uploadé avec succès', 'success');
      } else {
        const error = await response.json();
        showNotification(error.error || 'Erreur lors de l\'upload', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur de connexion', 'error');
    } finally {
      setUploadingFile(null);
    }
  };

  // Télécharger un certificat
  const handleDownload = async (certificateId: number, certificateName: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3001/api/certificates/${certificateId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${certificateName}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const error = await response.json();
        showNotification(error.error || 'Erreur lors du téléchargement', 'error');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur de connexion', 'error');
    }
  };

  // Obtenir la couleur du badge selon le statut
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Formatter les dates
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Non spécifiée';
    return new Date(dateString).toLocaleDateString('fr-CA');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec bouton d'ajout */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Certificats et Licences</h3>
          <p className="text-sm text-gray-500">Gérez vos certificats et licences avec leurs documents PDF</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter
        </button>
      </div>

      {/* Liste des certificats */}
      <div className="bg-white rounded-lg shadow-sm border">
        {certificates.length === 0 ? (
          <div className="p-12 text-center">
            <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">Aucun certificat</h4>
            <p className="text-gray-500">Commencez par ajouter votre premier certificat ou licence.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {certificates.map((certificate) => (
              <div key={certificate.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {certificate.type === 'certificate' ? (
                        <Award className="h-8 w-8 text-blue-600" />
                      ) : (
                        <Shield className="h-8 w-8 text-purple-600" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-medium text-gray-900">{certificate.name}</h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(certificate.status)}`}>
                          {certificate.status === 'active' && 'Actif'}
                          {certificate.status === 'expired' && 'Expiré'}
                          {certificate.status === 'suspended' && 'Suspendu'}
                        </span>
                      </div>
                      
                      {certificate.description && (
                        <p className="text-sm text-gray-600 mb-2">{certificate.description}</p>
                      )}
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                        {certificate.issuer && (
                          <div>
                            <span className="font-medium">Émetteur:</span> {certificate.issuer}
                          </div>
                        )}
                        {certificate.certificateNumber && (
                          <div>
                            <span className="font-medium">Numéro:</span> {certificate.certificateNumber}
                          </div>
                        )}
                        {certificate.issueDate && (
                          <div>
                            <span className="font-medium">Date d'émission:</span> {formatDate(certificate.issueDate)}
                          </div>
                        )}
                        {certificate.expiryDate && (
                          <div>
                            <span className="font-medium">Date d'expiration:</span> {formatDate(certificate.expiryDate)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {/* Upload de fichier */}
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleFileUpload(certificate.id, file);
                          }
                        }}
                        disabled={uploadingFile === certificate.id}
                      />
                      <div className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        {uploadingFile === certificate.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <span className="ml-2">PDF</span>
                      </div>
                    </label>
                    
                    {/* Téléchargement */}
                    {certificate.documentPath && (
                      <button
                        onClick={() => handleDownload(certificate.id, certificate.name)}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        title="Télécharger le PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    )}
                    
                    {/* Édition */}
                    <button
                      onClick={() => handleEdit(certificate)}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    
                    {/* Suppression */}
                    <button
                      onClick={() => handleDelete(certificate.id)}
                      className="inline-flex items-center px-3 py-1 border border-red-300 rounded-md text-sm font-medium text-red-700 bg-white hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingCertificate ? 'Modifier le certificat' : 'Nouveau certificat'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-4">
                {/* Nom */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du certificat/licence *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleInputChange('type', e.target.value as 'certificate' | 'license')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="certificate">Certificat</option>
                    <option value="license">Licence</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Émetteur */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Émetteur
                  </label>
                  <input
                    type="text"
                    value={formData.issuer}
                    onChange={(e) => handleInputChange('issuer', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Numéro de certificat */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Numéro de certificat/licence
                  </label>
                  <input
                    type="text"
                    value={formData.certificateNumber}
                    onChange={(e) => handleInputChange('certificateNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date d'émission
                    </label>
                    <input
                      type="date"
                      value={formData.issueDate}
                      onChange={(e) => handleInputChange('issueDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date d'expiration
                    </label>
                    <input
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Statut */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statut
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value as 'active' | 'expired' | 'suspended')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="active">Actif</option>
                    <option value="expired">Expiré</option>
                    <option value="suspended">Suspendu</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="h-4 w-4 mr-2 inline" />
                  {editingCertificate ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateManager;
