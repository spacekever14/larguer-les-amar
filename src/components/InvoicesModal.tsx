import React, { useState, useEffect } from 'react';
import { X, FileText, Download, Eye } from 'lucide-react';
import { Invoice } from '../types';
import InvoiceTemplate from './InvoiceTemplate';

interface InvoicesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InvoicesModal: React.FC<InvoicesModalProps> = ({ isOpen, onClose }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadInvoices();
    }
  }, [isOpen]);

  useEffect(() => {
    filterInvoices();
  }, [invoices, statusFilter, searchTerm]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:3001/api/invoices', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setInvoices(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des factures:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterInvoices = () => {
    let filtered = invoices;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(invoice => 
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.customerCompany.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredInvoices(filtered);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Brouillon';
      case 'sent': return 'Envoyée';
      case 'paid': return 'Payée';
      case 'overdue': return 'En retard';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handlePrintInvoice = async (invoice: Invoice, downloadMode = false) => {
    try {
      // Attendre un petit moment pour s'assurer que l'élément est rendu
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Chercher l'élément de la facture avec plusieurs sélecteurs possibles
      let invoiceElement = document.getElementById(`invoice-template-${invoice.invoiceNumber}`);
      if (!invoiceElement) {
        invoiceElement = document.getElementById('invoice-template');
      }
      if (!invoiceElement) {
        invoiceElement = document.querySelector('.invoice-container');
      }
      if (!invoiceElement) {
        invoiceElement = document.querySelector('[id*="invoice"]');
      }

      if (!invoiceElement) {
        console.error('Impossible de trouver l\'élément de la facture');
        console.error('Éléments disponibles dans le DOM:');
        document.querySelectorAll('[id]').forEach(el => {
          console.error('- ID:', el.id, 'Element:', el.tagName);
        });
        alert('Erreur: Impossible de trouver le contenu de la facture');
        return;
      }

      // Créer une copie propre du contenu HTML
      const cleanContent = invoiceElement.cloneNode(true) as HTMLElement;
      
      // Supprimer tous les boutons et éléments non imprimables
      const buttonsToRemove = cleanContent.querySelectorAll('button, .no-print, .print-hidden');
      buttonsToRemove.forEach(btn => btn.remove());

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert('Veuillez autoriser les popups pour télécharger/imprimer la facture');
        return;
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${downloadMode ? 'Télécharger' : 'Imprimer'} Facture ${invoice.invoiceNumber}</title>
          <meta charset="UTF-8">
          <style>
            * { 
              margin: 0; 
              padding: 0; 
              box-sizing: border-box; 
            }
            
            @page {
              size: A4;
              margin: 1cm;
            }
            
            body { 
              font-family: Arial, sans-serif; 
              color: #333; 
              font-size: 14px;
              line-height: 1.4;
              background: white;
            }
            
            .invoice-container, 
            .bg-white,
            .rounded-lg,
            .shadow-sm {
              background: white !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              padding: 0 !important;
              margin: 0 !important;
              max-width: 100% !important;
              width: 100% !important;
              height: auto !important;
            }
            
            /* Masquer les éléments d'interface */
            .no-print,
            .print-hidden,
            button,
            .bg-gray-50,
            .bg-blue-50,
            .bg-green-50 {
              display: none !important;
            }
            
            /* Styles pour les tableaux */
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0;
            }
            
            th, td {
              padding: 8px;
              text-align: left;
              border-bottom: 1px solid #ddd;
              font-size: 13px;
            }
            
            th {
              background-color: #f8f9fa !important;
              font-weight: bold;
            }
            
            /* En-tête de facture */
            .invoice-header {
              margin-bottom: 20px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            
            /* Informations client et société */
            .invoice-details {
              display: flex;
              justify-content: space-between;
              margin: 20px 0;
            }
            
            /* Totaux */
            .invoice-totals {
              margin-top: 20px;
              text-align: right;
            }
            
            .total-line {
              margin: 5px 0;
              font-size: 14px;
            }
            
            .total-final {
              font-weight: bold;
              font-size: 16px;
              border-top: 2px solid #333;
              padding-top: 5px;
            }
            
            /* Ajustements pour l'impression */
            @media print {
              body { 
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                color-adjust: exact;
              }
              
              .page-break {
                page-break-before: always;
              }
              
              /* S'assurer que tout tient sur une page */
              .invoice-container {
                transform: scale(0.95);
                transform-origin: top left;
              }
            }
            
            /* Styles pour les textes */
            h1, h2, h3 {
              margin: 10px 0;
              color: #333;
            }
            
            h1 { font-size: 24px; }
            h2 { font-size: 18px; }
            h3 { font-size: 16px; }
            
            p {
              margin: 5px 0;
              line-height: 1.3;
            }
            
            /* Styles pour les montants */
            .currency {
              font-weight: bold;
              text-align: right;
            }
          </style>
        </head>
        <body>
          ${cleanContent.outerHTML}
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
      alert(`Erreur lors de ${downloadMode ? 'téléchargement' : 'impression'} de la facture`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)} $`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Modal overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[95vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center">
              <FileText className="h-6 w-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">Historique des Factures</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Filters */}
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Numéro de facture, nom du client..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex-shrink-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="draft">Brouillon</option>
                  <option value="sent">Envoyée</option>
                  <option value="paid">Payée</option>
                  <option value="overdue">En retard</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex h-[calc(95vh-300px)]">
            {/* Liste des factures */}
            <div className="w-1/2 border-r border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h3 className="font-medium text-gray-900">
                  Factures ({filteredInvoices.length})
                </h3>
              </div>
              
              <div className="overflow-y-auto h-full">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : filteredInvoices.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-gray-500">
                    Aucune facture trouvée
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {filteredInvoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        onClick={() => setSelectedInvoice(invoice)}
                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedInvoice?.id === invoice.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">
                            {invoice.invoiceNumber}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(invoice.status)}`}>
                            {getStatusText(invoice.status)}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-1">
                          {invoice.customerName}
                          {invoice.customerCompany && (
                            <div className="text-xs text-gray-500">{invoice.customerCompany}</div>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>{formatDate(invoice.issueDate)}</span>
                          <span className="font-medium text-gray-900">
                            {formatCurrency(invoice.total)}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500">
                            Échéance: {formatDate(invoice.dueDate)}
                          </span>
                          <div className="flex space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedInvoice(invoice);
                              }}
                              className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                              title="Voir"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrintInvoice(invoice, true);
                              }}
                              className="p-1 text-green-600 hover:bg-green-100 rounded"
                              title="Télécharger PDF"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Aperçu de la facture */}
            <div className="w-1/2 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">
                    {selectedInvoice ? `Aperçu - ${selectedInvoice.invoiceNumber}` : 'Sélectionnez une facture'}
                  </h3>
                  {selectedInvoice && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handlePrintInvoice(selectedInvoice, false)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        Imprimer
                      </button>
                      <button
                        onClick={() => handlePrintInvoice(selectedInvoice, true)}
                        className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                      >
                        Télécharger PDF
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="overflow-y-auto h-full bg-gray-100 p-4">
                {selectedInvoice ? (
                  <div className="bg-white rounded-lg shadow-sm">
                    <InvoiceTemplate invoice={selectedInvoice} />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Sélectionnez une facture pour voir l'aperçu</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoicesModal;