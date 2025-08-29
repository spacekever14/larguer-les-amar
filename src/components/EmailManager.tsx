import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface EmailSettings {
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  smtp_user: string;
  smtp_password?: string;
  from_email: string;
  from_name: string;
  auto_send_order_confirmation: boolean;
  auto_send_status_updates: boolean;
  auto_send_invoices: boolean;
  auto_send_welcome: boolean;
  low_stock_alert_email: string;
  provider: 'custom' | 'gmail' | 'outlook' | 'yahoo';
  connection_mode: 'standard' | 'oauth2' | 'app_password';
}

interface EmailTemplate {
  id: number;
  name: string;
  type: string;
  subject: string;
  content: string;
  active: boolean;
}

interface EmailSchedule {
  id: number;
  name: string;
  template_id: number;
  recipient_type: 'all_customers' | 'new_customers' | 'inactive_customers' | 'specific_emails';
  recipients?: string[];
  schedule_type: 'immediate' | 'daily' | 'weekly' | 'monthly';
  schedule_time?: string;
  active: boolean;
  last_sent?: string;
  next_send?: string;
}

interface EmailLog {
  id: number;
  recipient_email: string;
  recipient_name: string;
  subject: string;
  email_type: string;
  status: string;
  error_message?: string;
  sent_at?: string;
  created_at: string;
  order_id?: number;
  user_id?: number;
  firstName?: string;
  lastName?: string;
}

interface EmailStats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  byType: Array<{ email_type: string; count: number }>;
  last30Days: Array<{ date: string; count: number }>;
}

const EmailManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'templates' | 'scheduling' | 'logs' | 'stats' | 'test'>('settings');
  const [settings, setSettings] = useState<EmailSettings>({
    smtp_host: '',
    smtp_port: 587,
    smtp_secure: false,
    smtp_user: '',
    smtp_password: '',
    from_email: '',
    from_name: 'Larguer les Amar',
    auto_send_order_confirmation: true,
    auto_send_status_updates: true,
    auto_send_invoices: true,
    auto_send_welcome: true,
    low_stock_alert_email: '',
    provider: 'custom',
    connection_mode: 'standard'
  });
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [stats, setStats] = useState<EmailStats | null>(null);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [schedules, setSchedules] = useState<EmailSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [testEmail, setTestEmail] = useState({
    to: '',
    subject: 'Test d\'envoi d\'email - Larguer les Amar',
    message: 'Ceci est un email de test envoyé depuis l\'administration.'
  });

  const token = localStorage.getItem('token');
  const apiClient = axios.create({
    baseURL: 'http://localhost:3001/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  useEffect(() => {
    loadSettings();
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'logs') {
      loadLogs();
    }
  }, [activeTab]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadSettings = async () => {
    try {
      const response = await apiClient.get('/email/settings');
      if (response.data) {
        setSettings(prev => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.error('Erreur chargement paramètres email:', error);
    }
  };

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/email/logs?limit=100');
      setLogs(response.data.logs);
    } catch (error) {
      console.error('Erreur chargement logs email:', error);
      showMessage('error', 'Erreur lors du chargement des logs d\'emails');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await apiClient.get('/email/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Erreur chargement stats email:', error);
    }
  };

  // Configuration automatique selon le fournisseur
  const configureProvider = (provider: 'custom' | 'gmail' | 'outlook' | 'yahoo') => {
    let newSettings = { ...settings, provider };
    
    switch (provider) {
      case 'gmail':
        newSettings = {
          ...newSettings,
          smtp_host: 'smtp.gmail.com',
          smtp_port: 587,
          smtp_secure: false,
          connection_mode: 'app_password' // Gmail nécessite des mots de passe d'application
        };
        break;
      case 'outlook':
        newSettings = {
          ...newSettings,
          smtp_host: 'smtp-mail.outlook.com',
          smtp_port: 587,
          smtp_secure: false,
          connection_mode: 'standard'
        };
        break;
      case 'yahoo':
        newSettings = {
          ...newSettings,
          smtp_host: 'smtp.mail.yahoo.com',
          smtp_port: 587,
          smtp_secure: false,
          connection_mode: 'app_password'
        };
        break;
      default:
        newSettings = {
          ...newSettings,
          smtp_host: '',
          smtp_port: 587,
          smtp_secure: false,
          connection_mode: 'standard'
        };
    }
    
    setSettings(newSettings);
  };

  const getProviderInstructions = () => {
    switch (settings.provider) {
      case 'gmail':
        return {
          title: 'Configuration Gmail',
          instructions: [
            '1. Activez la vérification en 2 étapes sur votre compte Gmail',
            '2. Allez dans "Paramètres Google" > "Sécurité" > "Mots de passe d\'application"',
            '3. Générez un nouveau mot de passe d\'application pour "Autre (nom personnalisé)"',
            '4. Utilisez ce mot de passe (16 caractères) dans le champ "Mot de passe SMTP"',
            '5. N\'utilisez jamais votre mot de passe Gmail principal'
          ],
          links: [
            { text: 'Guide Google officiel', url: 'https://support.google.com/accounts/answer/185833' }
          ]
        };
      case 'outlook':
        return {
          title: 'Configuration Outlook/Hotmail',
          instructions: [
            '1. Utilisez votre adresse email complète comme nom d\'utilisateur',
            '2. Utilisez votre mot de passe habituel Outlook/Microsoft',
            '3. Assurez-vous que l\'authentification moderne est activée',
            '4. Le port 587 avec STARTTLS est recommandé'
          ],
          links: [
            { text: 'Paramètres Outlook', url: 'https://support.microsoft.com/fr-fr/office/param%C3%A8tres-pop-imap-et-smtp-8361e398-8af4-4e97-b147-6c6c4ac95353' }
          ]
        };
      case 'yahoo':
        return {
          title: 'Configuration Yahoo Mail',
          instructions: [
            '1. Activez la vérification en 2 étapes',
            '2. Allez dans "Sécurité du compte" > "Générer et gérer les mots de passe d\'application"',
            '3. Créez un nouveau mot de passe d\'application',
            '4. Utilisez ce mot de passe dans la configuration SMTP'
          ],
          links: [
            { text: 'Guide Yahoo', url: 'https://help.yahoo.com/kb/generate-manage-third-party-passwords-sln15241.html' }
          ]
        };
      default:
        return {
          title: 'Configuration Serveur Personnalisé',
          instructions: [
            '1. Contactez votre fournisseur d\'hébergement ou administrateur réseau',
            '2. Demandez les paramètres SMTP complets',
            '3. Vérifiez si une authentification spéciale est requise',
            '4. Testez la configuration avant utilisation'
          ],
          links: []
        };
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      await apiClient.post('/email/settings', settings);
      showMessage('success', 'Configuration email sauvegardée avec succès');
    } catch (error: any) {
      console.error('Erreur sauvegarde paramètres:', error);
      showMessage('error', error.response?.data?.error || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const sendTestEmail = async () => {
    try {
      setLoading(true);
      await apiClient.post('/email/test', testEmail);
      showMessage('success', 'Email de test envoyé avec succès');
      setTestEmail(prev => ({ ...prev, to: '' }));
      loadStats(); // Actualiser les stats
    } catch (error: any) {
      console.error('Erreur envoi email test:', error);
      showMessage('error', error.response?.data?.error || 'Erreur lors de l\'envoi du test');
    } finally {
      setLoading(false);
    }
  };

  const resendEmail = async (logId: number) => {
    try {
      setLoading(true);
      await apiClient.post(`/email/resend/${logId}`);
      showMessage('success', 'Email renvoyé avec succès');
      loadLogs(); // Actualiser les logs
      loadStats(); // Actualiser les stats
    } catch (error: any) {
      console.error('Erreur renvoi email:', error);
      showMessage('error', error.response?.data?.error || 'Erreur lors du renvoi');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      sent: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800'
    };
    
    const labels = {
      sent: 'Envoyé',
      failed: 'Échec',
      pending: 'En attente'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getEmailTypeLabel = (type: string) => {
    const labels = {
      order_confirmation: 'Confirmation commande',
      order_status_update: 'Mise à jour statut',
      account_validation: 'Validation compte',
      invoice_generated: 'Facture générée',
      low_stock_alert: 'Alerte stock bas',
      welcome: 'Bienvenue',
      default: 'Autre'
    };
    return labels[type as keyof typeof labels] || type;
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">📧 Gestion des Emails</h2>
        
        {message && (
          <div className={`mb-4 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Onglets */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'settings', label: '⚙️ Configuration', icon: '⚙️' },
              { id: 'templates', label: '📝 Templates', icon: '📝' },
              { id: 'scheduling', label: '⏰ Planification', icon: '⏰' },
              { id: 'test', label: '✉️ Test d\'envoi', icon: '✉️' },
              { id: 'logs', label: '📋 Historique', icon: '📋' },
              { id: 'stats', label: '📊 Statistiques', icon: '📊' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Configuration */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-6">Configuration SMTP</h3>
          
          {/* Sélection du fournisseur */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Fournisseur d'email
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { value: 'gmail', label: 'Gmail', icon: '📧' },
                { value: 'outlook', label: 'Outlook', icon: '🔷' },
                { value: 'yahoo', label: 'Yahoo', icon: '🟣' },
                { value: 'custom', label: 'Personnalisé', icon: '⚙️' }
              ].map((provider) => (
                <button
                  key={provider.value}
                  onClick={() => configureProvider(provider.value as any)}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    settings.provider === provider.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{provider.icon}</div>
                  <div className="text-sm font-medium">{provider.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Instructions spécifiques au fournisseur */}
          {settings.provider !== 'custom' && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">
                {getProviderInstructions().title}
              </h4>
              <ul className="text-sm text-blue-700 space-y-1">
                {getProviderInstructions().instructions.map((instruction, index) => (
                  <li key={index}>{instruction}</li>
                ))}
              </ul>
              {getProviderInstructions().links.length > 0 && (
                <div className="mt-3">
                  {getProviderInstructions().links.map((link, index) => (
                    <a
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline text-sm"
                    >
                      {link.text} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serveur SMTP
              </label>
              <input
                type="text"
                value={settings.smtp_host}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_host: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="smtp.gmail.com"
                disabled={settings.provider !== 'custom'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Port
              </label>
              <input
                type="number"
                value={settings.smtp_port}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_port: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                disabled={settings.provider !== 'custom'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Utilisateur SMTP
              </label>
              <input
                type="email"
                value={settings.smtp_user}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_user: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="votre-email@gmail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe SMTP
              </label>
              <input
                type="password"
                value={settings.smtp_password || ''}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_password: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email expéditeur
              </label>
              <input
                type="email"
                value={settings.from_email}
                onChange={(e) => setSettings(prev => ({ ...prev, from_email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="noreply@larguerlesamar.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom expéditeur
              </label>
              <input
                type="text"
                value={settings.from_name}
                onChange={(e) => setSettings(prev => ({ ...prev, from_name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.smtp_secure}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_secure: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Connexion sécurisée (SSL/TLS)</span>
            </label>
          </div>

          <h3 className="text-lg font-semibold mt-8 mb-4">Emails automatiques</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'auto_send_order_confirmation', label: 'Confirmation de commande' },
              { key: 'auto_send_status_updates', label: 'Mises à jour de statut' },
              { key: 'auto_send_invoices', label: 'Envoi de factures' },
              { key: 'auto_send_welcome', label: 'Email de bienvenue' }
            ].map((option) => (
              <label key={option.key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings[option.key as keyof EmailSettings] as boolean}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    [option.key]: e.target.checked 
                  }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email pour alertes de stock bas
            </label>
            <input
              type="email"
              value={settings.low_stock_alert_email}
              onChange={(e) => setSettings(prev => ({ ...prev, low_stock_alert_email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="admin@larguerlesamar.com"
            />
          </div>

          <div className="mt-8">
            <button
              onClick={saveSettings}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Sauvegarde...' : 'Sauvegarder la configuration'}
            </button>
          </div>
        </div>
      )}

      {/* Templates d'emails */}
      {activeTab === 'templates' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Templates d'emails</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              ➕ Nouveau template
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-900">Confirmation de commande</h4>
                  <p className="text-sm text-gray-500">Template pour les confirmations de commande</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                    ✅ Actif
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="text-blue-600 hover:text-blue-800">Modifier</button>
                  <button className="text-gray-600 hover:text-gray-800">Prévisualiser</button>
                </div>
              </div>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-900">Mise à jour de statut</h4>
                  <p className="text-sm text-gray-500">Template pour les mises à jour de commande</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                    ✅ Actif
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="text-blue-600 hover:text-blue-800">Modifier</button>
                  <button className="text-gray-600 hover:text-gray-800">Prévisualiser</button>
                </div>
              </div>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-900">Email de bienvenue</h4>
                  <p className="text-sm text-gray-500">Template de bienvenue pour nouveaux clients</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                    ✅ Actif
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="text-blue-600 hover:text-blue-800">Modifier</button>
                  <button className="text-gray-600 hover:text-gray-800">Prévisualiser</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Planification d'emails */}
      {activeTab === 'scheduling' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Planification d'emails automatiques</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              ➕ Nouvelle planification
            </button>
          </div>
          
          <div className="space-y-6">
            {/* Newsletter hebdomadaire */}
            <div className="p-6 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-medium text-gray-900">Newsletter hebdomadaire</h4>
                  <p className="text-sm text-gray-500">Envoi automatique chaque lundi à 9h00</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    ✅ Actif
                  </span>
                  <button className="text-blue-600 hover:text-blue-800">Modifier</button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Destinataires:</span>
                  <div className="font-medium">Tous les clients actifs</div>
                </div>
                <div>
                  <span className="text-gray-500">Fréquence:</span>
                  <div className="font-medium">Hebdomadaire</div>
                </div>
                <div>
                  <span className="text-gray-500">Dernier envoi:</span>
                  <div className="font-medium">Lundi 25 août</div>
                </div>
                <div>
                  <span className="text-gray-500">Prochain envoi:</span>
                  <div className="font-medium">Lundi 1er sept.</div>
                </div>
              </div>
            </div>
            
            {/* Relance panier abandonné */}
            <div className="p-6 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-medium text-gray-900">Relance panier abandonné</h4>
                  <p className="text-sm text-gray-500">Envoi automatique 24h après abandon</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    ⏸️ Pause
                  </span>
                  <button className="text-blue-600 hover:text-blue-800">Activer</button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Destinataires:</span>
                  <div className="font-medium">Paniers abandonnés</div>
                </div>
                <div>
                  <span className="text-gray-500">Délai:</span>
                  <div className="font-medium">24 heures</div>
                </div>
                <div>
                  <span className="text-gray-500">Taux conversion:</span>
                  <div className="font-medium">12.5%</div>
                </div>
                <div>
                  <span className="text-gray-500">Envois ce mois:</span>
                  <div className="font-medium">47 emails</div>
                </div>
              </div>
            </div>
            
            {/* Offres promotionnelles */}
            <div className="p-6 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-medium text-gray-900">Offres promotionnelles</h4>
                  <p className="text-sm text-gray-500">Campagnes saisonnières et promotions spéciales</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    📅 Planifié
                  </span>
                  <button className="text-blue-600 hover:text-blue-800">Modifier</button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Destinataires:</span>
                  <div className="font-medium">Clients fidèles</div>
                </div>
                <div>
                  <span className="text-gray-500">Fréquence:</span>
                  <div className="font-medium">Mensuelle</div>
                </div>
                <div>
                  <span className="text-gray-500">Prochaine campagne:</span>
                  <div className="font-medium">15 septembre</div>
                </div>
                <div>
                  <span className="text-gray-500">Taux ouverture:</span>
                  <div className="font-medium">28.7%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Test d'envoi */}
      {activeTab === 'test' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Test d'envoi d'email</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email destinataire
              </label>
              <input
                type="email"
                value={testEmail.to}
                onChange={(e) => setTestEmail(prev => ({ ...prev, to: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="test@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sujet
              </label>
              <input
                type="text"
                value={testEmail.subject}
                onChange={(e) => setTestEmail(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <textarea
                value={testEmail.message}
                onChange={(e) => setTestEmail(prev => ({ ...prev, message: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={sendTestEmail}
              disabled={loading || !testEmail.to}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Envoi...' : 'Envoyer l\'email de test'}
            </button>
          </div>
        </div>
      )}

      {/* Historique */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Historique des emails</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destinataire
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sujet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{log.recipient_name || 'N/A'}</div>
                        <div className="text-gray-500">{log.recipient_email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs truncate">{log.subject}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getEmailTypeLabel(log.email_type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(log.status)}
                      {log.error_message && (
                        <div className="text-xs text-red-600 mt-1 max-w-xs truncate">
                          {log.error_message}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(log.created_at).toLocaleDateString('fr-FR')}
                      <div className="text-xs">
                        {new Date(log.created_at).toLocaleTimeString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.status === 'failed' && (
                        <button
                          onClick={() => resendEmail(log.id)}
                          disabled={loading}
                          className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                        >
                          Renvoyer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {logs.length === 0 && (
              <div className="p-6 text-center text-gray-500">
                Aucun email envoyé pour le moment
              </div>
            )}
          </div>
        </div>
      )}

      {/* Statistiques */}
      {activeTab === 'stats' && stats && (
        <div className="space-y-6">
          {/* Résumé global */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total emails</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
              <div className="text-sm text-gray-600">Envoyés</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <div className="text-sm text-gray-600">Échecs</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">En attente</div>
            </div>
          </div>

          {/* Répartition par type */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Répartition par type d'email</h3>
            <div className="space-y-3">
              {stats.byType.map((item) => (
                <div key={item.email_type} className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">
                    {getEmailTypeLabel(item.email_type)}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Activité des 30 derniers jours */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Activité des 30 derniers jours</h3>
            <div className="space-y-2">
              {stats.last30Days.slice(0, 10).map((item) => (
                <div key={item.date} className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">
                    {new Date(item.date).toLocaleDateString('fr-FR')}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {item.count} emails
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailManager;
