// Gestionnaire de templates d'emails
class EmailTemplates {
  static getTemplate(type, data) {
    switch (type) {
      case 'order_confirmation':
        return this.orderConfirmationTemplate(data);
      case 'order_status_update':
        return this.orderStatusUpdateTemplate(data);
      case 'account_validation':
        return this.accountValidationTemplate(data);
      case 'invoice_generated':
        return this.invoiceGeneratedTemplate(data);
      case 'low_stock_alert':
        return this.lowStockAlertTemplate(data);
      case 'welcome':
        return this.welcomeTemplate(data);
      default:
        return this.defaultTemplate(data);
    }
  }

  static orderConfirmationTemplate(data) {
    const itemsHtml = data.items.map(item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">
          <strong>${item.name}</strong><br>
          Quantité: ${item.quantity}<br>
          Prix unitaire: ${item.price}€
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
          ${(item.quantity * item.price).toFixed(2)}€
        </td>
      </tr>
    `).join('');

    return {
      subject: `Confirmation de commande #${data.orderId} - Larguer les Amar`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
            <h2>Confirmation de commande</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour <strong>${data.customerName}</strong>,</p>
            
            <p>Nous avons bien reçu votre commande #${data.orderId}. Voici un récapitulatif :</p>
            
            <table style="width: 100%; background: white; border-radius: 8px; overflow: hidden; margin: 20px 0;">
              <thead>
                <tr style="background: #667eea; color: white;">
                  <th style="padding: 15px; text-align: left;">Produit</th>
                  <th style="padding: 15px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
              <tfoot>
                <tr style="background: #f0f0f0; font-weight: bold;">
                  <td style="padding: 15px;">Total de la commande</td>
                  <td style="padding: 15px; text-align: right; font-size: 18px; color: #667eea;">
                    ${data.totalAmount}€
                  </td>
                </tr>
              </tfoot>
            </table>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>Informations de livraison</h3>
              <p><strong>Adresse :</strong> ${data.shippingAddress}</p>
              <p><strong>Mode de paiement :</strong> ${data.paymentMethod === 'credit_card' ? 'Carte bancaire' : 'Virement bancaire'}</p>
              <p><strong>Statut :</strong> <span style="color: #28a745;">${data.status}</span></p>
            </div>
            
            <p>Nous vous tiendrons informé de l'évolution de votre commande.</p>
            
            <p>Merci de votre confiance !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static orderStatusUpdateTemplate(data) {
    const statusColors = {
      'pending': '#ffc107',
      'processing': '#17a2b8',
      'shipped': '#28a745',
      'delivered': '#28a745',
      'cancelled': '#dc3545'
    };

    const statusLabels = {
      'pending': 'En attente',
      'processing': 'En cours de traitement',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };

    return {
      subject: `Mise à jour de votre commande #${data.orderId} - Larguer les Amar`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
            <h2>Mise à jour de commande</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour <strong>${data.customerName}</strong>,</p>
            
            <p>Le statut de votre commande #${data.orderId} a été mis à jour :</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h3>Nouveau statut</h3>
              <div style="background: ${statusColors[data.newStatus]}; color: white; padding: 15px; border-radius: 8px; font-size: 18px; font-weight: bold;">
                ${statusLabels[data.newStatus]}
              </div>
            </div>
            
            ${data.trackingNumber ? `
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>Informations de suivi</h3>
                <p><strong>Numéro de suivi :</strong> ${data.trackingNumber}</p>
              </div>
            ` : ''}
            
            <p>Merci de votre confiance !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static accountValidationTemplate(data) {
    return {
      subject: 'Bienvenue chez Larguer les Amar - Compte validé',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
            <h2>Bienvenue !</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour <strong>${data.customerName}</strong>,</p>
            
            <p>Félicitations ! Votre compte a été validé avec succès.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h3>🎉 Votre compte est maintenant actif !</h3>
              <p>Vous pouvez dès maintenant profiter de tous nos services.</p>
            </div>
            
            <p>N'hésitez pas à explorer notre catalogue et à passer votre première commande.</p>
            
            <p>Merci de nous faire confiance !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static invoiceGeneratedTemplate(data) {
    return {
      subject: `Facture #${data.invoiceNumber} - Larguer les Amar`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
            <h2>Facture générée</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour <strong>${data.customerName}</strong>,</p>
            
            <p>Votre facture #${data.invoiceNumber} pour la commande #${data.orderId} est disponible.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3>📄 Facture en pièce jointe</h3>
              <p><strong>Numéro :</strong> ${data.invoiceNumber}</p>
              <p><strong>Date :</strong> ${data.invoiceDate}</p>
              <p><strong>Montant :</strong> ${data.totalAmount}€</p>
            </div>
            
            <p>Vous trouverez la facture en pièce jointe de cet email.</p>
            
            <p>Merci de votre confiance !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static lowStockAlertTemplate(data) {
    const itemsHtml = data.products.map(product => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">
          <strong>${product.name}</strong>
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
          <span style="color: ${product.stock <= 5 ? '#dc3545' : '#ffc107'}; font-weight: bold;">
            ${product.stock}
          </span>
        </td>
      </tr>
    `).join('');

    return {
      subject: '⚠️ Alerte stock bas - Larguer les Amar',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%); color: white; padding: 20px; text-align: center;">
            <h1>⚠️ Alerte Stock</h1>
            <h2>Larguer les Amar</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour,</p>
            
            <p>Attention ! Certains produits ont un stock faible :</p>
            
            <table style="width: 100%; background: white; border-radius: 8px; overflow: hidden; margin: 20px 0;">
              <thead>
                <tr style="background: #dc3545; color: white;">
                  <th style="padding: 15px; text-align: left;">Produit</th>
                  <th style="padding: 15px; text-align: center;">Stock restant</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
            
            <p>Il est recommandé de réapprovisionner ces articles rapidement.</p>
            
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static welcomeTemplate(data) {
    return {
      subject: 'Bienvenue chez Larguer les Amar !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
            <h2>Bienvenue dans la famille !</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>Bonjour <strong>${data.customerName}</strong>,</p>
            
            <p>Bienvenue chez Larguer les Amar ! Nous sommes ravis de vous compter parmi nos clients.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h3>🐠 Découvrez notre univers aquatique</h3>
              <p>Explorez notre catalogue de poissons d'exception et trouvez votre bonheur !</p>
            </div>
            
            <p>N'hésitez pas à nous contacter si vous avez des questions.</p>
            
            <p>Excellente navigation sur notre site !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }

  static defaultTemplate(data) {
    return {
      subject: data.subject || 'Notification - Larguer les Amar',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center;">
            <h1>Larguer les Amar</h1>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9;">
            <p>${data.message || 'Nous avons une mise à jour pour vous.'}</p>
            
            <p>Merci de votre confiance !</p>
            <p><strong>L'équipe Larguer les Amar</strong></p>
          </div>
          
          <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
            <p>© ${new Date().getFullYear()} Larguer les Amar - Tous droits réservés</p>
          </div>
        </div>
      `
    };
  }
}

module.exports = EmailTemplates;
