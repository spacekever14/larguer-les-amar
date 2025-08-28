// Configuration Stripe Frontend
// REMPLACEZ 'pk_test_...' par votre vraie clé publique Stripe

export const STRIPE_CONFIG = {
  // Clé publique Stripe (commence par pk_test_ ou pk_live_)
  publicKey: 'pk_test_51NiAmRECMwJWTeB7puPeRJBLTv1EY9swnsg8pzwjFRAKEYuBJmhMdIrd34hpXADzooHreVrA1qj0zRxWwsjDqiWu00KNujnj9l',
  
  // Configuration pour le Canada
  currency: 'cad',
  
  // Options de paiement
  paymentMethods: {
    card: true,
    apple_pay: true,
    google_pay: true
  }
};

// Fonction utilitaire pour charger Stripe
import { loadStripe } from '@stripe/stripe-js';

export const stripePromise = loadStripe(STRIPE_CONFIG.publicKey);
