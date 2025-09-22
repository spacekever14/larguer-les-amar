// Templates d'emails professionnels Larguer les Amar
// Couleurs de marque : Bleu océan (#1e40af, #3b82f6), Vert aquamarine (#059669, #10b981), Corail (#ec4899)

export const professionalEmailTemplates = [
  {
    id: 1,
    name: "Bienvenue chez Larguer les Amar",
    type: "welcome",
    subject: "Bienvenue chez Larguer les Amar - Votre passion aquariophile commence ici !",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bienvenue chez Larguer les Amar</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .tagline { font-size: 16px; color: #e0f2fe; }
        .content { padding: 40px 30px; }
        .welcome-title { font-size: 24px; color: #1e40af; margin-bottom: 20px; text-align: center; }
        .discovery-section { background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; padding: 30px; margin: 30px 0; border-radius: 10px; }
        .discovery-title { font-size: 20px; margin-bottom: 15px; }
        .discovery-text { font-size: 16px; line-height: 1.6; margin-bottom: 20px; }
        .cta-button { display: inline-block; background-color: #ec4899; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0; }
        .feature { text-align: center; padding: 20px; background-color: #f8fafc; border-radius: 8px; }
        .feature-icon { font-size: 32px; margin-bottom: 10px; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        .social-links { margin: 20px 0; }
        .social-links a { color: white; margin: 0 10px; text-decoration: none; font-size: 24px; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .features { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="tagline">Votre spécialiste aquariophilie</div>
        </div>

        <div class="content">
            <h1 class="welcome-title">Bienvenue {{customer_name}} !</h1>

            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Merci d'avoir choisi Larguer les Amar pour votre passion aquariophile. Nous sommes ravis de vous accueillir dans notre communauté d'amoureux des poissons et aquariums.
            </p>

            <div class="discovery-section">
                <h2 class="discovery-title">🌟 Découvrez notre univers aquatique</h2>
                <p class="discovery-text">
                    Plongez dans notre collection exceptionnelle de poissons exotiques, d'aquariums design et d'équipements professionnels.
                    Notre équipe d'experts est là pour vous accompagner dans la création de votre oasis aquatique parfaite.
                </p>
                <a href="{{store_url}}" class="cta-button">Explorer notre boutique</a>
            </div>

            <div class="features">
                <div class="feature">
                    <div class="feature-icon">🐠</div>
                    <h3 style="color: #1e40af; margin-bottom: 10px;">Poissons exotiques</h3>
                    <p style="color: #6b7280;">Plus de 200 espèces de poissons tropicaux et marins</p>
                </div>
                <div class="feature">
                    <div class="feature-icon">🏺</div>
                    <h3 style="color: #1e40af; margin-bottom: 10px;">Aquariums design</h3>
                    <p style="color: #6b7280;">Collections exclusives pour tous les espaces</p>
                </div>
                <div class="feature">
                    <div class="feature-icon">🔧</div>
                    <h3 style="color: #1e40af; margin-bottom: 10px;">Équipements pro</h3>
                    <p style="color: #6b7280;">Matériel professionnel pour aquariophiles exigeants</p>
                </div>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}/conseils" class="cta-button" style="background-color: #059669;">Nos conseils d'experts</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Restons connectés !</p>
            <div class="social-links">
                <a href="#">📘</a>
                <a href="#">📷</a>
                <a href="#">🐦</a>
                <a href="#">🎥</a>
            </div>
            <p style="font-size: 14px; margin-top: 20px;">
                Larguer les Amar - Votre passion, notre expertise<br>
                📞 01 23 45 67 89 | ✉️ contact@larguerlesamar.fr<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 2,
    name: "Confirmation de commande",
    type: "order",
    subject: "Confirmation de votre commande #{{order_id}} - Larguer les Amar",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de commande</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .confirmation-badge { background-color: #10b981; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .order-details { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .order-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .order-total { background-color: #1e40af; color: white; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .status-section { background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta-button { display: inline-block; background-color: #ec4899; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .order-item { flex-direction: column; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="confirmation-badge">✅ Commande confirmée</div>
        </div>

        <div class="content">
            <h1 style="color: #1e40af; text-align: center; margin-bottom: 30px;">Merci pour votre commande !</h1>

            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Bonjour {{customer_name}},<br><br>
                Nous avons bien reçu votre commande #{{order_id}} et nous vous en remercions.
                Votre paiement a été accepté et votre commande est maintenant en cours de préparation.
            </p>

            <div class="order-details">
                <h3 style="color: #1e40af; margin-bottom: 15px;">📦 Détails de votre commande</h3>
                <div class="order-item">
                    <span>Numéro de commande:</span>
                    <strong>{{order_id}}</strong>
                </div>
                <div class="order-item">
                    <span>Date de commande:</span>
                    <strong>{{order_date}}</strong>
                </div>
                <div class="order-item">
                    <span>Méthode de paiement:</span>
                    <strong>{{payment_method}}</strong>
                </div>
                <div class="order-item">
                    <span>Adresse de livraison:</span>
                    <strong>{{delivery_address}}</strong>
                </div>
            </div>

            <div class="order-total">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 18px;">Total de votre commande:</span>
                    <span style="font-size: 24px; font-weight: bold;">{{order_total}}€</span>
                </div>
            </div>

            <div class="status-section">
                <h3 style="margin-bottom: 15px;">🚚 Suivi de votre commande</h3>
                <p style="margin-bottom: 15px;">
                    Vous pouvez suivre l'évolution de votre commande en temps réel depuis votre compte client.
                </p>
                <a href="{{tracking_url}}" class="cta-button" style="background-color: white; color: #059669;">Suivre ma commande</a>
            </div>

            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin-bottom: 10px;">⏰ Délais de livraison</h4>
                <p style="color: #92400e; margin: 0;">
                    Livraison estimée : {{estimated_delivery}}<br>
                    Vous recevrez un email de confirmation lorsque votre commande sera expédiée.
                </p>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}/account/orders" class="cta-button">Voir mes commandes</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Une question ? Contactez-nous !</p>
            <p style="font-size: 14px;">
                📞 01 23 45 67 89 | ✉️ contact@larguerlesamar.fr<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 3,
    name: "Mise à jour statut commande",
    type: "order",
    subject: "Votre commande #{{order_id}} a été {{order_status}} - Larguer les Amar",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mise à jour commande</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .status-badge { padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; font-weight: bold; }
        .status-preparing { background-color: #f59e0b; color: white; }
        .status-shipped { background-color: #3b82f6; color: white; }
        .status-delivered { background-color: #10b981; color: white; }
        .content { padding: 40px 30px; }
        .status-section { padding: 20px; border-radius: 8px; margin: 20px 0; }
        .tracking-info { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta-button { display: inline-block; background-color: #ec4899; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="status-badge {{status_class}}">{{order_status}}</div>
        </div>

        <div class="content">
            <h1 style="color: #1e40af; text-align: center; margin-bottom: 30px;">Mise à jour de votre commande</h1>

            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Bonjour {{customer_name}},<br><br>
                Votre commande #{{order_id}} a changé de statut.
            </p>

            <div class="status-section" style="background-color: {{status_bg_color}};">
                <h3 style="color: {{status_text_color}}; margin-bottom: 15px;">📦 Statut actuel : {{order_status}}</h3>
                <p style="color: {{status_text_color}}; margin: 0;">
                    {{status_message}}
                </p>
            </div>

            {{#if tracking_number}}
            <div class="tracking-info">
                <h4 style="color: #1e40af; margin-bottom: 10px;">🚚 Informations de livraison</h4>
                <p style="margin: 5px 0;"><strong>Transporteur :</strong> {{carrier_name}}</p>
                <p style="margin: 5px 0;"><strong>Numéro de suivi :</strong> {{tracking_number}}</p>
                <p style="margin: 5px 0;"><strong>Livraison estimée :</strong> {{estimated_delivery}}</p>
                <div style="text-align: center; margin-top: 20px;">
                    <a href="{{tracking_url}}" class="cta-button">Suivre mon colis</a>
                </div>
            </div>
            {{/if}}

            <div style="background-color: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #1e40af; margin-bottom: 10px;">📋 Récapitulatif de commande</h4>
                <p style="margin: 5px 0;"><strong>Commande :</strong> #{{order_id}}</p>
                <p style="margin: 5px 0;"><strong>Date :</strong> {{order_date}}</p>
                <p style="margin: 5px 0;"><strong>Total :</strong> {{order_total}}€</p>
            </div>

            {{#if order_delivered}}
            <div style="background-color: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #059669; margin-bottom: 10px;">🎉 Commande livrée !</h4>
                <p style="color: #059669; margin: 0;">
                    Merci d'avoir choisi Larguer les Amar. N'hésitez pas à nous laisser un avis sur vos achats !
                </p>
                <div style="text-align: center; margin-top: 20px;">
                    <a href="{{review_url}}" class="cta-button" style="background-color: #059669;">Laisser un avis</a>
                </div>
            </div>
            {{/if}}

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}/account/orders" class="cta-button">Voir mes commandes</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Besoin d'aide ?</p>
            <p style="font-size: 14px;">
                📞 01 23 45 67 89 | ✉️ contact@larguerlesamar.fr<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 4,
    name: "Facture",
    type: "order",
    subject: "Votre facture #{{invoice_id}} - Commande #{{order_id}}",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Votre facture</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .invoice-badge { background-color: #ec4899; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .invoice-details { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .invoice-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .invoice-table th, .invoice-table td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        .invoice-table th { background-color: #1e40af; color: white; }
        .total-row { background-color: #10b981; color: white; font-weight: bold; }
        .company-info { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .download-button { display: inline-block; background-color: #059669; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .invoice-table { font-size: 12px; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="invoice-badge">📄 Facture</div>
        </div>

        <div class="content">
            <h1 style="color: #1e40af; text-align: center; margin-bottom: 30px;">Votre facture</h1>

            <div class="company-info">
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                    <div>
                        <h4 style="color: #1e40af; margin-bottom: 10px;">Larguer les Amar</h4>
                        <p style="margin: 2px 0;">123 Rue des Aquariums</p>
                        <p style="margin: 2px 0;">75001 Paris, France</p>
                        <p style="margin: 2px 0;">SIRET: 123 456 789 00012</p>
                    </div>
                    <div style="text-align: right;">
                        <h4 style="color: #1e40af; margin-bottom: 10px;">Facture #{{invoice_id}}</h4>
                        <p style="margin: 2px 0;">Date: {{invoice_date}}</p>
                        <p style="margin: 2px 0;">Commande: #{{order_id}}</p>
                    </div>
                </div>
            </div>

            <div class="invoice-details">
                <h3 style="color: #1e40af; margin-bottom: 15px;">📋 Détails client</h3>
                <p style="margin: 5px 0;"><strong>{{customer_name}}</strong></p>
                <p style="margin: 5px 0;">{{customer_address}}</p>
                <p style="margin: 5px 0;">{{customer_email}}</p>
                {{#if customer_phone}}
                <p style="margin: 5px 0;">{{customer_phone}}</p>
                {{/if}}
            </div>

            <table class="invoice-table">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th>Qté</th>
                        <th>Prix unit.</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {{#each order_items}}
                    <tr>
                        <td>{{name}}</td>
                        <td>{{quantity}}</td>
                        <td>{{unit_price}}€</td>
                        <td>{{total_price}}€</td>
                    </tr>
                    {{/each}}
                    <tr class="total-row">
                        <td colspan="3" style="text-align: right;"><strong>Total HT</strong></td>
                        <td><strong>{{subtotal}}€</strong></td>
                    </tr>
                    <tr class="total-row">
                        <td colspan="3" style="text-align: right;"><strong>TVA (20%)</strong></td>
                        <td><strong>{{tax_amount}}€</strong></td>
                    </tr>
                    <tr class="total-row">
                        <td colspan="3" style="text-align: right;"><strong>TOTAL TTC</strong></td>
                        <td><strong>{{total_ttc}}€</strong></td>
                    </tr>
                </tbody>
            </table>

            <div style="background-color: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #1e40af; margin-bottom: 10px;">💳 Informations de paiement</h4>
                <p style="margin: 5px 0;"><strong>Méthode:</strong> {{payment_method}}</p>
                <p style="margin: 5px 0;"><strong>Statut:</strong> <span style="color: #10b981; font-weight: bold;">Payé</span></p>
                <p style="margin: 5px 0;"><strong>Date de paiement:</strong> {{payment_date}}</p>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{invoice_download_url}}" class="download-button">📥 Télécharger la facture PDF</a>
            </div>

            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin-bottom: 10px;">📞 Support client</h4>
                <p style="color: #92400e; margin: 0;">
                    Pour toute question concernant cette facture, contactez notre service client.<br>
                    📞 01 23 45 67 89 | ✉️ facturation@larguerlesamar.fr
                </p>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Merci pour votre confiance !</p>
            <p style="font-size: 14px;">
                Larguer les Amar - Votre spécialiste aquariophilie<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 5,
    name: "Panier abandonné",
    type: "order",
    subject: "Votre panier vous attend - Larguer les Amar",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Panier abandonné</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .urgent-badge { background-color: #ec4899; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; }
        .content { padding: 40px 30px; }
        .cart-items { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cart-item { display: flex; align-items: center; padding: 15px 0; border-bottom: 1px solid #e5e7eb; }
        .item-image { width: 60px; height: 60px; background-color: #e5e7eb; border-radius: 8px; margin-right: 15px; }
        .item-details { flex: 1; }
        .item-price { font-weight: bold; color: #1e40af; }
        .cart-total { background-color: #1e40af; color: white; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .urgency-section { background: linear-gradient(135deg, #ec4899 0%, #f97316 100%); color: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta-button { display: inline-block; background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
        .benefits { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin: 30px 0; }
        .benefit { text-align: center; padding: 15px; background-color: #f8fafc; border-radius: 8px; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .cart-item { flex-direction: column; text-align: center; }
            .benefits { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="urgent-badge">⏰ Votre panier vous attend !</div>
        </div>

        <div class="content">
            <h1 style="color: #1e40af; text-align: center; margin-bottom: 30px;">Votre panier n'attend que vous !</h1>

            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Bonjour {{customer_name}},<br><br>
                Il semble que vous ayez laissé quelques articles dans votre panier. Ne les perdez pas !
                Votre sélection est réservée pour encore {{time_remaining}} heures.
            </p>

            <div class="cart-items">
                <h3 style="color: #1e40af; margin-bottom: 15px;">🛒 Articles dans votre panier</h3>
                {{#each cart_items}}
                <div class="cart-item">
                    <div class="item-image"></div>
                    <div class="item-details">
                        <h4 style="margin: 0 0 5px 0; color: #374151;">{{name}}</h4>
                        <p style="margin: 0; color: #6b7280; font-size: 14px;">Quantité: {{quantity}}</p>
                    </div>
                    <div class="item-price">{{price}}€</div>
                </div>
                {{/each}}
            </div>

            <div class="cart-total">
                <div style="font-size: 18px; margin-bottom: 10px;">Total de votre panier</div>
                <div style="font-size: 28px; font-weight: bold;">{{cart_total}}€</div>
            </div>

            <div class="urgency-section">
                <h3 style="margin-bottom: 15px;">⚡ Offre limitée dans le temps !</h3>
                <p style="margin-bottom: 15px;">
                    Profitez de notre offre spéciale : <strong>{{discount_percentage}}% de réduction</strong>
                    sur votre commande si vous finalisez votre achat maintenant !
                </p>
                <div style="text-align: center;">
                    <a href="{{checkout_url}}" class="cta-button">Finaliser ma commande</a>
                </div>
            </div>

            <div class="benefits">
                <div class="benefit">
                    <div style="font-size: 24px; margin-bottom: 10px;">🚚</div>
                    <h4 style="color: #1e40af; margin-bottom: 5px;">Livraison gratuite</h4>
                    <p style="color: #6b7280; font-size: 14px;">À partir de 50€ d'achat</p>
                </div>
                <div class="benefit">
                    <div style="font-size: 24px; margin-bottom: 10px;">🔒</div>
                    <h4 style="color: #1e40af; margin-bottom: 5px;">Paiement sécurisé</h4>
                    <p style="color: #6b7280; font-size: 14px;">SSL 256 bits</p>
                </div>
                <div class="benefit">
                    <div style="font-size: 24px; margin-bottom: 10px;">↩️</div>
                    <h4 style="color: #1e40af; margin-bottom: 5px;">Retour gratuit</h4>
                    <p style="color: #6b7280; font-size: 14px;">30 jours</p>
                </div>
            </div>

            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin-bottom: 10px;">💡 Conseil d'expert</h4>
                <p style="color: #92400e; margin: 0;">
                    Nos aquariophiles experts sont disponibles pour vous conseiller sur vos achats.
                    N'hésitez pas à nous contacter pour toute question !
                </p>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}" class="cta-button">Continuer mes achats</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Questions ? Notre équipe est là !</p>
            <p style="font-size: 14px;">
                📞 01 23 45 67 89 | ✉️ contact@larguerlesamar.fr<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  }
];

// Fonction utilitaire pour charger les templates dans l'application
export const loadProfessionalTemplates = async () => {
  try {
    const response = await fetch('/api/email-templates/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(professionalEmailTemplates)
    });
    return await response.json();
  } catch (error) {
    console.error('Erreur lors du chargement des templates:', error);
    return null;
  }
};
