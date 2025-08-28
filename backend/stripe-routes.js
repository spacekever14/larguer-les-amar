const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Route pour créer un Payment Intent
app.post('/api/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'cad' } = req.body;
    const userId = req.user.userId;

    // Vérifier que l'utilisateur est validé
    db.get('SELECT isValidated, role, email FROM users WHERE id = ?', [userId], async (err, user) => {
      if (err || !user || (!user.isValidated && user.role !== 'admin')) {
        return res.status(403).json({ error: 'Compte non validé pour passer commande' });
      }

      try {
        // Créer un Payment Intent avec Stripe
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount), // Montant en centimes
          currency: currency,
          automatic_payment_methods: {
            enabled: true,
          },
          metadata: {
            userId: userId,
            userEmail: user.email
          }
        });

        res.json({
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id
        });

      } catch (stripeError) {
        console.error('Erreur Stripe:', stripeError);
        res.status(500).json({ error: 'Erreur lors de la création du paiement' });
      }
    });

  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour confirmer le paiement et créer la commande
app.post('/api/confirm-payment', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, items, total } = req.body;
    const userId = req.user.userId;

    // Vérifier le paiement avec Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ error: 'Paiement non confirmé' });
    }

    // Créer la commande en base de données
    db.run('INSERT INTO orders (userId, total, paymentIntentId, paymentStatus) VALUES (?, ?, ?, ?)', 
      [userId, total, paymentIntentId, 'paid'], function(err) {
      
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la création de la commande' });
      }

      const orderId = this.lastID;

      // Ajouter les items de la commande
      const stmt = db.prepare('INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)');
      
      items.forEach(item => {
        stmt.run([orderId, item.productId, item.quantity, item.price]);
      });
      
      stmt.finalize();

      res.json({ 
        message: 'Commande créée avec succès',
        orderId: orderId,
        paymentStatus: 'paid'
      });
    });

  } catch (error) {
    console.error('Erreur confirmation paiement:', error);
    res.status(500).json({ error: 'Erreur lors de la confirmation du paiement' });
  }
});

// Webhook Stripe pour les événements de paiement
app.post('/api/stripe-webhook', express.raw({type: 'application/json'}), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Traiter l'événement
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('✅ Paiement réussi:', paymentIntent.id);
      
      // Mettre à jour le statut en base de données
      db.run('UPDATE orders SET paymentStatus = ? WHERE paymentIntentId = ?', 
        ['paid', paymentIntent.id]);
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('❌ Paiement échoué:', failedPayment.id);
      
      // Mettre à jour le statut en base de données
      db.run('UPDATE orders SET paymentStatus = ? WHERE paymentIntentId = ?', 
        ['failed', failedPayment.id]);
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({received: true});
});
