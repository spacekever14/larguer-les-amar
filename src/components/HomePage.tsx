import React from 'react';
import { Fish, Package, Users, Shield, Truck, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { user, isValidatedCustomer } = useAuth();

  const features = [
    {
      icon: <Fish className="h-8 w-8" />,
      title: 'Poissons d\'Exception',
      description: 'Large sélection de poissons d\'eau douce et salée, des variétés communes aux raretés.'
    },
    {
      icon: <Package className="h-8 w-8" />,
      title: 'Accessoires Pro',
      description: 'Équipements et accessoires de qualité professionnelle pour tous vos besoins.'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Service B2B',
      description: 'Service dédié aux professionnels avec tarifs grossiste et support personnalisé.'
    },
    {
      icon: <Truck className="h-8 w-8" />,
      title: 'Livraison Spécialisée',
      description: 'Transport adapté aux animaux vivants avec garantie de fraîcheur.'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Qualité Garantie',
      description: 'Tous nos produits sont sélectionnés et contrôlés par nos experts.'
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: 'Gestion Simplifiée',
      description: 'Interface intuitive pour gérer vos commandes et suivre votre inventaire.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 text-white py-20">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Grossiste en
              <span className="text-emerald-400"> Aquariophilie</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Votre partenaire de confiance pour l'approvisionnement en poissons, plantes et accessoires d'aquarium.
              Solutions professionnelles pour magasins et distributeurs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!user ? (
                <>
                  <button
                    onClick={() => onNavigate('register')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
                  >
                    Devenir Grossiste
                  </button>
                  <button
                    onClick={() => onNavigate('login')}
                    className="border-2 border-white text-white hover:bg-white hover:text-slate-900 px-8 py-4 rounded-lg font-semibold transition-colors"
                  >
                    Se Connecter
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onNavigate('catalog')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
                >
                  Découvrir le Catalogue
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Pourquoi Choisir LARGUER LES AMAR ?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nous offrons une solution complète pour tous vos besoins en aquariophilie professionnelle
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">500+</div>
              <div className="text-gray-600">Produits en stock</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">150+</div>
              <div className="text-gray-600">Clients satisfaits</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">24h</div>
              <div className="text-gray-600">Livraison express</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-600 mb-2">99%</div>
              <div className="text-gray-600">Taux de satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-16 bg-slate-900 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-4">Prêt à Commencer ?</h2>
            <p className="text-lg text-gray-300 mb-8">
              Rejoignez notre réseau de professionnels et accédez à des tarifs grossiste exclusifs
            </p>
            <button
              onClick={() => onNavigate('register')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
            >
              Créer un Compte Professionnel
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;