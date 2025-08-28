import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

// Clé publique Stripe (à remplacer par votre vraie clé)
const stripePromise = loadStripe('pk_test_YOUR_STRIPE_PUBLIC_KEY');

interface StripeCheckoutProps {
  amount: number; // En centimes
  onSuccess: () => void;
  onError: (error: string) => void;
}

export const StripeCheckout: React.FC<StripeCheckoutProps> = ({ 
  amount, 
  onSuccess, 
  onError 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe not loaded');

      // Créer une session de paiement côté backend
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: amount,
          currency: 'cad'
        })
      });

      const { clientSecret } = await response.json();

      // Confirmer le paiement
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: {
            // Les données de carte seraient collectées par Stripe Elements
          }
        }
      });

      if (result.error) {
        onError(result.error.message || 'Erreur de paiement');
      } else {
        onSuccess();
      }
    } catch (error) {
      onError('Erreur lors du traitement du paiement');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">
          💳 Paiement Sécurisé avec Stripe
        </h3>
        <p className="text-sm text-blue-800">
          • Chiffrement SSL/TLS
          • Conforme PCI DSS
          • Accepte Visa, MasterCard, American Express
        </p>
      </div>

      <button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
      >
        {isProcessing ? 'Traitement...' : `Payer ${(amount / 100).toFixed(2)} CAD`}
      </button>
    </div>
  );
};
