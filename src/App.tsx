import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import HomePage from './components/HomePage';
import CatalogPage from './components/CatalogPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import CartPage from './components/CartPage';
import OrdersPage from './components/OrdersPage';
import AdminDashboard from './components/AdminDashboard';
import { useAuth } from './context/AuthContext';

type PageType = 'home' | 'catalog' | 'login' | 'register' | 'cart' | 'admin' | 'about' | 'profile' | 'orders' | 'checkout';

const AppContent: React.FC = () => {
  // Déterminer la page actuelle à partir de l'URL
  const getPageFromUrl = (): PageType => {
    const path = window.location.pathname;
    if (path === '/' || path === '/home') return 'home';
    if (path === '/catalog') return 'catalog';
    if (path === '/login') return 'login';
    if (path === '/register') return 'register';
    if (path === '/cart') return 'cart';
    if (path === '/admin') return 'admin';
    if (path === '/about') return 'about';
    if (path === '/orders') return 'orders';
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<PageType>(getPageFromUrl);
  const { user } = useAuth();

  // Écouter les changements d'URL
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getPageFromUrl());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (page: string) => {
    const newPage = page as PageType;
    setCurrentPage(newPage);
    
    // Mettre à jour l'URL
    const path = newPage === 'home' ? '/' : `/${newPage}`;
    window.history.pushState({}, '', path);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'catalog':
        return <CatalogPage onNavigate={handleNavigate} />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;
      case 'register':
        return <RegisterPage onNavigate={handleNavigate} />;
      case 'cart':
        return <CartPage onNavigate={handleNavigate} />;
      case 'orders':
        return <OrdersPage onNavigate={handleNavigate} />;
      case 'admin':
        if (user?.role === 'admin') {
          return <AdminDashboard />;
        } else {
          setCurrentPage('home');
          return <HomePage onNavigate={handleNavigate} />;
        }
      case 'about':
        return (
          <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-lg shadow p-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">À propos de LARGUER LES AMAR</h1>
                <div className="prose prose-lg">
                  <p className="text-gray-600 mb-4">
                    LARGUER LES AMAR est votre partenaire de confiance dans le domaine de l'aquariophilie professionnelle. 
                    Nous nous spécialisons dans la fourniture de poissons d'exception, de plantes aquatiques et 
                    d'accessoires de haute qualité pour les magasins spécialisés, les animaleries et les distributeurs.
                  </p>
                  <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Notre Expertise</h2>
                  <p className="text-gray-600 mb-4">
                    Avec plus de 15 ans d'expérience dans le secteur, nous avons développé un réseau de fournisseurs 
                    fiables et établi des partenariats durables avec les meilleurs éleveurs du monde entier.
                  </p>
                  <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Nos Services</h2>
                  <ul className="list-disc list-inside text-gray-600 space-y-2">
                    <li>Catalogue de plus de 500 espèces de poissons d'eau douce et marine</li>
                    <li>Sélection rigoureuse de plantes aquatiques et accessoires professionnels</li>
                    <li>Livraison spécialisée avec garantie de fraîcheur</li>
                    <li>Support technique dédié aux professionnels</li>
                    <li>Tarifs grossiste compétitifs</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={handleNavigate} currentPage={currentPage} />
      {renderPage()}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;