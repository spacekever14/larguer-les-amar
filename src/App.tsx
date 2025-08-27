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
import AccountPage from './components/AccountPage';
import { useAuth } from './context/AuthContext';

type PageType = 'home' | 'catalog' | 'login' | 'register' | 'cart' | 'admin' | 'about' | 'profile' | 'orders' | 'checkout' | 'account';

// Initialisation des catégories de base pour les mockData
const initializeDefaultCategories = () => {
  const initialCategories = [
    {
      id: 'poissons-001',
      name: 'Poissons',
      subcategories: [
        { id: 'tropical-001', name: 'Tropical', parentId: 'poissons-001', createdAt: new Date().toISOString() },
        { id: 'eau-froide-001', name: 'Eau froide', parentId: 'poissons-001', createdAt: new Date().toISOString() },
        { id: 'marine-001', name: 'Marine', parentId: 'poissons-001', createdAt: new Date().toISOString() }
      ],
      color: '#3B82F6',
      createdAt: new Date().toISOString()
    },
    {
      id: 'plantes-001', 
      name: 'Plantes aquatiques',
      subcategories: [
        { id: 'faciles-001', name: 'Faciles', parentId: 'plantes-001', createdAt: new Date().toISOString() },
        { id: 'difficiles-001', name: 'Difficiles', parentId: 'plantes-001', createdAt: new Date().toISOString() },
        { id: 'gazonnantes-001', name: 'Gazonnantes', parentId: 'plantes-001', createdAt: new Date().toISOString() }
      ],
      color: '#10B981',
      createdAt: new Date().toISOString()
    },
    {
      id: 'nourriture-001',
      name: 'Nourriture',
      subcategories: [
        { id: 'granules-001', name: 'Granulés', parentId: 'nourriture-001', createdAt: new Date().toISOString() },
        { id: 'flocons-001', name: 'Flocons', parentId: 'nourriture-001', createdAt: new Date().toISOString() },
        { id: 'vivante-001', name: 'Vivante', parentId: 'nourriture-001', createdAt: new Date().toISOString() }
      ],
      color: '#F59E0B',
      createdAt: new Date().toISOString()
    }
  ];

  try {
    const existingCategories = JSON.parse(localStorage.getItem('customCategories') || '[]');
    
    // Vérifier si les catégories existent déjà
    const needsInit = initialCategories.some(cat => 
      !existingCategories.find((existing: any) => existing.id === cat.id)
    );
    
    if (needsInit) {
      // Fusionner avec les catégories existantes
      const mergedCategories = [...existingCategories];
      
      initialCategories.forEach(newCat => {
        if (!mergedCategories.find((existing: any) => existing.id === newCat.id)) {
          mergedCategories.push(newCat);
        }
      });
      
      localStorage.setItem('customCategories', JSON.stringify(mergedCategories));
      console.log('Catégories de base initialisées pour les mockData');
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation des catégories:', error);
  }
};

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
    if (path === '/account') return 'account';
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<PageType>(() => {
    // Priorité à l'URL actuelle (pour les rafraîchissements)
    const urlPage = getPageFromUrl();
    
    // Sauvegarder immédiatement cette page comme dernière page visitée
    localStorage.setItem('lastPage', urlPage);
    
    return urlPage;
  });
  const { user, loading } = useAuth();

  // Écouter les changements d'URL
  useEffect(() => {
    const handlePopState = () => {
      const newPage = getPageFromUrl();
      setCurrentPage(newPage);
      localStorage.setItem('lastPage', newPage);
      
      // Restaurer scroll sauvegardé pour cette page
      const savedScroll = sessionStorage.getItem('scroll:' + window.location.pathname);
      if (savedScroll) {
        requestAnimationFrame(() => window.scrollTo(0, parseInt(savedScroll,10)));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sauvegarder scroll lors de navigation ou avant unload
  useEffect(() => {
    const saveScroll = () => {
      sessionStorage.setItem('scroll:' + window.location.pathname, String(window.scrollY));
    };
    window.addEventListener('beforeunload', saveScroll);
    window.addEventListener('scroll', () => {
      // throttle léger via requestIdleCallback / requestAnimationFrame
      if ((window as any)._scrollSaveRaf) return;
      (window as any)._scrollSaveRaf = requestAnimationFrame(() => {
        saveScroll();
        (window as any)._scrollSaveRaf = null;
      });
    }, { passive: true });
    return () => {
      window.removeEventListener('beforeunload', saveScroll);
    };
  }, []);

  // Restaurer scroll au premier rendu (après catégories / auth potentielle)
  useEffect(() => {
    const savedScroll = sessionStorage.getItem('scroll:' + window.location.pathname);
    if (savedScroll) {
      requestAnimationFrame(() => window.scrollTo(0, parseInt(savedScroll,10)));
    }
  }, []);

  // Redirection automatique pour les pages protégées
  useEffect(() => {
    if (!loading) {
      if (currentPage === 'admin' && user?.role !== 'admin') {
        setCurrentPage('home');
        localStorage.setItem('lastPage', 'home');
        const path = '/';
        window.history.pushState({}, '', path);
      } else if (currentPage === 'orders' && !user) {
        setCurrentPage('login');
        localStorage.setItem('lastPage', 'login');
        const path = '/login';
        window.history.pushState({}, '', path);
      } else if (currentPage === 'account' && !user) {
        setCurrentPage('login');
        localStorage.setItem('lastPage', 'login');
        const path = '/login';
        window.history.pushState({}, '', path);
      }
    }
  }, [loading, user, currentPage]);

  // Initialiser les catégories de base au chargement
  useEffect(() => {
    initializeDefaultCategories();
  }, []);

  const handleNavigate = (page: string) => {
    const newPage = page as PageType;
  setCurrentPage(newPage);
  localStorage.setItem('lastPage', newPage);
    
    // Mettre à jour l'URL
    const path = newPage === 'home' ? '/' : `/${newPage}`;
    // Sauvegarder scroll page précédente
    sessionStorage.setItem('scroll:' + window.location.pathname, String(window.scrollY));
    window.history.pushState({}, '', path);
    // Restaurer scroll de la nouvelle page si existant
    const savedScroll = sessionStorage.getItem('scroll:' + path);
    if (savedScroll) {
      requestAnimationFrame(() => window.scrollTo(0, parseInt(savedScroll,10)));
    } else {
      window.scrollTo({ top: 0 });
    }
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
        if (loading) {
          // Afficher un loader pendant la vérification d'authentification
          return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Vérification de l'authentification...</p>
              </div>
            </div>
          );
        }
        return <OrdersPage onNavigate={handleNavigate} />;
      case 'account':
        if (loading) {
          return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Chargement de votre compte...</p>
              </div>
            </div>
          );
        }
        return <AccountPage />;
      case 'admin':
        if (loading) {
          // Afficher un loader pendant la vérification d'authentification
          return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Vérification de l'authentification...</p>
              </div>
            </div>
          );
        }
        return <AdminDashboard />;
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