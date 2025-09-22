// Templates supplémentaires pour Larguer les Amar
export const additionalEmailTemplates = [
  {
    id: 6,
    name: "Newsletter mensuelle",
    type: "newsletter",
    subject: "🌊 Nouveautés aquariophiles - {{month}} {{year}}",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Newsletter Larguer les Amar</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .newsletter-badge { background-color: #10b981; color: white; padding: 8px 16px; border-radius: 15px; display: inline-block; margin: 20px 0; font-size: 14px; }
        .content { padding: 40px 30px; }
        .hero-section { background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
        .products-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin: 30px 0; }
        .product-card { background-color: #f8fafc; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .product-image { height: 150px; background-color: #e5e7eb; display: flex; align-items: center; justify-content: center; font-size: 48px; }
        .product-info { padding: 15px; }
        .product-price { color: #1e40af; font-weight: bold; font-size: 18px; }
        .cta-button { display: inline-block; background-color: #ec4899; color: white; padding: 12px 25px; text-decoration: none; border-radius: 20px; font-weight: bold; margin: 10px 0; }
        .tips-section { background-color: #e0f2fe; padding: 25px; border-radius: 8px; margin: 30px 0; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        .unsubscribe { font-size: 12px; color: #e0f2fe; margin-top: 20px; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .products-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="newsletter-badge">Newsletter {{month}} {{year}}</div>
        </div>

        <div class="content">
            <div class="hero-section">
                <h1 style="margin-bottom: 15px; font-size: 28px;">Découvrez nos nouveautés !</h1>
                <p style="margin: 0; font-size: 16px; line-height: 1.6;">
                    Bonjour {{customer_name}}, plongez dans l'univers fascinant de l'aquariophilie
                    avec nos dernières arrivées et conseils d'experts.
                </p>
            </div>

            <h2 style="color: #1e40af; text-align: center; margin: 40px 0 20px 0;">🐠 Nouveaux poissons disponibles</h2>

            <div class="products-grid">
                <div class="product-card">
                    <div class="product-image">🐠</div>
                    <div class="product-info">
                        <h3 style="color: #1e40af; margin-bottom: 8px;">Discus Royal Blue</h3>
                        <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">Poisson d'eau douce majestueux</p>
                        <div class="product-price">89,90€</div>
                        <a href="{{product_url}}" class="cta-button">Voir le produit</a>
                    </div>
                </div>

                <div class="product-card">
                    <div class="product-image">🐟</div>
                    <div class="product-info">
                        <h3 style="color: #1e40af; margin-bottom: 8px;">Guppy Endler</h3>
                        <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">Poisson coloré et prolifique</p>
                        <div class="product-price">12,50€</div>
                        <a href="{{product_url}}" class="cta-button">Voir le produit</a>
                    </div>
                </div>

                <div class="product-card">
                    <div class="product-image">🦈</div>
                    <div class="product-info">
                        <h3 style="color: #1e40af; margin-bottom: 8px;">Requin rouge</h3>
                        <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">Poisson d'eau de mer actif</p>
                        <div class="product-price">45,90€</div>
                        <a href="{{product_url}}" class="cta-button">Voir le produit</a>
                    </div>
                </div>
            </div>

            <div class="tips-section">
                <h3 style="color: #1e40af; margin-bottom: 15px;">💡 Conseil du mois</h3>
                <h4 style="color: #1e40af; margin-bottom: 10px;">Maintenance de l'aquarium d'eau de mer</h4>
                <p style="margin: 0; line-height: 1.6;">
                    Pour maintenir un aquarium d'eau de mer en bonne santé, surveillez régulièrement
                    les paramètres suivants : pH (8.1-8.4), densité (1.023-1.025), température (24-26°C)
                    et nitrates (< 20 mg/L). Un test hebdomadaire est recommandé.
                </p>
                <div style="text-align: center; margin-top: 20px;">
                    <a href="{{blog_url}}" class="cta-button" style="background-color: #1e40af;">Lire l'article complet</a>
                </div>
            </div>

            <div style="background-color: #fef3c7; padding: 25px; border-radius: 8px; margin: 30px 0; text-align: center;">
                <h3 style="color: #92400e; margin-bottom: 15px;">🎁 Offre spéciale abonnés</h3>
                <p style="color: #92400e; margin-bottom: 20px;">
                    -10% sur votre prochain achat avec le code NEWSLETTER10
                </p>
                <a href="{{store_url}}/promo" class="cta-button" style="background-color: #f59e0b; color: #92400e;">Profiter de l'offre</a>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}" class="cta-button" style="background-color: #059669; padding: 15px 40px;">Visiter la boutique</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Restons connectés !</p>
            <div style="margin: 20px 0;">
                <a href="#" style="color: white; margin: 0 10px; text-decoration: none;">📘 Facebook</a>
                <a href="#" style="color: white; margin: 0 10px; text-decoration: none;">📷 Instagram</a>
                <a href="#" style="color: white; margin: 0 10px; text-decoration: none;">🐦 Twitter</a>
            </div>
            <p style="font-size: 14px; margin-bottom: 10px;">
                Larguer les Amar - Votre passion aquariophile<br>
                📞 01 23 45 67 89 | ✉️ newsletter@larguerlesamar.fr
            </p>
            <div class="unsubscribe">
                <a href="{{unsubscribe_url}}" style="color: #e0f2fe; text-decoration: underline;">Se désabonner de la newsletter</a>
            </div>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 7,
    name: "Anniversaire client",
    type: "birthday",
    subject: "🎉 Joyeux anniversaire {{customer_name}} ! Cadeau spécial Larguer les Amar",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Joyeux anniversaire</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #ec4899 0%, #f97316 100%); padding: 40px 30px; text-align: center; position: relative; overflow: hidden; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; z-index: 2; position: relative; }
        .birthday-decoration { position: absolute; top: 10px; left: 10px; font-size: 40px; opacity: 0.3; }
        .birthday-decoration:nth-child(2) { top: 10px; right: 10px; }
        .birthday-decoration:nth-child(3) { bottom: 10px; left: 50%; transform: translateX(-50%); }
        .celebration-badge { background-color: #ffffff; color: #ec4899; padding: 10px 20px; border-radius: 25px; display: inline-block; margin: 20px 0; font-weight: bold; }
        .content { padding: 40px 30px; }
        .birthday-message { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 30px; border-radius: 15px; margin: 30px 0; text-align: center; border: 3px solid #f59e0b; }
        .gift-section { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; border-radius: 15px; margin: 30px 0; text-align: center; }
        .gift-code { background-color: #ffffff; color: #1e40af; padding: 15px 25px; border-radius: 25px; display: inline-block; margin: 20px 0; font-weight: bold; font-size: 18px; letter-spacing: 2px; }
        .special-offers { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0; }
        .offer-card { background-color: #f8fafc; padding: 20px; border-radius: 10px; text-align: center; border: 2px solid #e5e7eb; }
        .offer-card.special { border-color: #ec4899; background: linear-gradient(135deg, #fce7f3 0%, #fdf2f8 100%); }
        .cta-button { display: inline-block; background-color: #ec4899; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .special-offers { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="birthday-decoration">🎈</div>
            <div class="birthday-decoration">🎂</div>
            <div class="birthday-decoration">🎉</div>
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="celebration-badge">🎂 Joyeux anniversaire !</div>
        </div>

        <div class="content">
            <div class="birthday-message">
                <h1 style="color: #92400e; margin-bottom: 20px; font-size: 32px;">Joyeux anniversaire {{customer_name}} ! 🎉</h1>
                <p style="color: #92400e; font-size: 18px; margin: 0; line-height: 1.6;">
                    Aujourd'hui est votre jour ! Pour célébrer cet événement spécial,
                    Larguer les Amar vous offre un cadeau exceptionnel.
                </p>
            </div>

            <div class="gift-section">
                <h2 style="margin-bottom: 20px; font-size: 28px;">🎁 Votre cadeau d'anniversaire</h2>
                <p style="margin-bottom: 25px; font-size: 16px; line-height: 1.6;">
                    Profitez de <strong>25% de réduction</strong> sur votre prochain achat !
                    Code valable pendant 30 jours sur tous nos produits aquariophiles.
                </p>
                <div class="gift-code">{{birthday_code}}</div>
                <p style="margin-top: 20px; font-size: 14px; opacity: 0.9;">
                    * Offre valable une fois par client et par année
                </p>
            </div>

            <h3 style="color: #1e40af; text-align: center; margin: 40px 0 20px 0;">Nos suggestions pour votre anniversaire</h3>

            <div class="special-offers">
                <div class="offer-card special">
                    <div style="font-size: 40px; margin-bottom: 15px;">🐠</div>
                    <h4 style="color: #ec4899; margin-bottom: 10px;">Nouveaux poissons</h4>
                    <p style="color: #6b7280; margin-bottom: 15px;">Découvrez nos dernières arrivées</p>
                    <a href="{{store_url}}/poissons" class="cta-button" style="background-color: #ec4899;">Voir les poissons</a>
                </div>

                <div class="offer-card">
                    <div style="font-size: 40px; margin-bottom: 15px;">🏺</div>
                    <h4 style="color: #1e40af; margin-bottom: 10px;">Aquarium design</h4>
                    <p style="color: #6b7280; margin-bottom: 15px;">Pour embellir votre espace</p>
                    <a href="{{store_url}}/aquariums" class="cta-button">Voir les aquariums</a>
                </div>

                <div class="offer-card">
                    <div style="font-size: 40px; margin-bottom: 15px;">🔧</div>
                    <h4 style="color: #1e40af; margin-bottom: 10px;">Équipement pro</h4>
                    <p style="color: #6b7280; margin-bottom: 15px;">Matériel professionnel</p>
                    <a href="{{store_url}}/equipement" class="cta-button">Voir l'équipement</a>
                </div>
            </div>

            <div style="background-color: #e0f2fe; padding: 25px; border-radius: 10px; margin: 30px 0; text-align: center;">
                <h4 style="color: #1e40af; margin-bottom: 15px;">💝 Un merci spécial</h4>
                <p style="color: #374151; margin-bottom: 20px; line-height: 1.6;">
                    Merci pour votre fidélité et votre passion pour l'aquariophilie.
                    Vous faites partie de notre grande famille aquariophile !
                </p>
                <a href="{{store_url}}/account" class="cta-button" style="background-color: #059669;">Mon compte client</a>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}" class="cta-button" style="background-color: #f59e0b; color: #92400e;">Utiliser mon code cadeau</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">Continuez à célébrer avec nous !</p>
            <p style="font-size: 14px;">
                Larguer les Amar - Votre passion aquariophile<br>
                📞 01 23 45 67 89 | ✉️ anniversaire@larguerlesamar.fr<br>
                🏠 123 Rue des Aquariums, 75001 Paris
            </p>
        </div>
    </div>
</body>
</html>`,
    active: true
  },
  {
    id: 8,
    name: "Restock notification",
    type: "restock",
    subject: "🎉 {{product_name}} de nouveau disponible ! - Larguer les Amar",
    content: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Produit de nouveau disponible</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 30px; text-align: center; }
        .logo { font-size: 28px; font-weight: bold; color: #ffffff; margin-bottom: 10px; }
        .available-badge { background-color: #ffffff; color: #10b981; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; font-weight: bold; }
        .content { padding: 40px 30px; }
        .product-hero { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); padding: 30px; border-radius: 15px; margin: 30px 0; text-align: center; }
        .product-image { width: 120px; height: 120px; background-color: #e5e7eb; border-radius: 15px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; font-size: 60px; }
        .urgency-section { background: linear-gradient(135deg, #ec4899 0%, #f97316 100%); color: white; padding: 25px; border-radius: 10px; margin: 30px 0; text-align: center; }
        .price-section { background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .current-price { font-size: 28px; font-weight: bold; color: #1e40af; }
        .old-price { text-decoration: line-through; color: #6b7280; font-size: 18px; }
        .stock-indicator { background-color: #10b981; color: white; padding: 8px 16px; border-radius: 15px; display: inline-block; margin: 10px 0; font-size: 14px; }
        .cta-button { display: inline-block; background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .similar-products { margin: 40px 0; }
        .product-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; }
        .mini-product { background-color: #f8fafc; padding: 15px; border-radius: 8px; text-align: center; }
        .footer { background-color: #1e40af; color: white; padding: 30px; text-align: center; }
        @media (max-width: 600px) {
            .container { width: 100% !important; }
            .product-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🌊 Larguer les Amar</div>
            <div class="available-badge">✅ De nouveau disponible !</div>
        </div>

        <div class="content">
            <h1 style="color: #1e40af; text-align: center; margin-bottom: 30px;">Bonne nouvelle !</h1>

            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Bonjour {{customer_name}},<br><br>
                Le produit que vous souhaitiez est de nouveau en stock !
                Ne manquez pas cette occasion de l'ajouter à votre aquarium.
            </p>

            <div class="product-hero">
                <div class="product-image">{{product_emoji}}</div>
                <h2 style="color: #059669; margin-bottom: 15px; font-size: 24px;">{{product_name}}</h2>
                <p style="color: #374151; margin: 0; line-height: 1.6;">
                    {{product_description}}
                </p>
            </div>

            <div class="price-section">
                <div class="current-price">{{product_price}}€</div>
                {{#if old_price}}
                <div class="old-price">{{old_price}}€</div>
                {{/if}}
                <div class="stock-indicator">🟢 En stock ({{stock_quantity}} disponibles)</div>
            </div>

            <div class="urgency-section">
                <h3 style="margin-bottom: 15px;">⏰ Offre limitée !</h3>
                <p style="margin-bottom: 20px;">
                    Réservez votre {{product_name}} maintenant avant qu'il ne parte à nouveau !
                    Livraison disponible sous 24-48h.
                </p>
                <a href="{{product_url}}" class="cta-button">Commander maintenant</a>
            </div>

            <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 30px 0;">
                <h4 style="color: #92400e; margin-bottom: 10px;">💡 Pourquoi ce produit est spécial</h4>
                <ul style="color: #92400e; margin: 0; padding-left: 20px;">
                    <li>Qualité premium garantie</li>
                    <li>Conseils d'entretien fournis</li>
                    <li>Garantie satisfaction 30 jours</li>
                    <li>Livraison soignée et protégée</li>
                </ul>
            </div>

            <div class="similar-products">
                <h3 style="color: #1e40af; text-align: center; margin-bottom: 20px;">Vous pourriez aussi aimer</h3>
                <div class="product-grid">
                    <div class="mini-product">
                        <div style="font-size: 30px; margin-bottom: 10px;">{{similar_emoji_1}}</div>
                        <h5 style="color: #1e40af; margin-bottom: 5px;">{{similar_name_1}}</h5>
                        <div style="color: #059669; font-weight: bold;">{{similar_price_1}}€</div>
                    </div>
                    <div class="mini-product">
                        <div style="font-size: 30px; margin-bottom: 10px;">{{similar_emoji_2}}</div>
                        <h5 style="color: #1e40af; margin-bottom: 5px;">{{similar_name_2}}</h5>
                        <div style="color: #059669; font-weight: bold;">{{similar_price_2}}€</div>
                    </div>
                    <div class="mini-product">
                        <div style="font-size: 30px; margin-bottom: 10px;">{{similar_emoji_3}}</div>
                        <h5 style="color: #1e40af; margin-bottom: 5px;">{{similar_name_3}}</h5>
                        <div style="color: #059669; font-weight: bold;">{{similar_price_3}}€</div>
                    </div>
                </div>
            </div>

            <div style="text-align: center; margin: 40px 0;">
                <a href="{{store_url}}" class="cta-button" style="background-color: #1e40af;">Voir tous nos produits</a>
            </div>
        </div>

        <div class="footer">
            <p style="margin-bottom: 20px; font-size: 18px;">À bientôt dans notre boutique !</p>
            <p style="font-size: 14px;">
                Larguer les Amar - Votre spécialiste aquariophile<br>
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
