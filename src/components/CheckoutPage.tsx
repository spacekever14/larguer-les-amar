import React, { useState } from 'react';
import { 
  ArrowLeft, CreditCard, MapPin, User, Phone, Mail, 
  Building, Calendar, Lock, Check, AlertCircle 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface CheckoutPageProps {
  onNavigate: (page: string) => void;
}

interface PaymentData {
  // Informations de facturation
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  
  // Adresse de facturation
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  
  // Adresse de livraison (si différente)
  differentShippingAddress: boolean;
  shippingAddress: string;
  shippingCity: string;
  shippingProvince: string;
  shippingPostalCode: string;
  shippingCountry: string;
  
  // Informations de paiement
  paymentMethod: 'credit_card' | 'invoice' | 'bank_transfer';
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardName: string;
  
  // Conditions
  termsAccepted: boolean;
  saveInfo: boolean;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const { items, getTotalPrice, clearCart, checkout } = useCart();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [paymentData, setPaymentData] = useState<PaymentData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    address: user?.address || '',
    city: user?.city || '',
    province: user?.province || '',
    postalCode: user?.postalCode || '',
    country: 'Canada',
    differentShippingAddress: false,
    shippingAddress: '',
    shippingCity: '',
    shippingProvince: '',
    shippingPostalCode: '',
    shippingCountry: 'Canada',
    paymentMethod: 'credit_card',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    termsAccepted: false,
    saveInfo: false
  });

  const totalPrice = getTotalPrice();
  const tax = totalPrice * 0.14975; // TVQ Québec
  const finalTotal = totalPrice + tax;

  const handleInputChange = (field: keyof PaymentData, value: string | boolean) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
    // Effacer l'erreur quand l'utilisateur corrige
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      // Validation des informations de facturation
      if (!paymentData.firstName.trim()) newErrors.firstName = 'Prénom requis';
      if (!paymentData.lastName.trim()) newErrors.lastName = 'Nom requis';
      if (!paymentData.email.trim()) newErrors.email = 'Email requis';
      if (!paymentData.phone.trim()) newErrors.phone = 'Téléphone requis';
      if (!paymentData.address.trim()) newErrors.address = 'Adresse requise';
      if (!paymentData.city.trim()) newErrors.city = 'Ville requise';
      if (!paymentData.province.trim()) newErrors.province = 'Province requise';
      if (!paymentData.postalCode.trim()) newErrors.postalCode = 'Code postal requis';

      if (paymentData.differentShippingAddress) {
        if (!paymentData.shippingAddress.trim()) newErrors.shippingAddress = 'Adresse de livraison requise';
        if (!paymentData.shippingCity.trim()) newErrors.shippingCity = 'Ville de livraison requise';
        if (!paymentData.shippingProvince.trim()) newErrors.shippingProvince = 'Province de livraison requise';
        if (!paymentData.shippingPostalCode.trim()) newErrors.shippingPostalCode = 'Code postal de livraison requis';
      }
    }

    if (step === 2) {
      // Validation du paiement
      if (paymentData.paymentMethod === 'credit_card') {
        if (!paymentData.cardNumber.trim()) newErrors.cardNumber = 'Numéro de carte requis';
        if (!paymentData.expiryDate.trim()) newErrors.expiryDate = 'Date d\'expiration requise';
        if (!paymentData.cvv.trim()) newErrors.cvv = 'CVV requis';
        if (!paymentData.cardName.trim()) newErrors.cardName = 'Nom sur la carte requis';
      }
    }

    if (step === 3) {
      // Validation finale
      if (!paymentData.termsAccepted) newErrors.termsAccepted = 'Vous devez accepter les conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => (prev < 3 ? (prev + 1) as 1 | 2 | 3 : prev));
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => (prev > 1 ? (prev - 1) as 1 | 2 | 3 : prev));
  };

  const handleSubmitOrder = async () => {
    if (!validateStep(3)) return;

    setIsProcessing(true);
    try {
      if (paymentData.paymentMethod === 'credit_card') {
        // Traitement du paiement par carte de crédit avec Stripe
        await handleStripePayment();
      } else {
        // Pour les autres méthodes (facture, virement), créer la commande directement
        const success = await checkout();
        if (success) {
          alert('Commande passée avec succès ! Vous allez recevoir un email de confirmation.');
          onNavigate('account');
        } else {
          throw new Error('Erreur lors de la commande');
        }
      }
    } catch (error) {
      alert('Erreur lors du traitement de la commande. Veuillez réessayer.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStripePayment = async () => {
    try {
      console.log('🔄 Traitement du paiement Stripe RÉEL...');
      console.log('� Montant:', totalPrice, 'CAD');
      
      // 1. Traitement complet du paiement côté backend (plus sécurisé)
      const response = await fetch('http://localhost:3001/api/process-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: Math.round(totalPrice * 100), // Convertir en centimes
          currency: 'cad',
          items: items,
          payment_method_data: {
            type: 'card',
            card: {
              number: paymentData.cardNumber.replace(/\s/g, ''),
              exp_month: parseInt(paymentData.expiryDate.split('/')[0]),
              exp_year: parseInt('20' + paymentData.expiryDate.split('/')[1]),
              cvc: paymentData.cvv,
            },
            billing_details: {
              name: `${paymentData.firstName} ${paymentData.lastName}`,
              email: paymentData.email,
              address: {
                line1: paymentData.address,
                city: paymentData.city,
                state: paymentData.province,
                postal_code: paymentData.postalCode,
                country: 'CA',
              },
            },
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du traitement du paiement');
      }

      const data = await response.json();
      console.log('✅ Paiement traité avec succès:', data);

      alert(`💳 PAIEMENT RÉEL TRAITÉ AVEC SUCCÈS !

✅ Montant chargé: ${data.amount} CAD
🏦 Transaction ID: ${data.paymentIntentId}
📋 Commande #${data.orderId}
📧 Reçu envoyé par email

Merci pour votre achat !`);
      
      onNavigate('account');

    } catch (error: any) {
      console.error('❌ Erreur de paiement:', error);
      alert(`❌ Erreur de paiement:

${error.message}

Veuillez vérifier vos informations de carte et réessayer.`);
      throw error;
    }
  };

  const formatCardNumber = (value: string) => {
    // Formater le numéro de carte avec des espaces
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    // Formater MM/YY
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Panier vide</h2>
          <p className="text-gray-600 mb-4">
            Votre panier est vide. Ajoutez des produits avant de procéder au paiement.
          </p>
          <button
            onClick={() => onNavigate('catalog')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg"
          >
            Voir le catalogue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => onNavigate('cart')}
            className="flex items-center text-emerald-600 hover:text-emerald-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour au panier
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900">Finaliser la commande</h1>
          
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    step <= currentStep 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    {step < currentStep ? <Check className="h-4 w-4" /> : step}
                  </div>
                  {step < 3 && (
                    <div className={`flex-1 h-2 mx-3 rounded ${
                      step < currentStep ? 'bg-emerald-600' : 'bg-gray-300'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-600">
              <span>Adresses</span>
              <span>Paiement</span>
              <span>Confirmation</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire principal */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              {/* Étape 1: Informations de facturation et livraison */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Informations de facturation
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Prénom *
                      </label>
                      <input
                        type="text"
                        value={paymentData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          errors.firstName ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom *
                      </label>
                      <input
                        type="text"
                        value={paymentData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          errors.lastName ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Mail className="inline h-4 w-4 mr-1" />
                        Email *
                      </label>
                      <input
                        type="email"
                        value={paymentData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Phone className="inline h-4 w-4 mr-1" />
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        value={paymentData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          errors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Building className="inline h-4 w-4 mr-1" />
                      Entreprise
                    </label>
                    <input
                      type="text"
                      value={paymentData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900 flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      Adresse de facturation
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Adresse *
                      </label>
                      <input
                        type="text"
                        value={paymentData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          errors.address ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Ville *
                        </label>
                        <input
                          type="text"
                          value={paymentData.city}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            errors.city ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Province *
                        </label>
                        <select
                          value={paymentData.province}
                          onChange={(e) => handleInputChange('province', e.target.value)}
                          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            errors.province ? 'border-red-500' : 'border-gray-300'
                          }`}
                        >
                          <option value="">Sélectionner</option>
                          <option value="QC">QC</option>
                          <option value="ON">ON</option>
                          <option value="BC">BC</option>
                          <option value="AB">AB</option>
                          <option value="MB">MB</option>
                          <option value="SK">SK</option>
                          <option value="NS">NS</option>
                          <option value="NB">NB</option>
                          <option value="NL">NL</option>
                          <option value="PE">PE</option>
                          <option value="NT">NT</option>
                          <option value="NU">NU</option>
                          <option value="YT">YT</option>
                        </select>
                        {errors.province && <p className="mt-1 text-sm text-red-600">{errors.province}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Code postal *
                        </label>
                        <input
                          type="text"
                          value={paymentData.postalCode}
                          onChange={(e) => handleInputChange('postalCode', e.target.value.toUpperCase())}
                          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            errors.postalCode ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="H1A 1A1"
                        />
                        {errors.postalCode && <p className="mt-1 text-sm text-red-600">{errors.postalCode}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Adresse de livraison différente */}
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={paymentData.differentShippingAddress}
                        onChange={(e) => handleInputChange('differentShippingAddress', e.target.checked)}
                        className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Livrer à une adresse différente
                      </span>
                    </label>
                  </div>

                  {paymentData.differentShippingAddress && (
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                      <h3 className="text-lg font-medium text-gray-900">
                        Adresse de livraison
                      </h3>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Adresse *
                        </label>
                        <input
                          type="text"
                          value={paymentData.shippingAddress}
                          onChange={(e) => handleInputChange('shippingAddress', e.target.value)}
                          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            errors.shippingAddress ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.shippingAddress && <p className="mt-1 text-sm text-red-600">{errors.shippingAddress}</p>}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ville *
                          </label>
                          <input
                            type="text"
                            value={paymentData.shippingCity}
                            onChange={(e) => handleInputChange('shippingCity', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              errors.shippingCity ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.shippingCity && <p className="mt-1 text-sm text-red-600">{errors.shippingCity}</p>}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Province *
                          </label>
                          <select
                            value={paymentData.shippingProvince}
                            onChange={(e) => handleInputChange('shippingProvince', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              errors.shippingProvince ? 'border-red-500' : 'border-gray-300'
                            }`}
                          >
                            <option value="">Sélectionner</option>
                            <option value="QC">QC</option>
                            <option value="ON">ON</option>
                            <option value="BC">BC</option>
                            <option value="AB">AB</option>
                            <option value="MB">MB</option>
                            <option value="SK">SK</option>
                            <option value="NS">NS</option>
                            <option value="NB">NB</option>
                            <option value="NL">NL</option>
                            <option value="PE">PE</option>
                            <option value="NT">NT</option>
                            <option value="NU">NU</option>
                            <option value="YT">YT</option>
                          </select>
                          {errors.shippingProvince && <p className="mt-1 text-sm text-red-600">{errors.shippingProvince}</p>}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Code postal *
                          </label>
                          <input
                            type="text"
                            value={paymentData.shippingPostalCode}
                            onChange={(e) => handleInputChange('shippingPostalCode', e.target.value.toUpperCase())}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              errors.shippingPostalCode ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="H1A 1A1"
                          />
                          {errors.shippingPostalCode && <p className="mt-1 text-sm text-red-600">{errors.shippingPostalCode}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Étape 2: Méthode de paiement */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Méthode de paiement
                  </h2>

                  <div className="space-y-4">
                    {/* Méthodes de paiement */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        paymentData.paymentMethod === 'credit_card' 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="credit_card"
                          checked={paymentData.paymentMethod === 'credit_card'}
                          onChange={(e) => handleInputChange('paymentMethod', e.target.value as 'credit_card')}
                          className="sr-only"
                        />
                        <div className="text-center">
                          <CreditCard className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                          <div className="font-medium">Carte de crédit</div>
                          <div className="text-sm text-gray-500">Visa, Mastercard, Amex</div>
                        </div>
                      </label>

                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        paymentData.paymentMethod === 'invoice' 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="invoice"
                          checked={paymentData.paymentMethod === 'invoice'}
                          onChange={(e) => handleInputChange('paymentMethod', e.target.value as 'invoice')}
                          className="sr-only"
                        />
                        <div className="text-center">
                          <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                          <div className="font-medium">Facture 30 jours</div>
                          <div className="text-sm text-gray-500">Paiement à terme</div>
                        </div>
                      </label>

                      <label className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        paymentData.paymentMethod === 'bank_transfer' 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bank_transfer"
                          checked={paymentData.paymentMethod === 'bank_transfer'}
                          onChange={(e) => handleInputChange('paymentMethod', e.target.value as 'bank_transfer')}
                          className="sr-only"
                        />
                        <div className="text-center">
                          <Building className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                          <div className="font-medium">Virement bancaire</div>
                          <div className="text-sm text-gray-500">Transfert direct</div>
                        </div>
                      </label>
                    </div>

                    {/* Formulaire carte de crédit */}
                    {paymentData.paymentMethod === 'credit_card' && (
                      <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Numéro de carte *
                          </label>
                          <input
                            type="text"
                            value={paymentData.cardNumber}
                            onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              errors.cardNumber ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                          />
                          {errors.cardNumber && <p className="mt-1 text-sm text-red-600">{errors.cardNumber}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Date d'expiration *
                            </label>
                            <input
                              type="text"
                              value={paymentData.expiryDate}
                              onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                                errors.expiryDate ? 'border-red-500' : 'border-gray-300'
                              }`}
                              placeholder="MM/YY"
                              maxLength={5}
                            />
                            {errors.expiryDate && <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              CVV *
                            </label>
                            <input
                              type="text"
                              value={paymentData.cvv}
                              onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))}
                              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                                errors.cvv ? 'border-red-500' : 'border-gray-300'
                              }`}
                              placeholder="123"
                              maxLength={4}
                            />
                            {errors.cvv && <p className="mt-1 text-sm text-red-600">{errors.cvv}</p>}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nom sur la carte *
                          </label>
                          <input
                            type="text"
                            value={paymentData.cardName}
                            onChange={(e) => handleInputChange('cardName', e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              errors.cardName ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="Nom comme sur la carte"
                          />
                          {errors.cardName && <p className="mt-1 text-sm text-red-600">{errors.cardName}</p>}
                        </div>

                        <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-md">
                          <Lock className="h-5 w-5 text-red-600 mr-3" />
                          <div className="text-sm text-red-800">
                            <strong>🚨 PAIEMENTS RÉELS ACTIVÉS:</strong> Votre carte sera chargée réellement.
                            <br />
                            <span className="text-xs opacity-75">Test: 4242 4242 4242 4242 | Production: Vraies cartes</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Information facture 30 jours */}
                    {paymentData.paymentMethod === 'invoice' && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start">
                          <Calendar className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                          <div className="text-sm text-blue-800">
                            <strong>Paiement à 30 jours:</strong> Une facture sera générée et envoyée par email. 
                            Le paiement sera dû dans les 30 jours suivant la livraison.
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Information virement bancaire */}
                    {paymentData.paymentMethod === 'bank_transfer' && (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="flex items-start">
                          <Building className="h-5 w-5 text-gray-600 mr-3 mt-0.5" />
                          <div className="text-sm text-gray-700">
                            <strong>Virement bancaire:</strong> Les informations bancaires vous seront envoyées 
                            par email après confirmation de la commande.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Étape 3: Confirmation */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <Check className="h-5 w-5 mr-2" />
                    Confirmation de commande
                  </h2>

                  {/* Résumé des informations */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Adresse de facturation */}
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-medium text-gray-900 mb-2">Adresse de facturation</h3>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>{paymentData.firstName} {paymentData.lastName}</div>
                          {paymentData.company && <div>{paymentData.company}</div>}
                          <div>{paymentData.address}</div>
                          <div>{paymentData.city}, {paymentData.province} {paymentData.postalCode}</div>
                          <div>{paymentData.country}</div>
                        </div>
                      </div>

                      {/* Adresse de livraison */}
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-medium text-gray-900 mb-2">Adresse de livraison</h3>
                        <div className="text-sm text-gray-600 space-y-1">
                          {paymentData.differentShippingAddress ? (
                            <>
                              <div>{paymentData.firstName} {paymentData.lastName}</div>
                              <div>{paymentData.shippingAddress}</div>
                              <div>{paymentData.shippingCity}, {paymentData.shippingProvince} {paymentData.shippingPostalCode}</div>
                              <div>{paymentData.shippingCountry}</div>
                            </>
                          ) : (
                            <>
                              <div>{paymentData.firstName} {paymentData.lastName}</div>
                              {paymentData.company && <div>{paymentData.company}</div>}
                              <div>{paymentData.address}</div>
                              <div>{paymentData.city}, {paymentData.province} {paymentData.postalCode}</div>
                              <div>{paymentData.country}</div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Méthode de paiement */}
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-medium text-gray-900 mb-2">Méthode de paiement</h3>
                      <div className="text-sm text-gray-600">
                        {paymentData.paymentMethod === 'credit_card' && (
                          <>Carte de crédit se terminant par {paymentData.cardNumber.slice(-4)}</>
                        )}
                        {paymentData.paymentMethod === 'invoice' && <>Facture à 30 jours</>}
                        {paymentData.paymentMethod === 'bank_transfer' && <>Virement bancaire</>}
                      </div>
                    </div>

                    {/* Conditions et options */}
                    <div className="space-y-3">
                      <label className="flex items-start">
                        <input
                          type="checkbox"
                          checked={paymentData.termsAccepted}
                          onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                          className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded mt-1"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          J'accepte les <a href="#" className="text-emerald-600 hover:underline">conditions générales de vente</a> et 
                          la <a href="#" className="text-emerald-600 hover:underline">politique de confidentialité</a> *
                        </span>
                      </label>
                      {errors.termsAccepted && <p className="ml-6 text-sm text-red-600">{errors.termsAccepted}</p>}

                      <label className="flex items-start">
                        <input
                          type="checkbox"
                          checked={paymentData.saveInfo}
                          onChange={(e) => handleInputChange('saveInfo', e.target.checked)}
                          className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded mt-1"
                        />
                        <span className="ml-2 text-sm text-gray-700">
                          Sauvegarder mes informations pour les prochaines commandes
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Boutons de navigation */}
              <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                  onClick={handlePreviousStep}
                  disabled={currentStep === 1}
                  className={`px-6 py-2 rounded-lg font-medium ${
                    currentStep === 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Précédent
                </button>

                {currentStep < 3 ? (
                  <button
                    onClick={handleNextStep}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700"
                  >
                    Suivant
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitOrder}
                    disabled={isProcessing}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:bg-gray-400 flex items-center"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Traitement...
                      </>
                    ) : (
                      'Finaliser la commande'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Résumé de commande */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Résumé de commande</h3>
              
              {/* Articles */}
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center space-x-3">
                    <img
                      src={item.product.imageUrl || '/images/placeholder.jpg'}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Qté: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {(item.product.price * item.quantity).toFixed(2)} CAD
                    </p>
                  </div>
                ))}
              </div>

              {/* Totaux */}
              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sous-total:</span>
                  <span className="text-gray-900">{totalPrice.toFixed(2)} CAD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Taxes (TVQ 14.975%):</span>
                  <span className="text-gray-900">{tax.toFixed(2)} CAD</span>
                </div>
                {totalPrice >= 500 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Livraison gratuite:</span>
                    <span>0.00 CAD</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-2">
                  <span>Total:</span>
                  <span className="text-emerald-600">{finalTotal.toFixed(2)} CAD</span>
                </div>
              </div>

              {/* Badges de sécurité */}
              <div className="mt-6 space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Lock className="h-4 w-4 mr-2" />
                  Paiement sécurisé SSL
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Check className="h-4 w-4 mr-2" />
                  Garantie de satisfaction
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
