import React from 'react';
import { Fish, Package, Users, Shield, Truck, BarChart3, Sparkles, Star, Award, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-primary-50 to-green-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-blue-900 text-white overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 opacity-10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400 opacity-10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-400 opacity-5 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>
        
        {/* Floating bubbles effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-white opacity-20 rounded-full animate-bounce delay-300"></div>
          <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-primary-200 opacity-30 rounded-full animate-bounce delay-700"></div>
          <div className="absolute bottom-1/4 left-1/3 w-5 h-5 bg-blue-200 opacity-25 rounded-full animate-bounce delay-1000"></div>
          <div className="absolute top-2/3 right-1/3 w-2 h-2 bg-white opacity-40 rounded-full animate-bounce delay-1500"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6 transform hover:scale-110 transition-transform duration-300">
              <div className="relative">
                <Logo size="lg" showText={false} />
                <div className="absolute -inset-4 bg-gradient-to-r from-primary-400 to-blue-400 opacity-20 rounded-full blur-lg animate-pulse"></div>
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-primary-100 to-blue-100 bg-clip-text text-transparent animate-pulse">
              LARGUER LES AMAR
            </h1>
            <div className="flex justify-center mb-6">
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-400 fill-current animate-pulse" style={{animationDelay: `${i * 200}ms`}} />
                ))}
              </div>
            </div>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              🌊 Votre partenaire de confiance en aquariophilie professionnelle 🐠<br/>
              <span className="text-lg text-primary-200">Découvrez notre sélection premium de poissons, plantes et accessoires</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {!user ? (
                <>
                  <button
                    onClick={() => onNavigate('register')}
                    className="group relative bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-1"
                  >
                    <span className="relative z-10 flex items-center">
                      <Sparkles className="w-5 h-5 mr-2" />
                      Devenir Grossiste
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-blue-500 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-300 blur-xl"></div>
                  </button>
                  <button
                    onClick={() => onNavigate('login')}
                    className="group relative border-2 border-white text-white hover:bg-white hover:text-primary-900 px-8 py-4 rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm bg-white bg-opacity-10 hover:bg-opacity-100 transform hover:scale-105"
                  >
                    <span className="flex items-center">
                      <Users className="w-5 h-5 mr-2" />
                      Se Connecter
                    </span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onNavigate('catalog')}
                  className="group bg-gradient-to-r from-primary-500 to-blue-600 hover:from-primary-600 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 hover:-translate-y-1"
                >
                  <span className="flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Découvrir le Catalogue
                    <Sparkles className="w-4 h-4 ml-2 animate-pulse" />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white to-primary-50 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 right-10 w-32 h-32 bg-primary-200 opacity-20 rounded-full blur-2xl"></div>
          <div className="absolute bottom-10 left-10 w-40 h-40 bg-blue-200 opacity-20 rounded-full blur-2xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-4">
              <div className="flex items-center space-x-2 bg-gradient-to-r from-primary-100 to-blue-100 px-4 py-2 rounded-full">
                <Award className="w-5 h-5 text-primary-600" />
                <span className="text-primary-800 font-medium">Excellence Aquariophile</span>
              </div>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-primary-800 to-blue-800 bg-clip-text text-transparent mb-6">
              Pourquoi Choisir LARGUER LES AMAR ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              🌟 Une solution complète pour tous vos besoins en aquariophilie professionnelle 🌟
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group text-center p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-primary-100 hover:border-primary-300 transform hover:scale-105 hover:-translate-y-2 relative overflow-hidden"
                style={{animationDelay: `${index * 150}ms`}}
              >
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-blue-500 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl"></div>
                
                <div className="relative z-10">
                  <div className="flex justify-center mb-6">
                    <div className="p-4 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-110 group-hover:rotate-6">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-primary-700 transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                    {feature.description}
                  </p>
                </div>
                
                {/* Sparkle effect */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <Sparkles className="w-5 h-5 text-primary-400 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 via-blue-600 to-primary-700 text-white relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="grid grid-cols-8 gap-4 h-full">
              {[...Array(32)].map((_, i) => (
                <div 
                  key={i} 
                  className="bg-white rounded-full w-2 h-2 animate-pulse" 
                  style={{animationDelay: `${i * 100}ms`, animationDuration: '3s'}}
                ></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Globe className="w-8 h-8 mr-3 animate-spin" style={{animationDuration: '10s'}} />
              Nos Chiffres Parlent
              <Globe className="w-8 h-8 ml-3 animate-spin" style={{animationDuration: '10s', animationDirection: 'reverse'}} />
            </h2>
            <p className="text-primary-100 text-lg">Des résultats qui témoignent de notre expertise</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="group transform hover:scale-110 transition-all duration-300">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 hover:bg-opacity-20 transition-all duration-300 border border-white border-opacity-20">
                <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  154+
                </div>
                <div className="text-primary-100 font-medium">🐠 Produits en stock</div>
              </div>
            </div>
            <div className="group transform hover:scale-110 transition-all duration-300">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 hover:bg-opacity-20 transition-all duration-300 border border-white border-opacity-20">
                <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-300 to-blue-300 bg-clip-text text-transparent">
                  250+
                </div>
                <div className="text-primary-100 font-medium">👥 Clients satisfaits</div>
              </div>
            </div>
            <div className="group transform hover:scale-110 transition-all duration-300">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 hover:bg-opacity-20 transition-all duration-300 border border-white border-opacity-20">
                <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                  24h
                </div>
                <div className="text-primary-100 font-medium">🚚 Livraison express</div>
              </div>
            </div>
            <div className="group transform hover:scale-110 transition-all duration-300">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 hover:bg-opacity-20 transition-all duration-300 border border-white border-opacity-20">
                <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-300 to-yellow-300 bg-clip-text text-transparent">
                  99%
                </div>
                <div className="text-primary-100 font-medium">⭐ Taux de satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-b from-primary-50 to-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-20 h-20 bg-blue-200 opacity-30 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-32 h-32 bg-primary-200 opacity-30 rounded-full blur-xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-primary-800 to-blue-800 bg-clip-text text-transparent mb-6">
              Ce Que Disent Nos Clients 💬
            </h2>
            <p className="text-xl text-gray-600">Des témoignages qui parlent d'eux-mêmes</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Marie Dubois",
                role: "Propriétaire d'animalerie",
                content: "Service exceptionnel ! Les poissons arrivent toujours en parfaite santé et le support client est fantastique. 🐠✨",
                rating: 5
              },
              {
                name: "Jean-Pierre Martin",
                role: "Aquariophile professionnel",
                content: "La qualité des produits est incomparable. Je recommande à tous les professionnels de l'aquariophilie ! 🌟",
                rating: 5
              },
              {
                name: "Sophie Chen",
                role: "Gestionnaire de centre aquatique",
                content: "Livraison rapide et prix compétitifs. Exactement ce qu'il faut pour notre business. Merci LARGUER LES AMAR ! 🚚💚",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div 
                key={index} 
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-primary-100 hover:border-primary-300 transform hover:scale-105 hover:-translate-y-2"
                style={{animationDelay: `${index * 200}ms`}}
              >
                <div className="flex justify-center mb-4">
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current animate-pulse" style={{animationDelay: `${i * 100}ms`}} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 text-center mb-6 italic leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div className="text-center border-t border-primary-100 pt-4">
                  <div className="font-bold text-primary-700">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-20 bg-gradient-to-br from-primary-900 via-blue-900 to-purple-900 text-white relative overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-500 opacity-10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500 opacity-10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          </div>
          
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 p-3 rounded-full animate-bounce">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-white via-primary-100 to-blue-100 bg-clip-text text-transparent">
              Prêt à Plonger dans l'Aventure ? 🌊
            </h2>
            <p className="text-xl text-primary-100 mb-10 leading-relaxed">
              🚀 Rejoignez notre réseau de professionnels et accédez à des tarifs grossiste exclusifs<br/>
              <span className="text-lg text-primary-200">Votre succès en aquariophilie commence ici !</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => onNavigate('register')}
                className="group relative bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 hover:from-yellow-600 hover:via-orange-600 hover:to-red-600 text-white px-10 py-5 rounded-2xl font-bold text-lg transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:scale-110 hover:-translate-y-2"
              >
                <span className="relative z-10 flex items-center">
                  <Award className="w-6 h-6 mr-3 animate-pulse" />
                  Créer un Compte Professionnel
                  <Sparkles className="w-5 h-5 ml-3 animate-spin" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-violet-500 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 blur-xl"></div>
              </button>
              <div className="text-primary-200 text-sm">
                ✨ Inscription gratuite • Validation sous 24h ✨
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;