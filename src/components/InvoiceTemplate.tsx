import React from 'react';
import { Invoice } from '../types';

interface InvoiceTemplateProps {
  invoice: Invoice;
}

const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({ invoice }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA');
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)} CAD`;
  };

  return (
    <>
      {/* Styles CSS ultra-optimisés pour une seule page */}
      <style>{`
        @page {
          size: A4;
          margin: 0.3cm;
        }
        
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
            box-sizing: border-box !important;
          }
          
          body { 
            margin: 0 !important; 
            padding: 0 !important; 
            font-size: 8px !important;
            line-height: 1.0 !important;
            font-family: Arial, sans-serif !important;
            color: #000 !important;
          }
          
          .invoice-container { 
            max-width: none !important; 
            margin: 0 !important; 
            padding: 2px !important;
            box-shadow: none !important;
            background: white !important;
            border-radius: 0 !important;
            transform: scale(0.75) !important;
            transform-origin: top left !important;
            height: auto !important;
            overflow: visible !important;
            page-break-inside: avoid !important;
          }
          
          .print-hidden, 
          .no-print,
          button,
          .shadow-lg,
          .shadow-sm { 
            display: none !important; 
          }
          
          /* Logo optimisé pour l'impression */
          .logo-print {
            max-height: 15px !important;
            max-width: 40px !important;
            width: auto !important;
            height: auto !important;
            display: block !important;
          }
          
          h1 { 
            font-size: 12px !important; 
            margin: 1px 0 !important; 
            color: #000 !important;
            font-weight: bold !important;
          }
          
          h2 { 
            font-size: 10px !important; 
            margin: 1px 0 !important; 
            color: #000 !important;
            font-weight: bold !important;
          }
          
          h3 { 
            font-size: 9px !important; 
            margin: 1px 0 !important; 
            color: #000 !important;
            font-weight: bold !important;
          }
          
          table { 
            font-size: 7px !important;
            width: 100% !important;
            border-collapse: collapse !important;
            margin: 1px 0 !important;
          }
          
          th, td {
            padding: 1px !important;
            border: 0.5px solid #000 !important;
            color: #000 !important;
            background: white !important;
            line-height: 1.0 !important;
            font-size: 6px !important;
          }
          
          th {
            background-color: #f5f5f5 !important;
            font-weight: bold !important;
          }
          
          p {
            margin: 0 !important;
            color: #000 !important;
            font-size: 7px !important;
            line-height: 1.0 !important;
          }
          
          .header-flex {
            display: flex !important;
            justify-content: space-between !important;
            margin-bottom: 3px !important;
            border-bottom: 1px solid #000 !important;
            padding-bottom: 2px !important;
          }
          
          .client-flex {
            display: flex !important;
            justify-content: space-between !important;
            margin: 3px 0 !important;
          }
          
          .total-section {
            text-align: right !important;
            margin-top: 3px !important;
            border-top: 1px solid #000 !important;
            padding-top: 2px !important;
          }
          
          .compact {
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>
      
      <div className="invoice-container compact" id={`invoice-template-${invoice.invoiceNumber}`}>
        {/* En-tête ultra-compact */}
        <div className="header-flex">
          <div>
            <h1>FACTURE {invoice.invoiceNumber}</h1>
            <p>Date: {formatDate(invoice.issueDate)} | Échéance: {formatDate(invoice.dueDate)}</p>
          </div>
          <div style={{textAlign: 'right', fontSize: '6px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px'}}>
            <img 
              src="/images/larguer-les-amar-logo.png" 
              alt="Logo" 
              className="logo-print"
              style={{maxHeight: '15px', maxWidth: '40px'}}
            />
            <div>
              <p><strong>Larguer Les Amar Inc.</strong></p>
              <p>123 Rue Aquarium, Montréal QC H1A1A1</p>
              <p>Tél: (514) 123-4567 | NEQ: 1234567890</p>
            </div>
          </div>
        </div>

        {/* Client info compact */}
        <div className="client-flex">
          <div style={{fontSize: '7px'}}>
            <strong>Facturer à:</strong><br/>
            {invoice.customerName}<br/>
            {invoice.customerCompany}<br/>
            {invoice.customerAddress.address}<br/>
            {invoice.customerAddress.city}, {invoice.customerAddress.province} {invoice.customerAddress.postalCode}
          </div>
          <div style={{fontSize: '7px', textAlign: 'right'}}>
            <strong>Commande:</strong> {invoice.orderId}<br/>
            <strong>Email:</strong> {invoice.customerEmail}
          </div>
        </div>

        {/* Tableau ultra-compact */}
        <table style={{marginTop: '2px'}}>
          <thead>
            <tr>
              <th style={{width: '45%'}}>Article</th>
              <th style={{width: '10%'}}>Qté</th>
              <th style={{width: '20%'}}>Prix</th>
              <th style={{width: '25%'}}>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td style={{textAlign: 'center'}}>{item.quantity}</td>
                <td style={{textAlign: 'right'}}>{formatCurrency(item.unitPrice)}</td>
                <td style={{textAlign: 'right'}}>{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totaux ultra-compacts */}
        <div className="total-section" style={{fontSize: '7px'}}>
          <p>Sous-total: {formatCurrency(invoice.subtotal)}</p>
          <p>TVQ ({(invoice.taxRate * 100).toFixed(1)}%): {formatCurrency(invoice.taxAmount)}</p>
          <p style={{fontSize: '8px', fontWeight: 'bold', borderTop: '1px solid #000', paddingTop: '1px', marginTop: '1px'}}>
            TOTAL: {formatCurrency(invoice.total)}
          </p>
        </div>

        {/* Footer minimal */}
        <div style={{marginTop: '3px', fontSize: '5px', textAlign: 'center'}}>
          <p>Payable dans 30 jours - Merci de votre confiance</p>
        </div>
      </div>
    </>
  );
};

export default InvoiceTemplate;
